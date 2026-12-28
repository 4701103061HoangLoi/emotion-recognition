import * as ort from "onnxruntime-web/wasm";
import type { EmotionClassifier, Prediction } from "./classifier";

export const unknown: Prediction = {
  emotion: "unknown",
  source: "camera",
  confidence: null,
  probabilities: null,
  faceDetected: true,
  message:
    "Đã thấy khuôn mặt. Chưa nhận diện rõ biểu cảm — hãy thử lại hoặc chọn thủ công.",
};

function softmax(scores: Float32Array) {
  const max = Math.max(...scores);
  const weights = Array.from(scores, (x) => Math.exp(x - max));
  const total = weights.reduce((sum, x) => sum + x, 0);
  return weights.map((x) => x / total);
}

export function needsSecondView(scores: Float32Array, motion = false) {
  if (scores.length !== 8 || !scores.every(Number.isFinite)) return false;
  const top = scores.indexOf(Math.max(...scores));
  if (top !== 0 && top !== 3) return false;
  if (motion) return true;
  const sad = softmax(scores)[3];
  return top === 3 ? sad < 0.8 : sad >= 0.05;
}

export function decode(
  scores: Float32Array,
  second?: Float32Array,
  motion = false,
): Prediction {
  if (scores.length !== 8 || !scores.every(Number.isFinite)) return unknown;
  let p = softmax(scores);
  let agreement = false;
  if (second) {
    if (second.length !== 7 || !second.every(Number.isFinite)) return unknown;
    const q = softmax(second);
    const top = q.indexOf(Math.max(...q));
    if (!needsSecondView(scores, motion) || (top !== 4 && top !== 5))
      return unknown;
    // Match MobileFaceNet to FER+ order. Only FER+ has contempt.
    agreement = motion && top === 5 && q[5] >= 0.6;
    const weight = agreement ? 0.7 : 0.5;
    p = [4, 3, 6, 5, 0, 1, 2, 7].map(
      (j, i) => (1 - weight) * p[i] + weight * (q[j] ?? 0),
    );
  }
  const winner = p.indexOf(Math.max(...p));
  const emotion = (["neutral", "happy", undefined, "sad"] as const)[winner];
  if (!emotion) return unknown;

  if (emotion === "sad") {
    const runnerUp = Math.max(...p.filter((_, i) => i !== winner));
    if (p[3] < 0.5 || p[3] - runnerUp < (second ? 0.1 : 0.12)) return unknown;
  } else if (
    p[winner] < 0.6 ||
    (emotion === "neutral" && p[3] >= (second ? 0.25 : 0.2))
  ) {
    return unknown;
  }
  return {
    emotion,
    source: "camera",
    confidence: p[winner],
    motionAgreement: agreement && emotion === "sad",
    probabilities: { happy: p[1], sad: p[3], neutral: p[0] },
  };
}

export function grayscale({ data, width, height }: ImageData) {
  if (width !== 64 || height !== 64) throw new Error("Cần ảnh 64 × 64");
  const pixels = new Float32Array(4096);
  for (let i = 0; i < pixels.length; i++) {
    const j = i * 4;
    pixels[i] = Math.round(
      0.299 * data[j] + 0.587 * data[j + 1] + 0.114 * data[j + 2],
    );
  }
  return pixels;
}

export function rgb({ width, height, data }: ImageData) {
  if (width !== 112 || height !== 112) throw new Error("Cần ảnh 112 × 112");
  const size = width * height;
  const input = new Float32Array(3 * size);
  for (let i = 0; i < size; i++) {
    for (let channel = 0; channel < 3; channel++)
      input[channel * size + i] = data[4 * i + channel] / 127.5 - 1;
  }
  return input;
}

export class Fer implements EmotionClassifier {
  private session?: ort.InferenceSession;
  private second?: ort.InferenceSession;
  async initialize() {
    if (this.session) return;
    ort.env.wasm.numThreads = 1;
    try {
      this.second = await ort.InferenceSession.create(
        "/models/mobilefacenet.onnx",
        { executionProviders: ["wasm"], logSeverityLevel: 3 },
      );
    } catch (error) {
      console.warn("Không tải được MobileFaceNet, tiếp tục dùng FER+", error);
    }
    this.session = await ort.InferenceSession.create(
      "/models/emotion-ferplus-8.onnx",
      { executionProviders: ["wasm"] },
    );
  }
  async predict(
    face: ImageData,
    aligned?: () => ImageData | undefined,
    motion = false,
  ) {
    if (!this.session) throw new Error("AI chưa sẵn sàng");
    const result = await this.session.run({
      Input3: new ort.Tensor("float32", grayscale(face), [1, 1, 64, 64]),
    });
    const output = result.Plus692_Output_0;
    if (!(output.data instanceof Float32Array))
      throw new Error("Sai kiểu đầu ra FER+");
    if (this.second && needsSecondView(output.data, motion)) {
      const image = aligned?.();
      if (image) {
        const { label } = await this.second.run({
          data: new ort.Tensor("float32", rgb(image), [1, 3, 112, 112]),
        });
        if (!(label.data instanceof Float32Array))
          throw new Error("Sai kiểu đầu ra MobileFaceNet");
        return decode(output.data, label.data, motion);
      }
    }
    return decode(output.data);
  }
  async dispose() {
    await this.second?.release();
    this.second = undefined;
    await this.session?.release();
    this.session = undefined;
  }
}
