EPDCurses Core
======================

This directory contains the Curses core inherited from PDCurses and
adapted for EPDCurses.


Building
--------

See the [root README](../README.md#build) for CMake build instructions.

Formatting
----------

From the repository root, run `clang-format-21 -i pdcurses/*.c` to format
the core C files. CI checks the files with clang-format 21.

In VS Code, install the Microsoft C/C++ extension to use Format Document
and Format Selection with this directory's `.clang-format`. To match CI
exactly, set `C_Cpp.clang_format_path` in your user settings to your
clang-format 21 executable.


Acknowledgements
----------------

The panel library was originally provided by
Warren Tucker <wht@n4hgf.mt-park.ga.us>
