#include <curses.h>
#include <wchar.h>
#include "pdc_test_helper.h"

int main(void)
{
    initscr();
    mvaddstr(0, 0, "fixture_unicode");
    mvaddwstr(1, 0, L"wide: 漢字");
    refresh();
    pdc_test_signal("fixture-status", "fixture_unicode:complete");
    endwin();
    return 0;
}
