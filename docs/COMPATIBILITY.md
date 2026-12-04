# Porting applications to EPDCurses

EPDCurses runs PDCurses applications compiled with Emscripten in a browser.
When moving an application from a native PDCurses build, account for these
browser-specific differences.

## Application thread and startup

EPDCurses uses Emscripten pthreads ([build configuration](../CMakeLists.txt)).
Call all Curses functions from one application thread. Don't call blocking
Curses functions on the browser main thread. The library uses blocking atomic
waits for screen initialization, input, and clipboard operations; the browser
main thread can't perform these waits.

Compile and link with `-pthread`. One common way to run an application's
`main()` on a worker is `-sPROXY_TO_PTHREAD`; alternatively, start a worker
thread yourself and make all Curses calls there. `-sMODULARIZE` is an optional
JavaScript module-loading choice, not a requirement of the Curses library. Serve
the application with the cross-origin isolation headers required by [Emscripten
pthreads](https://emscripten.org/docs/porting/pthreads.html).

## Screen size and resize

The browser renderer creates a full-viewport Curses screen and calculates rows
and columns from the viewport size and the selected font's cell dimensions. It
does not create a separately resizable native window or fixed-size terminal.
[`PDC_resize_screen()`](../emscripten/pdcscrn.c) uses the browser's current
dimensions and ignores requested row and column values.

When the viewport changes, the renderer queues `KEY_RESIZE` if the measured grid
changes. Enable keypad mode to receive it, then call `resize_term(0, 0)` to
update internal data structures to the new dimensions. Once `getch()` processes
the event, `is_termresized()` reports true until `resize_term()` clears the flag.
As with PDCurses generally, resize any application-created windows yourself.

## Keyboard input modes and shortcuts

Keyboard input comes from browser `KeyboardEvent` events, not a terminal or
console driver. The renderer maps common keys (including arrows, navigation
Unmapped keys are dropped, and the browser or operating system may reserve some
keys, function keys, and selected modifier combinations) to PDCurses key codes.
combinations. Enable `keypad(win, TRUE)` to receive mapped special-key codes
from `wgetch()`.

The effect of [`raw()`](../pdcurses/inopts.c) on browser shortcuts differs from
ordinary cbreak or cooked input:

- In non-raw modes, EPDCurses generally leaves browser defaults enabled. A
  browser shortcut can run while its mapped key event is also delivered to the
  application. This lets browser shortcuts continue to work during normal Curses
  input.
- In raw mode, EPDCurses calls `preventDefault()` for keydown events that the
  browser allows the page to cancel, while still queuing mapped keys for the
  application. Browser- or operating-system-reserved actions that do not provide
  a cancelable key event may still occur; modifier-only and unmapped keys are
  not delivered as Curses input.
- Escape is prevented from triggering its browser default in either mode and is
  still delivered as a key. Ctrl+Shift+C and Ctrl+Shift+V are also special cases
  in either mode: the renderer handles them as copy and paste commands and does
  not pass them to `wgetch()`.

As with PDCurses, [`meta()`](../pdcurses/inopts.c) changes the core's raw-input
state but does not change the renderer's browser-shortcut handling. Use
`raw()`/`noraw()` when you intend to toggle browser key-default prevention
([keyboard event handling](../emscripten/pdcurses.js)).

Positive `wtimeout()` values are millisecond delays. Unlike PDCurses drivers
that poll in 50 ms intervals, this port waits on an atomic notification for the
requested duration. Actual wake-up timing is still subject to browser and worker
scheduling, and filtering input can cause a wait to repeat. `PDC_get_input_fd()`
has been deprecated in PDCurses and returns `0`.

## Line input

The line-input functions use the wide input path
([`getstr.c`](../pdcurses/getstr.c)). In `wgetn_wstr()`, Enter and Down Arrow
finish input, Backspace and Left Arrow erase one character, and `KEY_EOL` erases
the line. Other special keys beep. Tab is kept as input rather than expanded to
spaces.

Input is capped at 255 wide characters. The narrow `wgetnstr()` path converts
wide input to multibyte text and limits the result to the effective `n` bytes,
plus a terminating null; multibyte characters may therefore be truncated.
Provide space for the effective byte limit and terminator. Line input
temporarily enables browser keyboard-default prevention while it reads.

## Wide characters

Wide-character APIs are always available; there is no narrow-only build ([header
definitions](../curses.h)). Narrow APIs remain available and convert multibyte
strings, but the browser renderer stores each cell in a 16-bit code-point array.
As with PDCurses, supplementary-plane characters and combining-character
sequences are not fully supported. The printable keyboard path accepts only
single UTF-16-code-unit keys, so supplementary-plane characters typed at the
keyboard are not delivered as printable input. Prefer wide-character APIs for
supported characters, and test the exact repertoire and font your application
needs.

## Selection, clipboard, and mouse

Text selection and copy/paste use browser selection and clipboard behavior, not
PDCurses' terminal-style mouse selection and middle-button paste. When mouse
reporting is active, hold Shift to select screen text with the browser.
Ctrl+Shift+C copies the selection and Ctrl+Shift+V pastes clipboard text into
the Curses input queue. A paste event queues its text as input, converting line
feeds to carriage returns.

`PDC_getclipboard()` and `PDC_setclipboard()` call the browser Clipboard API.
They can fail when the API is unavailable or browser permissions, secure
context, or user-activation rules deny access. Handle clipboard errors rather
than assuming clipboard access always succeeds. `mouseinterval()` stores and
returns a timeout value, but it does not control browser click timing intervals.
Pressing and releasing a mouse button within the same cell on the screen will
always register as a click. Double-click and triple-click timing intervals are
determined by the browser/OS.

Mouse and wheel input come from browser events and are translated into the
PDCurses mouse model; do not rely on terminal mouse protocols or on behavior
that depends on a particular native window system.

## Rendering and colors

The renderer ([C implementation](../emscripten/pdcdisp.c),
[JavaScript](../emscripten/pdcurses.js), [styles](../emscripten/pdcurses.css))
draws the Curses cell grid with browser DOM and CSS; it doesn't
emit terminal escape sequences. Font metrics, font fallback, viewport size,
and browser rendering determine the visible grid and glyph appearance.

The port exposes 768 color indices and 256 color pairs. It initializes the
first 256 colors (the basic and bright colors, xterm 6×6×6 cube, and grayscale
ramp); assign any higher color index with `init_color()` before using it.
`A_BOLD` and `A_BLINK` use bright colors by default. `PDC_set_bold()` and
`PDC_set_blink()` instead enable CSS bold and blinking. Italic, underline,
reverse, and supported color attributes are rendered; `A_LEFT` and `A_RIGHT`
are not.

## Files and platform extensions

Emscripten uses a virtual filesystem, not the user's native filesystem. Using
`traceon()` to dump debug information will write to this virtual filesystem. The
trace can be retrieved using the `tracedump()` function. `tracedump()` reads the
trace from the virtual filesystem and starts a browser download named `trace`.
`tracedump()` can be used while tracing is active, as well as after calling
`traceoff()`. Configure a persistent filesystem or explicit file import/export
if the application needs durable user files.

Some PDCurses platform extensions have no browser implementation:

- Like PDCurses, `PDC_set_title()` is declared but not implemented. Set page
  metadata such as `document.title` in the JavaScript host instead.
- As with the SDL1, SDL2, and X11 native builds of PDCurses,
  `PDC_get_cursor_mode()` returns `0`; it does not report a native hardware
  cursor shape.
- `PDC_save_screen_mode()`, `PDC_restore_screen_mode()`, and
  `PDC_reset_shell_mode()` aren't applicable to EPDCurses. 

Check an extension's implementation before relying on behavior specific to a
native PDCurses driver.
