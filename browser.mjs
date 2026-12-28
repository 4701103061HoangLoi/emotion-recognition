import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM_PATH || process.env.HOME + "/.local/bin/chromium",
  args: ["--no-sandbox", "--use-fake-device-for-media-stream"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  p.setDefaultTimeout(3500);
  const origin = "http://localhost:4173";
  const blocked = [];
  await p.context().route("**/*", (route) => {
    const request = route.request();
    if (new URL(request.url()).origin === origin && request.method() === "GET")
      return route.continue();
    blocked.push(request.url());
    return route.abort();
  });
  await p.goto(origin);
  const click = (t) => p.getByRole("button", { name: t, exact: true }).click();
  await p.locator(".manual").waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "/tmp/mood.png" });
  assert(await p.evaluate(() => document.body.scrollHeight <= 720));
  for (const key of ["happy", "neutral", "sad"]) {
    await p.locator("." + key).click();
    assert.equal(
      await p.locator("." + key).getAttribute("aria-pressed"),
      "true",
    );
  }
  await click("Mình muốn chia sẻ");
  await click("Học tập");
  await click("Thử thư giãn");
  await click("Dừng");
  await click("Để lúc khác nhé");
  await click("Đặt lại");
  await p.context().grantPermissions([]);
  await click("Bật camera");
  await p.getByText("Chưa được cấp quyền camera.").waitFor();
  await p.context().grantPermissions(["camera"]);
  await click("Bật camera");
  await p.waitForFunction(() => document.querySelector("video").videoWidth > 0);
  assert.equal(await p.locator("meter").count(), 3);
  assert(await p.evaluate(() => document.body.scrollHeight <= 720));
  await p
    .getByRole("status")
    .filter({ hasText: /Chưa nhận diện rõ/ })
    .waitFor({ timeout: 30000 });
  const track = await p.evaluateHandle(
    () => document.querySelector("video").srcObject.getTracks()[0],
  );
  await p.locator(".happy").click();
  assert.equal(await track.evaluate((t) => t.readyState), "ended");
  assert.deepEqual(blocked, []);
  await p.context().route("**/models/*.onnx", (route) => route.abort());
  await p.reload();
  await click("Bật camera");
  await p
    .getByRole("status")
    .filter({ hasText: /Không thể chạy AI/ })
    .waitFor({ timeout: 15000 });
  await p.locator(".sad").click();
  await p.getByRole("dialog").waitFor();
  await p.keyboard.press("Escape");
  await p.getByRole("dialog").waitFor({ state: "hidden" });
  await p.setViewportSize({ width: 360, height: 800 });
  assert(await p.evaluate(() => document.body.scrollWidth <= 360));
} finally {
  await browser.close();
}
