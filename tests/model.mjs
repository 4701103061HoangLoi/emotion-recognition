import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import * as ort from "onnxruntime-web/wasm";
import { createServer } from "vite";
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { decode, grayscale, rgb, needsSecondView } =
    await vite.ssrLoadModule("/src/fer.ts");
  const { measure, supportsSad } = await vite.ssrLoadModule("/src/motion.ts");
  const base = measure([]);
  const sadMotion = measure([
    { categoryName: "mouthFrownLeft", score: 0.23 },
    { categoryName: "mouthFrownRight", score: 0.21 },
    { categoryName: "browInnerUp", score: 0.24 },
  ]);
  assert(supportsSad(sadMotion));
  for (const motion of [
    { brow: 0.4 },
    { blink: 0.4 },
    { frown: 0.7 },
    { ...sadMotion, smile: 0.7 },
    { ...sadMotion, blink: 0.8 },
  ]) {
    assert(!supportsSad({ ...base, ...motion }));
  }
  const { createFilter } = await vite.ssrLoadModule("/src/stability.ts");
  const { alignment, faceRegion } =
    await vite.ssrLoadModule("/src/alignment.ts");
  const points = [
    [38.2946, 51.6963],
    [73.5318, 51.5014],
    [56.0252, 71.7366],
    [56.1396, 92.2848],
  ];
  const transform = alignment(
    points.map(([x, y]) => ({ x: (2 * x + 12) / 640, y: (2 * y + 7) / 480 })),
    640,
    480,
  );
  assert(
    transform.every(
      (n, i) => Math.abs(n - [0.5, 0, 0, 0.5, -6, -3.5][i]) < 1e-5,
    ),
  );
  assert.equal(alignment([], 640, 480), undefined);
  const pixels = new Uint8ClampedArray(112 * 112 * 4);
  pixels.set([255, 0, 128, 255]);
  const planes = rgb({ width: 112, height: 112, data: pixels });
  assert.equal(planes[0], 1);
  assert.equal(planes[112 * 112], -1);
  assert(Math.abs(planes[2 * 112 * 112] - 1 / 255) < 1e-6);
  const ambiguous = Float32Array.from([65, 1, 1, 29, 1, 1, 1, 1], Math.log);
  assert(needsSecondView(ambiguous));
  const second = Float32Array.of(0, 0, 0, 0, 0, 6, 0);
  assert.equal(decode(ambiguous, second).emotion, "sad");
  for (const i of [0, 1, 2, 3, 6]) {
    const unsupported = new Float32Array(7);
    unsupported[i] = 6;
    assert.equal(decode(ambiguous, unsupported).emotion, "unknown");
  }
  const edge = { originX: -2, originY: 5, width: 100, height: 100 };
  assert.deepEqual(faceRegion(edge, 640, 480), [0, 5, 98, 100]);
  assert.equal(faceRegion({ ...edge, originX: -20 }, 640, 480), undefined);
  assert(!needsSecondView(Float32Array.of(0, 0, 0, 6, 0, 0, 0, 0)));
  for (const emotion of ["happy", "neutral", "sad"]) {
    const quick = createFilter();
    const clear = { emotion, confidence: 0.75 };
    assert.equal(quick(clear), undefined);
    assert.equal(quick(clear), clear);
    const uncertain = { emotion: "unknown", faceDetected: true };
    const weak = { emotion, confidence: 0.61 };
    const tolerant = createFilter();
    assert.equal(tolerant(weak), undefined);
    assert.equal(tolerant(uncertain), uncertain);
    assert.equal(tolerant(weak), undefined);
    assert.equal(tolerant(weak), weak);
    tolerant({ emotion: "unknown", faceDetected: false });
    assert.equal(tolerant(weak), undefined);
  }
  const neutral = Float32Array.of(6, 0, 0, 0, 0, 0, 0, 0);
  assert(!needsSecondView(neutral));
  assert(needsSecondView(neutral, true));
  const motionResult = decode(neutral, second, true);
  assert.equal(motionResult.emotion, "sad");
  assert(motionResult.motionAgreement);
  assert.equal(
    decode(neutral, Float32Array.of(0, 0, 0, 0, 6, 0, 0), true).emotion,
    "neutral",
  );
  assert.equal(
    decode(neutral, Float32Array.of(6, 0, 0, 0, 0, 0, 0), true).emotion,
    "unknown",
  );
  const motionFilter = createFilter();
  assert(!motionFilter(motionResult));
  assert.equal(motionFilter(motionResult).emotion, "sad");
  const filter = createFilter();
  assert.deepEqual(
    [
      "happy",
      "sad",
      "happy",
      "happy",
      "happy",
      "sad",
      "unknown",
      "sad",
      "sad",
      "sad",
    ].map((emotion) => filter({ emotion })?.emotion),
    [
      undefined,
      undefined,
      undefined,
      "happy",
      "happy",
      undefined,
      "unknown",
      undefined,
      undefined,
      "sad",
    ],
  );
  for (const [i, label] of [
    "neutral",
    "happy",
    "unknown",
    "sad",
    "unknown",
    "unknown",
    "unknown",
    "unknown",
  ].entries()) {
    const scores = new Float32Array(8);
    scores[i] = 5;
    assert.equal(decode(scores).emotion, label);
  }
  assert.equal(decode(new Float32Array(8)).emotion, "unknown");
  assert.equal(
    decode(Float32Array.of(1, 1, 0, 0, 0, 0, 0, 0)).emotion,
    "unknown",
  );
  function fromPercent(neutral, sad, other) {
    return decode(
      Float32Array.from([neutral, 1, other, sad, 1, 1, 1, 1], Math.log),
    );
  }
  const stableSad = createFilter();
  for (const [i, result] of [
    fromPercent(32, 52, 11),
    fromPercent(35, 54, 6),
    fromPercent(30, 55, 10),
  ].entries()) {
    assert.equal(stableSad(result)?.emotion, i === 2 ? "sad" : undefined);
  }
  assert.equal(fromPercent(43, 51, 1).emotion, "unknown");
  assert.equal(fromPercent(30, 48, 17).emotion, "unknown");
  assert.equal(fromPercent(67, 24, 4).emotion, "unknown");
  assert.equal(fromPercent(82, 10, 3).emotion, "neutral");
  assert.equal(fromPercent(8, 25, 62).emotion, "unknown");
  const data = new Uint8ClampedArray(64 * 64 * 4);
  data.set([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255]);
  assert.deepEqual(
    [...grayscale({ data, width: 64, height: 64 }).slice(0, 3)],
    [76, 150, 29],
  );

  // Fixed TensorProto fixtures end with little-endian float32 raw_data.
  function fixture(name, length) {
    const bytes = readFileSync(new URL(name, import.meta.url)).subarray(
      -length * 4,
    );
    return Float32Array.from({ length }, (_, i) => bytes.readFloatLE(i * 4));
  }
  ort.env.wasm.numThreads = 1;
  const assets = readdirSync("dist/assets");
  const wasm = (prefix) =>
    readFileSync(
      "dist/assets/" +
        assets.find(
          (name) => name.startsWith(prefix) && name.endsWith(".wasm"),
        ),
    );
  assert(WebAssembly.validate(wasm("vision_wasm_")));
  assert(
    readFileSync("dist/models/blaze.tflite").equals(
      readFileSync("public/models/blaze.tflite"),
    ),
  );
  ort.env.wasm.wasmBinary = Uint8Array.from(wasm("ort-wasm-")).buffer;
  const mobile = await ort.InferenceSession.create(
    readFileSync("dist/models/mobilefacenet.onnx"),
    { logSeverityLevel: 3 },
  );
  try {
    const { label } = await mobile.run({
      data: new ort.Tensor(
        "float32",
        new Float32Array(3 * 112 * 112),
        [1, 3, 112, 112],
      ),
    });
    assert.deepEqual(label.dims, [1, 7]);
    assert(label.data.every(Number.isFinite));
    assert.equal(label.data.indexOf(Math.max(...label.data)), 4);
  } finally {
    await mobile.release();
  }
  const session = await ort.InferenceSession.create(
    readFileSync("dist/models/emotion-ferplus-8.onnx"),
  );
  try {
    const outputs = await session.run({
      Input3: new ort.Tensor(
        "float32",
        fixture("input_0.pb", 4096),
        [1, 1, 64, 64],
      ),
    });
    const out = outputs.Plus692_Output_0;
    assert.deepEqual(out.dims, [1, 8]);
    const expected = fixture("output_0.pb", 8);
    assert(out.data.every((n, i) => Math.abs(n - expected[i]) < 1e-5));
    assert.equal(decode(out.data).emotion, "neutral");
  } finally {
    await session.release();
  }
} finally {
  await vite.close();
}
