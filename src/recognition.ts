/// <reference types="vite/client" />
import { FaceDetector } from "@mediapipe/tasks-vision";
import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_module_internal.js?url";
import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_module_internal.wasm?url";
import { Fer, unknown } from "./fer";

const model = new Fer();
const canvas = new OffscreenCanvas(64, 64);
const ctx = canvas.getContext("2d")!;
ctx.imageSmoothingQuality = "high";

async function detect(detector: FaceDetector, frame: ImageBitmap) {
  const { detections } = detector.detect(frame);
  const box = detections[0]?.boundingBox;
  if (!box || detections.length !== 1) return unknown;
  const { originX: x, originY: y, width: w, height: h } = box;
  if (x < 0 || y < 0 || x + w > frame.width || y + h > frame.height)
    return unknown;
  ctx.drawImage(frame, x, y, w, h, 0, 0, 64, 64);
  const face = ctx.getImageData(0, 0, 64, 64);
  ctx.clearRect(0, 0, 64, 64);
  return model.predict(face);
}

async function init() {
  await model.initialize();
  const detector = await FaceDetector.createFromOptions(
    { wasmLoaderPath, wasmBinaryPath },
    {
      baseOptions: { modelAssetPath: "/models/blaze.tflite" },
      runningMode: "IMAGE",
      minDetectionConfidence: 0.6,
    },
  );
  self.onmessage = async ({ data }: MessageEvent<ImageBitmap>) => {
    try {
      self.postMessage(await detect(detector, data));
    } catch (error) {
      fail(error);
    } finally {
      data.close();
    }
  };
  self.postMessage("ready");
}
function fail(error: unknown) {
  console.error(error);
  self.postMessage("error");
}
init().catch(fail);
