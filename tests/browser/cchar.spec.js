const { test, expect } = require("@playwright/test");

async function runCase(page, testCase) {
  await page.addInitScript((value) => {
    window.__PDCursesCcharCase = value;
  }, testCase);
  await page.goto("/emscripten/test.html?pdcurses-test=1");
  await page.getByRole("button", { name: "fixture_cchar", exact: true }).click();
  await expect.poll(() => page.evaluate(() =>
    window.__PDCursesTest.getCompletion().fixture_cchar ?? null
  )).not.toBeNull();
  expect(await page.evaluate(() => window.__PDCursesTest.getCompletion().fixture_cchar))
    .toBe("complete");
  expect(await page.evaluate(() => window.__PDCursesTest.getErrors())).toEqual([]);
}

test("getcchar counts a populated character and its null terminator without changing rendition outputs", async ({ page }) => {
  await runCase(page, 0);
});

test("getcchar counts only the null terminator for an empty character without changing rendition outputs", async ({ page }) => {
  await runCase(page, 1);
});

test("getcchar extraction returns OK and writes a character, terminator and rendition", async ({ page }) => {
  await runCase(page, 2);
});

test("getcchar extraction returns OK and writes an empty string and rendition", async ({ page }) => {
  await runCase(page, 3);
});
