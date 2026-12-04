#include <curses.h>
#include "pdc_test_helper.h"

int main(void)
{
    initscr();
    mousemask(ALL_MOUSE_EVENTS | REPORT_MOUSE_POSITION, NULL);
    mouseinterval(0);
    mvaddstr(0, 0, "fixture_mouse");
    refresh();
    pdc_test_signal("fixture-status", "fixture_mouse:complete");
    endwin();
    return 0;
}
