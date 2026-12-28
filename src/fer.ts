import * as ort from "onnxruntime-web/wasm";
import type { EmotionClassifier, Prediction } from "./classifier";

export const unknown: Prediction = {
  emotion: "unknown",
  source: "camera",
  confidence: null,
  probabilities: null,
  message: "Chưa nhận diện rõ — hãy thử lại hoặc chọn thủ công",
};

export function decode(scores: Float32Array): Prediction {
  if (scores.length !== 8 || !scores.every(Number.isFinite)) return unknown;
  const max = Math.max(...scores);
  const weights = Array.from(scores, (x) => Math.exp(x - max));
  const total = weights.reduce((sum, x) => sum + x, 0);
  const p = weights.map((x) => x / total);
  const emotion = (["neutral", "happy", undefined, "sad"] as const)[
    scores.indexOf(max)
  ];
  if (!emotion || 1 / total < 0.6) return unknown;
  return {
    emotion,
    source: "camera",
    confidence: p[scores.indexOf(max)],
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

export class Fer implements EmotionClassifier {
  private session?: ort.InferenceSession;
  async initialize() {
    if (this.session) return;
    ort.env.wasm.numThreads = 1;
    this.session = await ort.InferenceSession.create(
      "/models/emotion-ferplus-8.onnx",
      { executionProviders: ["wasm"] },
    );
  }
  async predict(face: ImageData) {
    if (!this.session) throw new Error("AI chưa sẵn sàng");
    const result = await this.session.run({
      Input3: new ort.Tensor("float32", grayscale(face), [1, 1, 64, 64]),
    });
    const output = result.Plus692_Output_0;
    if (!(output.data instanceof Float32Array))
      throw new Error("Sai kiểu đầu ra FER+");
    return decode(output.data);
  }
  async dispose() {
    await this.session?.release();
    this.session = undefined;
  }
}
