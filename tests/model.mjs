import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import * as ort from "onnxruntime-web/wasm";
import { createServer } from "vite";
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { decode, grayscale } = await vite.ssrLoadModule("/src/fer.ts");
  const { createFilter } = await vite.ssrLoadModule("/src/stability.ts");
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
      undefined,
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
