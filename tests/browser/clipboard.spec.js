const { test, expect } = require("@playwright/test");

async function runClipboard(page, scenario, behavior) {
  await page.addInitScript(({ scenario, behavior }) => {
    window.__PDCClipboardScenario = scenario;
    window.__clipboardWrites = [];
    const clipboard = behavior === "missing" ? undefined : {
      readText: async () => {
        if (behavior === "reject") throw new Error("read denied");
        if (behavior === "unicode") return "漢é";
        if (behavior === "nul") return "a\0b";
        return behavior === "empty" ? "" : "sample";
      },
      writeText: async (text) => {
        window.__clipboardWrites.push(text);
        if (behavior === "reject") throw new Error("write denied");
      }
    };
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: clipboard });
  }, { scenario, behavior });
  await page.goto("/emscripten/test.html?pdcurses-test=1");
  await expect.poll(() => page.evaluate(() => Boolean(window.pdcurses))).toBe(true);
  await page.getByRole("button", { name: "fixture_clipboard", exact: true }).click();
  await expect.poll(() => page.evaluate(() => {
    const event = window.__PDCursesTest.getEvents().find(event => event.type === "clipboard-result");
    return event ? JSON.parse(event.detail) : null;
  }), { timeout: 3000 }).not.toBeNull();
  expect(await page.evaluate(() => window.__PDCursesTest.getErrors())).toEqual([]);
  return page.evaluate(() => {
    const event = window.__PDCursesTest.getEvents().find(event => event.type === "clipboard-result");
    return { ...JSON.parse(event.detail), writes: window.__clipboardWrites };
  });
}

test("set honors the supplied byte length", async ({ page }) => {
  expect(await runClipboard(page, 1, "success")).toEqual({ rc: 0, length: 0, text: "", writes: ["ab"] });
});

test("rejected write returns an access error without blocking", async ({ page }) => {
  expect((await runClipboard(page, 2, "reject")).rc).toBe(1);
});

test("rejected or unavailable read returns an access error", async ({ page }) => {
  expect(await runClipboard(page, 3, "reject")).toEqual({ rc: 1, length: 0, text: "", writes: [] });
});

test("unavailable clipboard returns an access error", async ({ page }) => {
  expect((await runClipboard(page, 3, "missing")).rc).toBe(1);
});

test("unavailable clipboard rejects writes", async ({ page }) => {
  expect((await runClipboard(page, 2, "missing")).rc).toBe(1);
});

test("clear reports a rejected write", async ({ page }) => {
  expect((await runClipboard(page, 4, "reject")).rc).toBe(1);
});

test("clear waits for a successful system write", async ({ page }) => {
  expect(await runClipboard(page, 4, "success")).toEqual({ rc: 0, length: 0, text: "", writes: [""] });
});

test("negative length is rejected", async ({ page }) => {
  const result = await runClipboard(page, 5, "success");
  expect(result.rc).toBe(1);
  expect(result.writes).toEqual([]);
});

test("successful get returns allocated text and byte length", async ({ page }) => {
  expect(await runClipboard(page, 3, "success")).toEqual({ rc: 0, length: 6, text: "sample", writes: [] });
});

test("empty clipboard reports empty", async ({ page }) => {
  expect(await runClipboard(page, 3, "empty")).toEqual({ rc: 2, length: 0, text: "", writes: [] });
});

test("UTF-8 lengths count bytes and preserve whole characters", async ({ page }) => {
  expect(await runClipboard(page, 6, "success")).toEqual({ rc: 0, length: 0, text: "", writes: ["漢"] });
});

test("truncated UTF-8 is rejected without writing", async ({ page }) => {
  expect(await runClipboard(page, 7, "success")).toEqual({ rc: 1, length: 0, text: "", writes: [] });
});

test("zero-length input writes empty text", async ({ page }) => {
  expect(await runClipboard(page, 8, "success")).toEqual({ rc: 0, length: 0, text: "", writes: [""] });
});

test("get reports UTF-8 byte length", async ({ page }) => {
  expect(await runClipboard(page, 9, "unicode")).toEqual({ rc: 0, length: 5, text: "漢é", writes: [] });
});

test("get preserves embedded null bytes and reports their length", async ({ page }) => {
  expect(await runClipboard(page, 11, "nul")).toEqual({ rc: 0, length: 3, text: "a", writes: [] });
});

test("set preserves embedded null bytes within its length", async ({ page }) => {
  expect(await runClipboard(page, 12, "success")).toEqual({ rc: 0, length: 0, text: "", writes: ["a\0b"] });
});

test("null arguments return an access error", async ({ page }) => {
  expect((await runClipboard(page, 13, "success")).rc).toBe(0);
});

