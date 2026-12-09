# Emscripten PDCurses

Emscripten PDCurses (EPDCurses) is a Curses library for C applications compiled
with [Emscripten] and run in a web browser. It started as a fork of [PDCurses],
but includes browser-specific changes and supports **only Emscripten and
browsers**. Other platforms aren't supported and aren't planned.

The library provides a wide-character build, a browser-based screen and
keyboard/mouse input, and access to browser clipboard functionality.
See the [compatibility guide](docs/COMPATIBILITY.md) for information on
porting/developing applications; it describes important differences and
limitations.

## Requirements

- [Emscripten SDK][Emscripten] and its active environment, including
  `emcc` and `emrun`. The presets require the `EMSDK` environment
  variable to point to the SDK installation; activate it as described
  in the [SDK instructions][emsdk-install].
- [CMake] 3.21 or newer and [Ninja].
- [Python 3][Python] for generating the Emscripten JavaScript library.
- A browser supporting the web features used by the renderer and
  Emscripten pthreads. The server must provide cross-origin isolation
  with COOP and COEP headers; see [Emscripten's pthread documentation][pthreads].
- For browser tests only: [Node.js and npm][Node.js], plus the Playwright
  browsers and any required host dependencies.

## Build

From the repository root, after activating the Emscripten environment:

```sh
cmake --preset library
cmake --build --preset library
```

The archive is `build/library/libpdcursesw.a`; the generated
`build/library/libpdcurses.js` and `emscripten/pdcurses.css` are
also needed by applications.

Each visible configure preset has a build preset with the same name:

| Preset | Purpose |
| --- | --- |
| `library` | Release library only, without demos. |
| `demos` | Release library and interactive demo programs. |
| `debug-library` | Debug library only, with debug logging enabled. |
| `debug-demos` | Debug library and interactive demo programs. |
| `browser-tests` | Release library and browser test fixtures; registers the Playwright suite with CTest. |

Use `cmake --preset <name>` followed by `cmake --build --preset <name>`.
Builds are kept separately in `build/<name>`. The hidden `base` preset
provides shared settings and cannot be configured directly.

To try the demos:

```sh
cmake --preset demos
cmake --build --preset demos
cd build/demos
emrun --no-browser --hostname 127.0.0.1 --port 8000 --serve-root . emscripten/index.html
```

Open `http://127.0.0.1:8000/emscripten/index.html` in a browser. Use an
HTTP server configured for cross-origin isolation when deploying; opening
the HTML file directly is not sufficient.

To install the library and headers, for example to a separate directory:

```sh
cmake --install build/library --prefix /path/to/epdcurses
```

Without `--prefix`, CMake uses the preset's install prefix:
`$EMSDK/upstream/emscripten/system`. The archive, generated JavaScript
library and CSS are installed under `lib/pdcurses`, and headers under
`include/pdcurses`. CMake package files are installed under
`lib/cmake/EPDCurses`.

## Use in an application

Compile and link with Emscripten's pthread support. All Curses calls must
run on **one application thread**, not the browser main thread; EPDCurses
is not thread-safe. The following example runs `main()` on a pthread:

```sh
emcc -pthread -I/path/to/epdcurses/include/pdcurses -c app.c -o app.o
emcc app.o /path/to/epdcurses/lib/pdcurses/libpdcursesw.a \
  -pthread -sPROXY_TO_PTHREAD -sMODULARIZE -sEXPORT_NAME=createApp \
  --js-library /path/to/epdcurses/lib/pdcurses/libpdcurses.js \
  -o app.js
```

Load `pdcurses.css` and `app.js` in the page, then call `createApp()`.
Serve the generated JavaScript, WebAssembly and worker assets together.
The renderer creates its own modal screen, using the viewport to represent
a single terminal.

If you include EPDCurses in another CMake project with `add_subdirectory`,
linking the build-tree target supplies its include directory, `-pthread`
compile/link options, and generated `libpdcurses.js` linker option.
For example:

```cmake
cmake_minimum_required(VERSION 3.21)
project(browser_app LANGUAGES C)

add_subdirectory(/path/to/EPDCurses epdcurses)

add_executable(app app.c)
set_target_properties(app PROPERTIES SUFFIX ".js")
target_link_libraries(app PRIVATE EPDCurses::pdcurses)
target_link_options(app PRIVATE
  -sEXIT_RUNTIME=1
  "-sEXPORTED_FUNCTIONS=['_main','_malloc']"
  -sMODULARIZE
  -sPROXY_TO_PTHREAD
  -sPTHREAD_POOL_SIZE=2
)
```

Configure the project with the Emscripten toolchain (for example,
`emcmake cmake -S . -B build -G Ninja`), then build it with
`cmake --build build`. The `pdcurses` target does **not** set the
application-specific Emscripten options shown above. This build-tree
integration is separate from using the installed archive and JavaScript
library with the direct `emcc` commands above.

After installing EPDCurses, a separate CMake project can instead use the
exported package:

```cmake
find_package(EPDCurses CONFIG REQUIRED)

add_executable(app app.c)
set_target_properties(app PROPERTIES SUFFIX ".js")
target_link_libraries(app PRIVATE EPDCurses::pdcurses)
target_link_options(app PRIVATE
  -sEXIT_RUNTIME=1
  "-sEXPORTED_FUNCTIONS=['_main','_malloc']"
  -sMODULARIZE
  -sPROXY_TO_PTHREAD
  -sPTHREAD_POOL_SIZE=2
)
```

Configure with the Emscripten toolchain and tell CMake where the package
was installed:
`emcmake cmake -S . -B build -G Ninja
-DEPDCurses_DIR=/path/to/epdcurses/lib/cmake/EPDCurses`. Linking
`EPDCurses::pdcurses` adds the installed headers, pthread compile/link
options, and installed `libpdcurses.js` linker option. The app still
loads `pdcurses.css` in its page and supplies its own application-specific
Emscripten link options.

An optional callback can synchronize the page before screen measurement:

```js
createApp({
  pdcurses: { pageSync: async () => { /* prepare the page */ } }
});
```

`pageSync` runs on the browser main thread after font loading and before
screen dimensions are measured. A rejection fails screen initialization.
If omitted, `window.pdcPageSync` is used when present. Do not wait for
the application thread from this callback: it is blocked during screen
initialization.

## Browser tests

From the repository root:

```sh
npm --prefix tests ci
npm --prefix tests run playwright:install
cmake --preset browser-tests
cmake --build --preset browser-tests
ctest --preset browser-tests
```

On Linux, Playwright's browser dependencies may also be required; see
the [Playwright installation instructions][Playwright]. The tests cover
Chromium, Firefox and WebKit and launch `emrun` automatically.

## Documentation

- [Compatibility and migration](docs/COMPATIBILITY.md)
- [User's guide](docs/USERS.md)
- [Curses API manual](docs/MANUAL.md)
- [Demo programs and distribution status](demos/README.md)
- [Browser test details](tests/browser/README.md)

Emscripten PDCurses is derived from [PDCurses](https://pdcurses.org/). The core
package, original ports, and new contributions in this repository are released
into the public domain under [The Unlicense](LICENSE).

Some files in the demos directory have separate licenses; see their
[distribution status](demos/README.md). This software is provided AS IS with NO
WARRANTY whatsoever.

[Emscripten]: https://emscripten.org/
[emsdk-install]: https://emscripten.org/docs/getting_started/downloads.html
[pthreads]: https://emscripten.org/docs/porting/pthreads.html
[PDCurses]: https://github.com/wmcbrine/PDCurses
[CMake]: https://cmake.org/download/
[Ninja]: https://ninja-build.org/
[Python]: https://www.python.org/downloads/
[Node.js]: https://nodejs.org/
[Playwright]: https://playwright.dev/docs/intro#installing-playwright
