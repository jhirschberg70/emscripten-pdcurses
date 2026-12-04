import { startPDCursesShell } from "./browser-shell.js";

const fixtures = [
  { name: "fixture_rendering", script: "fixture_rendering.js" },
  { name: "fixture_line_color", script: "fixture_line_color.js" },
  { name: "fixture_resize", script: "fixture_resize.js" },
  { name: "fixture_resize_cursor", script: "fixture_resize_cursor.js" },
  { name: "fixture_slk", script: "fixture_slk.js" },
  { name: "fixture_keyboard", script: "fixture_keyboard.js" },
  { name: "fixture_mouse", script: "fixture_mouse.js" },
  { name: "fixture_clipboard", script: "fixture_clipboard.js" },
  { name: "fixture_endwin", script: "fixture_endwin.js" },
  { name: "fixture_newterm", script: "fixture_newterm.js" },
  { name: "fixture_tracedump", script: "fixture_tracedump.js" },
  { name: "fixture_unicode", script: "fixture_unicode.js" },
  { name: "fixture_getstr", script: "fixture_getstr.js" },
  { name: "fixture_testcurs", script: "fixture_testcurs.js" }
];

function createTestState() {
  const state = {
    rendererLoaded: false,
    ready: false,
    activeDemo: null,
    diagnostics: [],
    events: [],
    errors: [],
    completion: {}
  };

  const internal = {
    recordDiagnostic(entry) {
      state.diagnostics.push({ time: Date.now(), ...entry });
    },
    attachRenderer(renderer) {
      window.pdcurses = renderer;
      patchRendererForReadySignals(renderer);
    },
    setRendererLoaded() {
      state.rendererLoaded = true;
      state.events.push({ time: Date.now(), type: "renderer-loaded" });
    },
    setActiveDemo(name) {
      state.activeDemo = name;
      state.events.push({ time: Date.now(), type: "demo-selected", name });
    },
    setReady(ready) {
      state.ready = ready;
      state.events.push({ time: Date.now(), type: "ready", ready });
    },
    addError(source, message) {
      state.errors.push({ time: Date.now(), source, message });
    },
    updateFixture(kind, detail) {
      state.events.push({ time: Date.now(), type: kind, detail });
      if (kind === "fixture-status" && detail.includes(":")) {
        const [name, value] = detail.split(":", 2);
        state.completion[name] = value;
      }
    }
  };

  const readOnlyApi = Object.freeze({
    isReady: () => state.ready,
    getState: () => ({
      rendererLoaded: state.rendererLoaded,
      ready: state.ready,
      activeDemo: state.activeDemo
    }),
    getEvents: (since = 0) => state.events.slice(since).map((event) => ({ ...event })),
    getErrors: (since = 0) => state.errors.slice(since).map((error) => ({ ...error })),
    getDiagnostics: (since = 0) => state.diagnostics.slice(since).map((entry) => ({ ...entry })),
    getCompletion: () => ({ ...state.completion }),
    getCatalog: () => fixtures.map((entry) => ({ ...entry }))
  });

  return { internal, readOnlyApi };
}

function patchRendererForReadySignals(renderer) {
  const open = (renderer.PDC_scr_open || renderer.PDC_scr_open_async)?.bind(renderer);
  const openAsync = renderer.PDC_scr_open_async?.bind(renderer);
  const close = renderer.PDC_scr_close?.bind(renderer);
  const resume = renderer.PDC_reset_prog_mode?.bind(renderer);

  if (renderer.PDC_scr_open) {
    renderer.PDC_scr_open = (...args) => {
      const result = open(...args);
      if (result && typeof result.then === "function") {
        result.then(() => window.__PDCursesTestInternal?.setReady(true));
      } else {
        window.__PDCursesTestInternal?.setReady(true);
      }
      return result;
    };
  }

  if (renderer.PDC_scr_open_async) {
    renderer.PDC_scr_open_async = async (...args) => {
      const result = await openAsync(...args);
      window.__PDCursesTestInternal?.setReady(true);
      return result;
    };
  }

  if (renderer.PDC_scr_close) {
    renderer.PDC_scr_close = (...args) => {
      const result = close(...args);
      window.__PDCursesTestInternal?.setReady(false);
      return result;
    };
  }

  if (renderer.PDC_reset_prog_mode) {
    renderer.PDC_reset_prog_mode = (...args) => {
      const result = resume(...args);
      window.__PDCursesTestInternal?.setReady(true);
      return result;
    };
  }
}

export async function startTestShell() {
  const isTesting = new URLSearchParams(window.location.search).get("pdcurses-test") === "1";
  if (isTesting) {
    const { internal, readOnlyApi } = createTestState();
    window.__PDCursesTestInternal = internal;
    Object.defineProperty(window, "__PDCursesTest", {
      value: readOnlyApi,
      writable: false,
      configurable: false,
      enumerable: false
    });
    window.__PDCursesTestSignal = (kind, detail = "") => {
      internal.updateFixture(kind, String(detail));
    };

    window.addEventListener("error", (event) => {
      window.__PDCursesTestInternal?.addError("window-error", event.message);
    });

    window.addEventListener("unhandledrejection", (event) => {
      const message = event.reason instanceof Error ? event.reason.message : String(event.reason);
      window.__PDCursesTestInternal?.addError("unhandledrejection", message);
    });

    const { PDCurses } = await import("./pdcurses.js");
    if (!window.pdcurses) {
      window.pdcurses = new PDCurses();
    }
    internal.setRendererLoaded();
    patchRendererForReadySignals(window.pdcurses);
  }

  await startPDCursesShell({
    catalog: fixtures,
    onLaunch: (name) => window.__PDCursesTestInternal?.setActiveDemo(name),
    onError: (message) => window.__PDCursesTestInternal?.addError("shell", message)
  });
}
