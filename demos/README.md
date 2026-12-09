Emscripten PDCurses Demos
==============

This directory contains demonstration programs to show and test the capabilities
of Curses libraries. Some of them predate PDCurses, PCcurses or even
pcurses/ncurses. They demonstrate the browser build of Emscripten PDCurses;
individual programs may have implementation-specific behavior.


Building
--------

Use the `demos` or `debug-demos` CMake preset. See the [root
README](../README.md#build) for build and browser-serving instructions.


Distribution Status
-------------------

The following ncurses-derived files are under the ncurses license (MIT-like):

- `hanoi.c`
- `popup_msg.h`
- `rain.c`
- `test.priv.h`
- `test_mouse.c`
- `worm.c`

The remaining demo sources and headers are public domain:

- `firework.c`
- `ozdemo.c`
- `ptest.c`
- `stress_test.c`
- `test_cursor.c`
- `testcurs.c`
- `xmas.c`
