#include <curses.h>
#include <stdio.h>
#include "pdc_test_helper.h"

int main(void)
{
    int ch;
    int test_mode;
    char detail[64];

    initscr();
    raw();
    keypad(stdscr, TRUE);
    nodelay(stdscr, TRUE);
    test_mode = pdc_test_mode_enabled();
    mvaddstr(0, 0, "fixture_keyboard");
    refresh();

    ch = ERR;
    if (test_mode)
    {
        int attempts;

        for (attempts = 0; attempts < 200 && ch == ERR; ++attempts)
        {
            ch = getch();
            if (ch == ERR)
                napms(10);
        }
    }
    else
        ch = getch();

    if (ch == ERR)
        snprintf(detail, sizeof(detail), "fixture_keyboard:getch=ERR");
    else
        snprintf(detail, sizeof(detail), "fixture_keyboard:getch=0x%02x", ch);

    pdc_test_signal("fixture-status", detail);
    pdc_test_signal("fixture-status", "fixture_keyboard:complete");
    endwin();
    return 0;
}
