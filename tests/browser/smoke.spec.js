const { test, expect } = require("@playwright/test");

const FIXTURES = [
  "fixture_rendering",
  "fixture_resize_cursor",
  "fixture_keyboard",
  "fixture_mouse",
  "fixture_clipboard",
  "fixture_unicode"
];
const KEYBOARD_CASES = [
  {
    name: "Backspace",
    eventInit: { key: "Backspace", code: "Backspace" },
    expectedDetail: "fixture_keyboard:getch=0x08"
  },
  {
    name: "Alt+A",
    eventInit: { key: "a", code: "KeyA", altKey: true },
    expectedDetail: "fixture_keyboard:getch=0x1a1"
  },
  {
    name: "Ctrl+ArrowUp",
    eventInit: { key: "ArrowUp", code: "ArrowUp", ctrlKey: true },
    expectedDetail: "fixture_keyboard:getch=0x1e0"
  }
];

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

  const status = await page.evaluate(({ fixture, since }) => {
    const completion = window.__PDCursesTest.getCompletion()[fixture] ?? null;
    const events = window.__PDCursesTest.getEvents(since);
    if (completion === "complete") {
      return "complete";
    }
    return events.some((event) => event.type === "ready" && event.ready === false) ? "exited" : null;
  }, { fixture: fixtureName, since: eventCursor });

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

  return status;
}

async function runFixtureAndAssertCompletion(page, fixtureName) {
  const eventCursor = await launchFixture(page, fixtureName);
  return await awaitFixtureCompletion(page, fixtureName, eventCursor);
}

async function dispatchKeyboardEvent(page, eventInit) {
  await page.evaluate((init) => {
    const event = new KeyboardEvent("keydown", {
      altKey: false,
      bubbles: true,
      cancelable: true,
      code: "",
      composed: true,
      ctrlKey: false,
      key: "",
      metaKey: false,
      shiftKey: false,
      ...init
    });

    document.dispatchEvent(event);
  }, eventInit);
}

async function runKeyboardFixtureAndAssertResult(page, eventInit, expectedDetail) {
  const eventCursor = await launchFixture(page, "fixture_keyboard");
  await expect(page.locator(".screen").first()).toBeVisible();
  await expect.poll(() => page.evaluate((since) => {
    const events = window.__PDCursesTest.getEvents(since);
    return events.some((event) => event.type === "ready" && event.ready === true);
  }, eventCursor)).toBe(true);
  await dispatchKeyboardEvent(page, eventInit);

  await expect.poll(() => page.evaluate((since) => {
    const resultEvent = window.__PDCursesTest.getEvents(since).find((event) =>
      event.type === "fixture-status" &&
      event.detail.startsWith("fixture_keyboard:getch=")
    );
    return resultEvent?.detail ?? null;
  }, eventCursor)).toBe(expectedDetail);

  const status = await awaitFixtureCompletion(page, "fixture_keyboard", eventCursor);
  expect(status).toBe("complete");
}

test.describe("renderer", () => {
  test("linked library runs without a shell or renderer script", async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("**/test-shell.js", (route) => route.fulfill({
      contentType: "application/javascript",
      body: "export function startTestShell() {}"
    }));
    await page.goto("/emscripten/test.html?pdcurses-test=1");
    await page.addScriptTag({
      url: `/emscripten/${process.env.PDCURSES_STANDALONE_FIXTURE || "fixture_rendering"}.js`
    });
    await page.evaluate(() => {
      window.__standaloneEvents = [];
      window.__PDCursesTestSignal = (kind, detail) => window.__standaloneEvents.push({ kind, detail });
      window.Module({
        pdcurses: {
          pageSync: async () => { window.__pageSyncCalled = true; }
        }
      });
    });

    await expect.poll(() => page.evaluate(() =>
      window.__standaloneEvents.some((event) => event.detail === "fixture_rendering:complete")
    )).toBe(true);
    await expect(page.locator(".screen .layer.text").first()).toContainText("fixture_rendering");
    expect(await page.evaluate(() => ({
      pageSyncCalled: window.__pageSyncCalled,
      globalRenderer: "pdcurses" in window
    }))).toEqual({ pageSyncCalled: true, globalRenderer: false });
    expect(errors).toEqual([]);
  });

  test("page synchronization failure wakes the application", async ({ page }) => {
    const errors = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.route("**/test-shell.js", (route) => route.fulfill({
      contentType: "application/javascript",
      body: "export function startTestShell() {}"
    }));
    await page.goto("/emscripten/test.html?pdcurses-test=1");
    await page.addScriptTag({
      url: `/emscripten/${process.env.PDCURSES_STANDALONE_FIXTURE || "fixture_rendering"}.js`
    });
    await page.evaluate(() => {
      window.__stderr = [];
      window.Module({
        printErr: (message) => window.__stderr.push(message),
        pdcurses: { pageSync: async () => { throw new Error("sync failed"); } }
      });
    });

    await expect.poll(() => page.evaluate(() => window.__stderr.join("\n")))
      .toContain("initscr(): Unable to create SP");
    expect(errors.some((message) => message.includes("PDCurses screen initialization failed"))).toBe(true);
    await expect(page.locator(".screen")).toHaveCount(0);
  });

  test("uninstrumented test shell launches a linked fixture without a global renderer", async ({ page }) => {
    await page.addInitScript(() => {
      window.__standaloneEvents = [];
      window.__PDCursesTestSignal = (kind, detail) => window.__standaloneEvents.push({ kind, detail });
    });
    await page.goto("/emscripten/test.html");
    const button = page.getByRole("button", { name: "fixture_rendering", exact: true });
    await expect(button).toBeEnabled();
    await button.click();
    await expect.poll(() => page.evaluate(() =>
      window.__standaloneEvents.some((event) => event.detail === "fixture_rendering:complete")
    )).toBe(true);
    expect(await page.evaluate(() => "pdcurses" in window)).toBe(false);
  });

  test("renderer module exports a constructor without creating a global instance", async ({ page }) => {
    await page.goto("/");
    const result = await page.evaluate(async () => {
      const { PDCurses } = await import("/emscripten/pdcurses.js");
      const globalCreated = "pdcurses" in window;
      const first = new PDCurses();
      const second = new PDCurses();
      return {
        globalCreated,
        globalAfterConstruction: "pdcurses" in window,
        distinctInstances: first !== second,
        hasScreenOpen: typeof first.PDC_scr_open_async === "function"
      };
    });

    expect(result).toEqual({
      globalCreated: false,
      globalAfterConstruction: false,
      distinctInstances: true,
      hasScreenOpen: true
    });
  });

  test("shell preserves an existing renderer instance", async ({ page }) => {
    await page.addInitScript(() => {
      window.pdcurses = { suppliedByPage: true };
    });
    await gotoRenderer(page);
    expect(await page.evaluate(() => window.pdcurses.suppliedByPage)).toBe(true);
    await assertNoErrors(page);
  });

  test("test shell contains and probes only fixtures", async ({ page }) => {
    const demoRequests = [];
    page.on("request", (request) => {
      if (request.method() === "HEAD" && !new URL(request.url()).pathname.includes("/fixture_")) {
        demoRequests.push(request.url());
      }
    });

    await gotoRenderer(page);
    await expect(page.getByRole("button", { name: "fixture_rendering", exact: true })).toBeEnabled();
    await expect(page.getByRole("button", { name: "firework", exact: true })).toHaveCount(0);
    expect(demoRequests).toEqual([]);
  });

  test("renderer loads and exposes test API", async ({ page }) => {
    await gotoRenderer(page);
    const state = await page.evaluate(() => window.__PDCursesTest.getState());
    expect(state.rendererLoaded).toBe(true);
    await assertNoErrors(page);
  });

  test("global line color updates existing underlines and resets", async ({ page }) => {
    await gotoRenderer(page);
    const since = await launchFixture(page, "fixture_line_color");
    const waitForStage = async (stage) => {
      await expect.poll(() => page.evaluate(({ since, stage }) =>
        window.__PDCursesTest.getEvents(since).some((event) =>
          event.type === "fixture-status" && event.detail === `fixture_line_color:${stage}`
        ), { since, stage })).toBe(true);
    };
    const readUnderlines = () => page.evaluate(() => {
      const renderer = window.pdcurses;
      const rows = renderer.rowBuffer;
      return {
        normal: rows[0].layers[renderer.UNDERLINE_LAYER].cachedNormalGradients,
        reverse: rows[1].layers[renderer.UNDERLINE_LAYER].cachedNormalGradients,
        italic: rows[2].layers[renderer.CELLS_LAYER].cells[0].style.getPropertyValue("--pdc-line-color"),
        wide: rows[3].layers[renderer.CELLS_LAYER].cells[0].style.getPropertyValue("--pdc-line-color"),
        blink: rows[4].layers[renderer.UNDERLINE_LAYER].cachedNormalGradients,
        blinkHidden: rows[4].layers[renderer.UNDERLINE_LAYER].cachedBlinkGradients,
        newCell: rows[5].layers[renderer.UNDERLINE_LAYER].cachedNormalGradients,
        cursor: renderer.cursorElement.style.getPropertyValue("--pdc-line-color")
      };
    });

    await waitForStage("default");
    await expect.poll(readUnderlines).toMatchObject({
      normal: expect.stringContaining("#c0c000"),
      reverse: expect.stringContaining("#0000c0"),
      italic: "#c0c000",
      wide: "#c0c000",
      blink: expect.stringContaining("#c0c000"),
      blinkHidden: expect.not.stringContaining("#c0c000"),
      cursor: ""
    });
    await page.keyboard.press("a");
    await waitForStage("red");
    await expect.poll(readUnderlines).toMatchObject({
      normal: expect.stringContaining("#c00000"),
      reverse: expect.stringContaining("#c00000"),
      italic: "#c00000",
      wide: "#c00000",
      blink: expect.stringContaining("#c00000"),
      blinkHidden: expect.not.stringContaining("#c00000"),
      newCell: expect.stringContaining("#c00000"),
      cursor: "#c00000"
    });
    await page.keyboard.press("a");
    await waitForStage("redefined");
    await expect.poll(readUnderlines).toMatchObject({
      normal: expect.stringContaining("#00ffff"),
      italic: "#00ffff",
      wide: "#00ffff",
      cursor: "#00ffff"
    });
    await page.keyboard.press("a");
    await waitForStage("black");
    await expect.poll(readUnderlines).toMatchObject({
      normal: expect.stringContaining("#000000"),
      italic: "#000000",
      wide: "#000000",
      cursor: "#000000"
    });
    await page.keyboard.press("a");
    await waitForStage("reset");
    await expect.poll(readUnderlines).toMatchObject({
      normal: expect.stringContaining("#c0c000"),
      reverse: expect.stringContaining("#0000c0"),
      italic: "#c0c000",
      wide: "#c0c000",
      cursor: ""
    });
    await page.keyboard.press("a");
    await awaitFixtureCompletion(page, "fixture_line_color", since);
  });

  test("session state resets on free and supports reopening", async ({ page }) => {
    await gotoRenderer(page);
    const result = await page.evaluate(async () => {
      const renderer = window.pdcurses;
      const heap = new Int32Array(new SharedArrayBuffer(4));
      const initialMapIsObject = !Array.isArray(renderer.colorMap) &&
        Object.keys(renderer.colorMap).length === 0;

      await renderer.PDC_scr_open_async(heap, 0);
      renderer.PDC_init_color(7, 0x123456);
      const initialColor = renderer.colorMap[7];
      renderer.PDC_mouse_set(true);
      renderer.mouseClickTracking[0].count = 2;
      renderer.inputBuffer.push(42);
      renderer.PDC_set_keyboard_binary(true);
      renderer.isSelecting = true;
      renderer.resizeHandler();
      const oldScreen = renderer.screenElement;
      renderer.PDC_scr_free();

      const closed = {
        mapIsObject: !Array.isArray(renderer.colorMap),
        colors: Object.keys(renderer.colorMap),
        input: renderer.inputBuffer,
        clickCount: renderer.mouseClickTracking[0].count,
        keyboardBinaryMode: renderer.keyboardBinaryMode,
        isSelecting: renderer.isSelecting,
        screenElement: renderer.screenElement
      };
      oldScreen.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      await new Promise((resolve) => setTimeout(resolve, renderer.PDC_RESIZE_WAIT * 2));

      await renderer.PDC_scr_open_async(heap, 0);
      renderer.PDC_init_color(7, 0xabcdef);
      const reopened = {
        color: renderer.colorMap[7],
        input: renderer.inputBuffer.slice(),
        screenConnected: renderer.screenElement.isConnected
      };
      renderer.PDC_scr_free();
      return { initialMapIsObject, initialColor, closed, reopened };
    });

    expect(result.initialMapIsObject).toBe(true);
    expect(result.initialColor).toBe("#123456");
    expect(result.closed).toEqual({
      mapIsObject: true,
      colors: [],
      input: [],
      clickCount: 0,
      keyboardBinaryMode: false,
      isSelecting: false,
      screenElement: null
    });
    expect(result.reopened).toEqual({
      color: "#abcdef",
      input: [],
      screenConnected: true
    });
    await assertNoErrors(page);
  });

  test("resize events are coalesced ahead of other input", async ({ page }) => {
    await gotoRenderer(page);
    const result = await page.evaluate(async () => {
      const { PDCurses } = await import("/emscripten/pdcurses.js");
      const renderer = new PDCurses();
      const heap = new Int32Array(new SharedArrayBuffer(4));
      renderer.set_key_notify(heap, 0);
      renderer.PDC_RESIZE_WAIT = 1;
      renderer.screenElement = {};
      renderer.numCols = 80;
      renderer.numRows = 24;
      renderer.getGridDimensions = () => ({ numCols: 81, numRows: 24 });
      renderer.inputBuffer.push("a".charCodeAt(0));

      const resize = async () => {
        renderer.resizeHandler();
        await new Promise((resolve) => setTimeout(resolve, 30));
      };
      await resize();
      renderer.inputBuffer.push("b".charCodeAt(0));
      await resize();
      const queued = renderer.inputBuffer.slice();
      const notified = Atomics.load(heap, 0);
      const keys = [renderer.PDC_get_key(), renderer.PDC_get_key(), renderer.PDC_get_key()];
      const drained = Atomics.load(heap, 0);
      await resize();
      const requeued = renderer.PDC_get_key();
      return { queued, notified, keys, drained, requeued, resizeKey: renderer.KEY_RESIZE };
    });

    expect(result.queued).toEqual([result.resizeKey, 97, 98]);
    expect(result.notified).toBe(1);
    expect(result.keys).toEqual([result.resizeKey, 97, 98]);
    expect(result.drained).toBe(0);
    expect(result.requeued).toBe(result.resizeKey);
  });

  test("resize flag tracks repeated delivered events", async ({ page }) => {
    await gotoRenderer(page);
    const eventCursor = await launchFixture(page, "fixture_resize");
    const hasStatus = async (detail) => page.evaluate(({ since, detail }) =>
      window.__PDCursesTest.getEvents(since).some((event) =>
        event.type === "fixture-status" && event.detail === `fixture_resize:${detail}`
      ), { since: eventCursor, detail });
    const advance = async (stage, keys) => page.evaluate(({ stage, keys }) => {
      const renderer = window.pdcurses;
      renderer.inputBuffer.push(...keys.map((key) =>
        key === "resize" ? renderer.KEY_RESIZE : key
      ));
      if (keys.length) renderer.notifyKeyWaiter();
      window.__resizeStage = stage;
    }, { stage, keys });

    await expect.poll(() => hasStatus("ready")).toBe(true);
    await advance(1, ["resize"]);
    await expect.poll(() => hasStatus("first")).toBe(true);
    await advance(2, ["resize", 97]);
    await expect.poll(() => hasStatus("repeated")).toBe(true);
    await advance(3, []);
    await expect.poll(() => hasStatus("cleared")).toBe(true);
    await advance(4, [0x222, "resize"]);
    await expect.poll(() => hasStatus("again")).toBe(true);
    await advance(5, ["resize", 98]);
    await expect.poll(() => hasStatus("complete")).toBe(true);
    await assertNoErrors(page);
  });

  test("testcurs handles repeated resizes in the attribute test", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await gotoRenderer(page);
    await launchFixture(page, "fixture_testcurs");
    const text = page.locator(".screen .layer.text");
    await expect(text.filter({ hasText: "PDCurses Test Program" })).toHaveCount(1);
    for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(text.filter({ hasText: "Character Attributes" })).toHaveCount(1);

    for (const size of [{ width: 1150, height: 750 }, { width: 1000, height: 700 }]) {
      await page.setViewportSize(size);
      await expect.poll(() => page.evaluate(() => {
        const renderer = window.pdcurses;
        const actual = renderer.getGridDimensions(renderer.screenElement);
        return renderer.numCols === actual.numCols && renderer.numRows === actual.numRows;
      })).toBe(true);
      await expect(text.filter({ hasText: "Character Attributes" })).toHaveCount(1);
    }
    await assertNoErrors(page);
  });

  test("testcurs handles resize while waiting on a window or pad", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await gotoRenderer(page);
    await launchFixture(page, "fixture_testcurs");
    const text = page.locator(".screen .layer.text");
    await expect(text.filter({ hasText: "PDCurses Test Program" })).toHaveCount(1);
    await page.keyboard.press("Enter");
    await expect(text.filter({ hasText: "Press any key to continue" })).toHaveCount(1);
    await page.setViewportSize({ width: 1150, height: 750 });
    await expect.poll(() => page.evaluate(() => {
      const renderer = window.pdcurses;
      const actual = renderer.getGridDimensions(renderer.screenElement);
      return renderer.numCols === actual.numCols && renderer.numRows === actual.numRows;
    })).toBe(true);
    await expect(text.filter({ hasText: "Press any key to continue" })).toHaveCount(1);
    await page.keyboard.press("a");
    await expect(text.filter({ hasText: "You should have a rectangle" })).toHaveCount(1);
    await expect(text.filter({ hasText: "You should have heard a beep" })).toHaveCount(1);
    await page.keyboard.press("a");
    await expect(text.filter({ hasText: "You should have seen a flash" })).toHaveCount(1);
    await page.keyboard.press("a");
    await expect(text.filter({ hasText: "PDCurses Test Program" })).toHaveCount(1);

    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(text.filter({ hasText: "This is a new pad" })).toHaveCount(1);
    await page.setViewportSize({ width: 1000, height: 700 });
    await expect.poll(() => page.evaluate(() => {
      const renderer = window.pdcurses;
      const actual = renderer.getGridDimensions(renderer.screenElement);
      return renderer.numCols === actual.numCols && renderer.numRows === actual.numRows;
    })).toBe(true);
    await expect(text.filter({ hasText: "This is a new pad" })).toHaveCount(1);
    await page.keyboard.press("a");
    await expect(text.filter({ hasText: "This is a new subpad" })).toHaveCount(1);
    await assertNoErrors(page);
  });

  test("testcurs applies a resize after blocking string input returns", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await gotoRenderer(page);
    await launchFixture(page, "fixture_testcurs");
    const text = page.locator(".screen .layer.text");
    await expect(text.filter({ hasText: "PDCurses Test Program" })).toHaveCount(1);
    await page.keyboard.press("End");
    await page.keyboard.press("Enter");
    await expect(text.filter({ hasText: "Wide Character Input Test" })).toHaveCount(1);
    await page.evaluate(() => {
      const renderer = window.pdcurses;
      const getKey = renderer.PDC_get_key.bind(renderer);
      renderer.PDC_get_key = () => {
        const key = getKey();
        if (key === renderer.KEY_RESIZE) window.__stringResizeConsumed = true;
        return key;
      };
    });

    await page.setViewportSize({ width: 1150, height: 750 });
    await expect.poll(() => page.evaluate(() => window.__stringResizeConsumed === true)).toBe(true);
    await page.keyboard.type("x");
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate(() => {
      const renderer = window.pdcurses;
      const actual = renderer.getGridDimensions(renderer.screenElement);
      return renderer.numCols === actual.numCols && renderer.numRows === actual.numRows;
    })).toBe(true);
    await expect(text.filter({ hasText: "0078 x" })).toHaveCount(1);
    await assertNoErrors(page);
  });

  test("testcurs reports when its fixed window no longer fits", async ({ page }) => {
    const errors = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.setViewportSize({ width: 1280, height: 900 });
    await gotoRenderer(page);
    await launchFixture(page, "fixture_testcurs");
    await expect(page.locator(".screen .layer.text").filter({
      hasText: "PDCurses Test Program"
    })).toHaveCount(1);
    await page.setViewportSize({ width: 350, height: 220 });
    await expect.poll(() => errors.some((error) =>
      error.includes("Screen too small for the test window")
    )).toBe(true);
    await expect(page.locator(".screen")).toBeHidden();
  });

  test("endwin releases the page and resumes with a buffered resize", async ({ page }) => {
    await gotoRenderer(page);
    const eventCursor = await launchFixture(page, "fixture_endwin");
    const hasStatus = async (detail) => page.evaluate(({ since, detail }) =>
      window.__PDCursesTest.getEvents(since).some((event) =>
        event.type === "fixture-status" && event.detail === `fixture_endwin:${detail}`
      ), { since: eventCursor, detail });

    await expect.poll(() => hasStatus("suspended")).toBe(true);
    await expect(page.locator(".screen")).toBeHidden();
    await page.evaluate(() => {
      const button = document.createElement("button");
      button.textContent = "Page control";
      button.onclick = () => { window.__pageClicked = true; };
      document.body.append(button);
    });
    await page.getByRole("button", { name: "Page control" }).click();
    await page.keyboard.press("a");
    expect(await page.evaluate(() => ({
      clicked: window.__pageClicked,
      input: window.pdcurses.inputBuffer.slice(),
      mouseEnabled: window.pdcurses.mouseEnabled
    }))).toEqual({ clicked: true, input: [], mouseEnabled: true });

    await page.setViewportSize({ width: 900, height: 600 });
    await expect.poll(() => page.evaluate(() =>
      window.pdcurses.inputBuffer.includes(window.pdcurses.KEY_RESIZE)
    )).toBe(true);
    await page.evaluate(() => { window.__endwinStage = 1; });
    await expect.poll(() => hasStatus("resumed-with-resize")).toBe(true);
    await expect(page.locator(".screen")).toBeVisible();
    await page.keyboard.press("z");
    await page.evaluate(() => document.dispatchEvent(new MouseEvent("mouseup", {
      bubbles: true, button: 0
    })));
    expect(await page.evaluate(() => ({
      keyboard: window.pdcurses.inputBuffer.includes("z".charCodeAt(0)),
      mouse: window.pdcurses.inputBuffer.includes(window.pdcurses.KEY_MOUSE),
      mouseEnabled: window.pdcurses.mouseEnabled
    }))).toEqual({ keyboard: true, mouse: true, mouseEnabled: true });

    await page.evaluate(() => { window.__endwinStage = 2; });
    await expect.poll(() => hasStatus("suspended-again")).toBe(true);
    await expect(page.locator(".screen")).toBeHidden();
    await page.evaluate(() => { window.__endwinStage = 3; });
    await expect.poll(() => hasStatus("refreshed")).toBe(true);
    await expect(page.locator(".screen")).toBeVisible();
    await page.evaluate(() => { window.__endwinStage = 4; });
    await expect.poll(() => hasStatus("complete")).toBe(true);
    await expect(page.locator(".screen")).toHaveCount(0);
    await assertNoErrors(page);
  });

  test("delscreen followed by newterm reopens a working screen", async ({ page }) => {
    await gotoRenderer(page);
    const eventCursor = await launchFixture(page, "fixture_newterm");
    const hasStatus = async (detail) => page.evaluate(({ since, detail }) =>
      window.__PDCursesTest.getEvents(since).some((event) =>
        event.type === "fixture-status" && event.detail === `fixture_newterm:${detail}`
      ), { since: eventCursor, detail });

    await expect.poll(() => hasStatus("first")).toBe(true);
    await expect(page.locator(".screen .layer.text").first()).toContainText("first screen");
    await page.evaluate(() => { window.__newtermStage = 1; });
    await expect.poll(() => hasStatus("deleted")).toBe(true);
    await expect(page.locator(".screen")).toHaveCount(0);

    await page.evaluate(() => { window.__newtermStage = 2; });
    await expect.poll(() => hasStatus("second")).toBe(true);
    await expect(page.locator(".screen")).toHaveCount(1);
    await expect(page.locator(".screen .layer.text").first()).toContainText("second screen");
    await page.keyboard.press("z");
    await expect.poll(() => hasStatus("input")).toBe(true);
    await page.evaluate(() => { window.__newtermStage = 3; });
    await expect.poll(() => hasStatus("complete")).toBe(true);
    await expect(page.locator(".screen")).toHaveCount(0);
    await assertNoErrors(page);
  });

  for (const fixtureName of FIXTURES) {
    test(`${fixtureName} completion/status`, async ({ page }) => {
      await gotoRenderer(page);
      const status = await runFixtureAndAssertCompletion(page, fixtureName);
      expect(["complete", "exited"]).toContain(status);
    });
  }

  for (const keyboardCase of KEYBOARD_CASES) {
    test(`fixture_keyboard maps ${keyboardCase.name}`, async ({ page }) => {
      await gotoRenderer(page);
      await runKeyboardFixtureAndAssertResult(
        page,
        keyboardCase.eventInit,
        keyboardCase.expectedDetail
      );
    });
  }

  test("chromium renderer snapshot", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium");
    await gotoRenderer(page);
    await runFixtureAndAssertCompletion(page, "fixture_rendering");

    const screen = page.locator(".screen").first();
    await expect(screen).toBeVisible();
    await expect(screen).toHaveScreenshot("fixture-rendering.png");
  });
});
