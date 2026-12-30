const { test, expect } = require("@playwright/test"); // eslint-disable-line

// Key constants
const KEY_CODE_FLAG = 0x80000000;
const KEY_DOWN = 0x102 | KEY_CODE_FLAG;
const KEY_LEFT = 0x104 | KEY_CODE_FLAG;
const KEY_BACKSPACE = 0x107 | KEY_CODE_FLAG;
const KEY_EOL = 0x14f | KEY_CODE_FLAG;
const KEY_ENTER = 0x157 | KEY_CODE_FLAG;

async function gotoRenderer(page) {
  await page.goto("/emscripten/test.html?pdcurses-test=1");
  await expect.poll(() => page.evaluate(() => {
    const state = window.__PDCursesTest?.getState?.();
    return Boolean(state && state.rendererLoaded);
  })).toBe(true);
}

async function assertNoErrors(page) {
  const errors = await page.evaluate(() => window.__PDCursesTest.getErrors());
  expect(errors).toEqual([]);
}

async function launchFixture(page, fixtureName) {
  const eventCursor = await page.evaluate(() => window.__PDCursesTest.getEvents().length);
  await page.getByRole("button", { name: fixtureName, exact: true }).click();
  return eventCursor;
}

async function awaitFixtureCompletion(page, fixtureName, eventCursor) {
  await expect.poll(() => page.evaluate(({ fixture, since }) => {
    const completion = window.__PDCursesTest.getCompletion()[fixture] ?? null;
    const events = window.__PDCursesTest.getEvents(since);
    const hasReadyFalseEvent = events.some((event) => event.type === "ready" && event.ready === false);
    const complete = completion === "complete";
    const exited = hasReadyFalseEvent;
    return complete ? "complete" : (exited ? "exited" : null);
  }, { fixture: fixtureName, since: eventCursor })).not.toBeNull();

  const [state, events] = await Promise.all([
    page.evaluate(() => window.__PDCursesTest.getState()),
    page.evaluate((since) => window.__PDCursesTest.getEvents(since), eventCursor)
  ]);

  expect(state.activeDemo).toBe(fixtureName);
  expect(events.some((event) =>
    (event.type === "fixture-status" && event.detail === `${fixtureName}:complete`) ||
    (event.type === "ready" && event.ready === false)
  )).toBe(true);
  await assertNoErrors(page);
}

async function sendInput(page, items) {
  await page.evaluate((keys) => {
    for (const item of keys) {
      if (typeof item === "number") {
        window.pdcurses.inputBuffer.push(item);
      } else if (typeof item === "string") {
        for (const ch of item) {
          window.pdcurses.inputBuffer.push(ch.charCodeAt(0));
        }
      } else if (item && item.rawKey !== undefined) {
        window.pdcurses.inputBuffer.push(item.rawKey);
      } else if (item && item.key !== undefined) {
        const event = new KeyboardEvent("keydown", {
          bubbles: true,
          cancelable: true,
          ...item
        });
        document.dispatchEvent(event);
      }
    }
    window.pdcurses.notifyKeyWaiter();
  }, items);
}

async function runGetstrTest(page, config, inputSequence) {
  await gotoRenderer(page);

  await page.evaluate((cfg) => {
    window.__PDCursesGetstrConfig = cfg;
  }, config);

  const eventCursor = await launchFixture(page, "fixture_getstr");
  await expect(page.locator("#pdc-screen").first()).toBeVisible();

  if (inputSequence && inputSequence.length > 0) {
    await sendInput(page, inputSequence);
  }

  await awaitFixtureCompletion(page, "fixture_getstr", eventCursor);

  const result = await page.evaluate((since) => {
    const events = window.__PDCursesTest.getEvents(since);
    const resultEvent = events.find((e) => e.type === "fixture-result");
    return resultEvent ? JSON.parse(resultEvent.detail) : null;
  }, eventCursor);

  expect(result).not.toBeNull();
  return result;
}

test.describe("getstr test suite", () => {

  test("basic input and Enter (\\r) termination", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20 },
      ["hello", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("hello");
    expect(result.len).toBe(5);
  });

  test("basic input and LineFeed (\\n) termination", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20 },
      ["world", "\n"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("world");
    expect(result.len).toBe(5);
  });

  test("KEY_ENTER termination", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20 },
      ["key_enter", { rawKey: KEY_ENTER }]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("key_enter");
  });

  test("KEY_DOWN termination", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20 },
      ["key_down", { rawKey: KEY_DOWN }]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("key_down");
  });

  test("backspace character deletion and screen wipeout", async ({ page }) => {
    // Type "abc", backspace (0x08), "d", Enter. Expect "abd".
    // Inspect cell (0, 3) where 'd' was previously at (0, 2) and (0, 3) must be blank.
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20, check_y: 0, check_x: 3 },
      ["abc", 0x08, "d", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("abd");
    expect(result.len).toBe(3);
    expect(result.cell1).toBe(32); // Space
  });

  test("KEY_BACKSPACE function key deletion", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20 },
      ["abc", { rawKey: KEY_BACKSPACE }, "d", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("abd");
    expect(result.len).toBe(3);
  });

  test("KEY_LEFT treated as backspace/erase", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20 },
      ["abc", { rawKey: KEY_LEFT }, "d", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("abd");
    expect(result.len).toBe(3);
  });

  test("backspace underflow on empty buffer is safe", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20 },
      [0x08, 0x08, { rawKey: KEY_BACKSPACE }, { rawKey: KEY_LEFT }, "ok", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("ok");
    expect(result.len).toBe(2);
  });

  test("Ctrl+U line kill erases entire input", async ({ page }) => {
    // Type "hello world", Ctrl+U (0x15), "fresh", Enter.
    // Cell (0, 5) should be erased to space.
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20, check_y: 0, check_x: 5 },
      ["hello world", 0x15, "fresh", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("fresh");
    expect(result.len).toBe(5);
    expect(result.cell1).toBe(32); // Erased cell
  });

  test("KEY_EOL function key erases entire line", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20 },
      ["erase me", { rawKey: KEY_EOL }, "clean", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("clean");
    expect(result.len).toBe(5);
  });

  test("Ctrl+U on empty buffer is safe", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20 },
      [0x15, 0x15, "safe", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("safe");
    expect(result.len).toBe(4);
  });

  test("Ctrl+W word kill removes last word", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20 },
      ["hello world", 0x17, "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("hello ");
    expect(result.len).toBe(6);
  });

  test("Ctrl+W word kill skips trailing spaces and removes word", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20 },
      ["foo bar   ", 0x17, "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("foo ");
    expect(result.len).toBe(4);
  });

  test("Ctrl+W word kill on single word erases to empty", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20 },
      ["singleword", 0x17, "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("");
    expect(result.len).toBe(0);
  });

  test("Ctrl+W on empty buffer is safe", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20 },
      [0x17, "ok", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("ok");
    expect(result.len).toBe(2);
  });

  test("buffer limit n clamps exactly and null-terminates", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 4 },
      ["abcdefgh", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("abcd");
    expect(result.len).toBe(4);
  });

  test("buffer limit n = 0 accepts no input and null-terminates", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 0 },
      ["abc", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("");
    expect(result.len).toBe(0);
  });

  test("buffer limit n < 0 is clamped to MAXLINE safely", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: -1 },
      ["negative_n_test", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("negative_n_test");
    expect(result.len).toBe(15);
  });

  test("literal tab character preservation without space expansion", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20 },
      ["col1\tcol2", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("col1\tcol2");
    expect(result.len).toBe(9);
  });

  test("line-wrapping and reverse-wrap backspace WipeOut", async ({ page }) => {
    // Create a small 10-column window: width = 10, lines = 4.
    // Type 12 characters "0123456789AB":
    // "0123456789" fills row 0 (cols 0..9).
    // "AB" wraps to row 1 (cols 0..1).
    // 3 backspaces erase 'B' (row 1, col 1), 'A' (row 1, col 0), then reverse-wrap to erase '9' (row 0, col 9).
    // Then type 'Z' and Enter.
    // String is "012345678Z".
    // Check row 1, col 0 is space (32).
    // Check row 0, col 9 is 'Z' (90).
    const result = await runGetstrTest(
      page,
      {
        fn: "wgetnstr",
        n: 20,
        win_lines: 4,
        win_cols: 10,
        check_y: 1,
        check_x: 0,
        check_y2: 0,
        check_x2: 9
      },
      ["0123456789AB", 0x08, 0x08, 0x08, "Z", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("012345678Z");
    expect(result.len).toBe(10);
    expect(result.cell1).toBe(32); // row 1, col 0 erased to space
    expect(result.cell2).toBe(90); // row 0, col 9 is 'Z'
  });

  test("scrolling window bottom-margin prompt tracking and wipeout", async ({ page }) => {
    // 3-line window (rows 0, 1, 2) with scrollok = true.
    // Start at row 2 (bottom margin).
    // Type 12 characters "0123456789AB". Wrapping at bottom margin scrolls window up 1 line.
    // Prompt origin adjusts from row 2 to row 1.
    // 3 backspaces + 'Z' + Enter.
    // String is "012345678Z".
    // Due to completion newline scrolling the window again, 'Z' is on row 0, col 9.
    // Row 2, col 0 should be space (32).
    const result = await runGetstrTest(
      page,
      {
        fn: "wgetnstr",
        n: 20,
        scroll: 1,
        win_lines: 3,
        win_cols: 10,
        start_y: 2,
        start_x: 0,
        check_y: 0,
        check_x: 9,
        check_y2: 2,
        check_x2: 0
      },
      ["0123456789AB", 0x08, 0x08, 0x08, "Z", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("012345678Z");
    expect(result.cell1).toBe(90); // 'Z' on row 0, col 9
    expect(result.cell2).toBe(32); // erased cell on row 2, col 0
  });

  test("echo cursor advancement to next line", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20, echo: 1, start_y: 0, start_x: 0 },
      ["abc", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("abc");
    expect(result.cury).toBe(1);
    expect(result.curx).toBe(0);
  });

  test("noecho hides input and advances cursor to next line", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20, echo: 0, start_y: 0, start_x: 0, check_y: 0, check_x: 0 },
      ["abc", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("abc");
    expect(result.cell1).toBe(32); // (0, 0) was never drawn
    expect(result.cury).toBe(1);
    expect(result.curx).toBe(0);
  });

  test("wrapper function getnstr", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "getnstr", n: 20 },
      ["getnstr_ok", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("getnstr_ok");
  });

  test("wrapper function mvwgetnstr", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "mvwgetnstr", n: 20, start_y: 2, start_x: 4 },
      ["mvw_ok", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("mvw_ok");
    expect(result.cury).toBe(3);
    expect(result.curx).toBe(0);
  });

  test("wrapper function wgetstr", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetstr" },
      ["wgetstr_ok", "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("wgetstr_ok");
  });

  test("wgetn_wstr basic wide characters", async ({ page }) => {
    const result = await runGetstrTest(
      page,
      { fn: "wgetn_wstr", n: 20 },
      [0x6f22, 0x5b57, "\r"] // "漢字"
    );
    expect(result.ret).toBe(0);
    expect(result.codes).toEqual([0x6f22, 0x5b57]);
    expect(result.len).toBe(2);
  });

  test("wgetn_wstr multi-column wide character wipeout", async ({ page }) => {
    // "漢" takes 2 columns (0 and 1).
    // Backspace should erase both columns with spaces and return cursor to (0, 0).
    // Then type 'A' + Enter.
    // Column 0 should be 'A' (65).
    // Column 1 should be space (32).
    const result = await runGetstrTest(
      page,
      {
        fn: "wgetn_wstr",
        n: 20,
        start_y: 0,
        start_x: 0,
        check_y: 0,
        check_x: 0,
        check_y2: 0,
        check_x2: 1
      },
      [0x6f22, 0x08, 0x41, "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.codes).toEqual([0x41]);
    expect(result.len).toBe(1);
    expect(result.cell1).toBe(65); // 'A'
    expect(result.cell2).toBe(32); // Erased 2nd half of wide char
    expect(result.cury).toBe(1);
    expect(result.curx).toBe(0);
  });

  test("wgetnstr delegation to wgetn_wstr in wide build", async ({ page }) => {
    // In wide build, wgetnstr internally calls wgetn_wstr and converts via PDC_wcstombs.
    const result = await runGetstrTest(
      page,
      { fn: "wgetnstr", n: 20 },
      [0x6f22, "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.str).toBe("漢");
  });

  test("wgetn_wstr word kill with wide characters", async ({ page }) => {
    // "漢字 あい" + Ctrl+W -> "漢字 "
    const result = await runGetstrTest(
      page,
      { fn: "wgetn_wstr", n: 20 },
      [0x6f22, 0x5b57, 0x20, 0x3042, 0x3044, 0x17, "\r"]
    );
    expect(result.ret).toBe(0);
    expect(result.codes).toEqual([0x6f22, 0x5b57, 0x20]);
    expect(result.len).toBe(3);
  });

});
