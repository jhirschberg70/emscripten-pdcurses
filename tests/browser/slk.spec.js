const { test, expect } = require("@playwright/test");

const cases = [
  "multibyte conversion failure preserves memory",
  "wide conversion failure preserves memory",
  "null label clears the soft key",
  "invalid label numbers return null",
  "invalid input reports an error without changing the label",
  "long multibyte label round-trips",
  "all-space label does not corrupt another label",
  "unrepresentable label returns null",
  "window string read reports conversion failure",
  "line input reports conversion failure",
  "bounded successful conversions remain terminated",
  "invalid setter arguments leave labels unchanged",
  "null string output buffers return errors"
];

for (const [testCase, description] of cases.entries()) {
  test(description, async ({ page }) => {
    await page.setViewportSize({ width: 2400, height: 600 });
    await page.addInitScript((value) => {
      window.__PDCursesSlkCase = value;
    }, testCase);
    await page.goto("/emscripten/test.html?pdcurses-test=1");
    await page.getByRole("button", { name: "fixture_slk", exact: true }).click();
    await expect.poll(() => page.evaluate(() =>
      window.__PDCursesTest.getCompletion().fixture_slk ?? null
    )).not.toBeNull();
    expect(await page.evaluate(() =>
      window.__PDCursesTest.getCompletion().fixture_slk
    )).toBe("complete");
    expect(await page.evaluate(() => window.__PDCursesTest.getErrors())).toEqual([]);
  });
}
