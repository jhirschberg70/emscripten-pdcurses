const { test, expect } = require("@playwright/test");

async function waitForStatus(page, status) {
  await expect.poll(() => page.evaluate((detail) =>
    window.__PDCursesTest.getEvents().some((event) => event.detail === detail),
  `fixture_tracedump:${status}`)).toBe(true);
}

async function downloadText(download) {
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

test("downloads the current trace while open and after closing it", async ({ page }) => {
  await page.goto("/emscripten/test.html?pdcurses-test=1");
  await page.getByRole("button", { name: "fixture_tracedump", exact: true }).click();
  await waitForStatus(page, "missing-before");
  await waitForStatus(page, "ready");

  const duringDownload = page.waitForEvent("download");
  await page.evaluate(() => { window.__traceStage = 1; });
  const during = await duringDownload;
  expect(during.suggestedFilename()).toBe("trace");
  expect(await downloadText(during)).toContain("during marker");
  await waitForStatus(page, "during-ok");
  await waitForStatus(page, "closed");

  const afterDownload = page.waitForEvent("download");
  await page.evaluate(() => { window.__traceStage = 2; });
  const after = await afterDownload;
  const contents = await downloadText(after);
  expect(contents).toContain("during marker");
  expect(contents).toContain("after marker");
  await waitForStatus(page, "after-ok");

  await page.evaluate(() => {
    HTMLAnchorElement.prototype.click = () => { throw new Error("download dispatch failed"); };
    window.__traceStage = 3;
  });
  await waitForStatus(page, "dispatch-error");
  await waitForStatus(page, "missing-after");
  await waitForStatus(page, "flush-error");
  await waitForStatus(page, "flush-error-again");
  await waitForStatus(page, "complete");
});
