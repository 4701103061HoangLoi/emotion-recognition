/// <reference types="vite/client" />
import { FaceDetector } from "@mediapipe/tasks-vision";
import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_module_internal.js?url";
import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_module_internal.wasm?url";
import { alignment, faceRegion } from "./alignment";
import { Fer, unknown } from "./fer";

const aligned = new OffscreenCanvas(112, 112).getContext("2d")!;
const model = new Fer();
const canvas = new OffscreenCanvas(64, 64);
const ctx = canvas.getContext("2d")!;
ctx.imageSmoothingQuality = "high";

async function detect(detector: FaceDetector, frame: ImageBitmap) {
  const { detections } = detector.detect(frame);
  const box = detections[0]?.boundingBox;
  if (!box || detections.length !== 1)
    return {
      ...unknown,
      faceDetected: false,
      message:
        detections.length > 1
          ? "Có nhiều khuôn mặt. Chỉ một người đứng trước camera nhé!"
          : "Chưa thấy khuôn mặt. Hãy nhìn thẳng vào camera và kiểm tra ánh sáng.",
    };
  const region = faceRegion(box, frame.width, frame.height);
  if (!region)
    return {
      ...unknown,
      faceDetected: false,
      message: "Khuôn mặt chưa nằm trọn trong hình. Hãy lùi lại một chút.",
    };
  ctx.drawImage(frame, ...region, 0, 0, 64, 64);
  const face = ctx.getImageData(0, 0, 64, 64);
  ctx.clearRect(0, 0, 64, 64);
  return model.predict(face, () => {
    const transform = alignment(
      detections[0].keypoints,
      frame.width,
      frame.height,
    );
    if (!transform) return;
    aligned.setTransform(...transform);
    aligned.drawImage(frame, 0, 0);
    aligned.resetTransform();
    const image = aligned.getImageData(0, 0, 112, 112);
    aligned.clearRect(0, 0, 112, 112);
    return image;
  });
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
