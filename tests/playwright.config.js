const { defineConfig, devices } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./browser",
  timeout: 60_000,
  expect: {
    timeout: 10_000
  },
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "retain-on-failure"
  },
  webServer: {
    command: `"${process.env.PDCURSES_TEST_EMRUN || "emrun"}" --no-browser --hostname 127.0.0.1 --port 3000 --serve-root . emscripten/test.html`,
    cwd: process.env.PDCURSES_TEST_ROOT || "..",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: !process.env.CI && !process.env.PDCURSES_TEST_ROOT,
    timeout: 30_000
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } }
  ]
});
