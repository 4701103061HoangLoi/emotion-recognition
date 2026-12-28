import { JSDOM } from "jsdom";
import { readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
const { window } = new JSDOM('<div id="root"></div>');
for (const key of ["window", "document", "navigator", "MutationObserver"])
  Object.defineProperty(globalThis, key, {
    value: window[key],
    configurable: true,
  });
window.HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
window.HTMLDialogElement.prototype.close = function () {
  this.dispatchEvent(new window.Event("close"));
};
await import(
  "./dist/assets/" +
    readdirSync("dist/assets").find(
      (f) => f.startsWith("index-") && f.endsWith(".js"),
    )
);
const el = (s) => document.querySelector(s);
async function click(name) {
  const b = [...document.querySelectorAll("button")].find(
    (b) => b.textContent.trim() === name,
  );
  assert(b, name);
  b.click();
  await wait(20);
}
await wait(80);
for (const key of ["happy", "neutral", "sad"]) {
  el("." + key).click();
  await wait(30);
  assert.equal(el("." + key).getAttribute("aria-pressed"), "true");
  assert.match(el(".chosen").textContent, /Bạn đã chọn/);
}
assert(el("dialog").open);
await click("Mình muốn chia sẻ");
await click("Bạn bè");
assert.match(el("dialog p").textContent, /Hiểu lầm/);
for (const topic of [
  "Bạn bè",
  "Học tập",
  "Gia đình",
  "Không rõ lý do",
  "Chuyện khác",
]) {
  await click("Chọn chủ đề khác");
  await click(topic);
  const tips = new Set();
  for (let i = 0; i < 4; i++) {
    tips.add(el("dialog p").textContent);
    await click("Gợi ý khác");
  }
  assert.equal(tips.size, 4);
  assert.equal(el("dialog p").textContent, [...tips][0]);
}
await click("Đọc lời động viên");
const first = el("dialog p").textContent;
await click("Lời động viên khác");
assert.notEqual(el("dialog p").textContent, first);
await click("Tìm người hỗ trợ");
assert.match(el("dialog p").textContent, /thầy cô/);
await click("Thử thư giãn");
await click("Dừng");
await click("Để lúc khác nhé");
await click("Đặt lại");
assert(!el(".chosen"));
await click("Bật camera");
assert.match(el("strong").textContent, /HTTPS/);
for (const [name, expected] of [
  ["NotAllowedError", /quyền/],
  ["NotFoundError", /Không tìm thấy/],
  ["NotReadableError", /đang bận/],
]) {
  navigator.mediaDevices = {
    getUserMedia: async () => {
      throw new DOMException("", name);
    },
  };
  await click("Bật camera");
  assert.match(el("strong").textContent, expected);
  el(".neutral").click();
  await wait(20);
  assert.match(el(".chosen").textContent, /Bạn đã chọn Bình thường/);
  await click("Đặt lại");
}
let stopped = false;
const track = {
  stop() {
    stopped = true;
  },
};
navigator.mediaDevices.getUserMedia = async () => ({
  getTracks: () => [track],
  getVideoTracks: () => [track],
});
let worker;
let frames = 0;
globalThis.Worker = class {
  constructor() {
    worker = this;
  }
  terminate() {
    this.terminated = true;
  }
  postMessage(data) {
    this.last = data;
    frames++;
  }
};
globalThis.createImageBitmap = async () => ({ close() {} });
Object.defineProperty(el("video"), "readyState", { value: 4 });
await click("Bật camera");
assert(el(".live"));
assert.equal(document.querySelectorAll("meter").length, 3);
worker.onmessage({ data: "ready" });
await wait(300);
assert.equal(frames, 1);
assert.equal(typeof worker.last.close, "function");
async function respond(emotion) {
  const data = {
    emotion,
    source: "camera",
    confidence: 0.8,
    probabilities: { happy: 0.1, neutral: 0.1, sad: 0.8 },
  };
  worker.onmessage({ data });
  await wait(25);
}
await respond("sad");
assert.match(el(".bubble").textContent, /Đã thấy khuôn mặt/);
assert(!el("dialog"));
assert.equal(document.querySelectorAll("meter")[1].value, 0.8);
await wait(255);
await respond("sad");
assert(el("dialog").open);
assert.equal(document.querySelectorAll("meter")[1].value, 0.8);
await click("Để lúc khác nhé");
await click("Đúng");
assert.match(el("[role=status]").textContent, /tạm dừng/);
await click("Tiếp tục");
const late = worker;
el(".happy").click();
await wait(25);
assert(stopped);
assert(!el("meter"));
late.onmessage({ data: { emotion: "sad", source: "camera" } });
await wait(25);
assert.match(el(".chosen").textContent, /Bạn đã chọn Vui/);
assert(!el("dialog"));
await click("Quay lại camera");
worker.onmessage({ data: "ready" });
await wait(20);
worker.onerror();
await wait(25);
assert.match(el(".bubble").textContent, /Không thể chạy AI/);
await click("Tắt camera");
await click("Bật camera");
stopped = false;
track.onended();
await wait(25);
assert(stopped);
assert.match(el("strong").textContent, /ngắt kết nối/);
const setTimer = window.setTimeout;
window.setTimeout = (fn, ms) => setTimer(fn, ms === 12000 ? 40 : ms);
await click("Bật camera");
await wait(60);
assert(worker.terminated);
assert.match(el(".bubble").textContent, /chọn thủ công/);
window.setTimeout = setTimer;
await click("Tắt camera");
await click("Bật camera");
stopped = false;
window.dispatchEvent(new window.Event("pagehide"));
await wait(25);
assert(stopped);
assert(!el(".live"));
let grant;
navigator.mediaDevices.getUserMedia = () =>
  new Promise((resolve) => {
    grant = resolve;
  });
await click("Bật camera");
await click("Hủy");
stopped = false;
grant({ getTracks: () => [track] });
await wait(25);
assert(stopped);
assert(!el(".live"));
window.close();
