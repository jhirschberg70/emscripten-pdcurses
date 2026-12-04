#include <curses.h>
#include "pdc_test_helper.h"

int main(void)
{
    int rows;
    int cols;

    initscr();
    getmaxyx(stdscr, rows, cols);
    mvprintw(0, 0, "fixture_resize_cursor %dx%d", rows, cols);
    move(rows > 2 ? 2 : 0, cols > 4 ? 4 : 0);
    curs_set(1);
    refresh();
    pdc_test_signal("fixture-status", "fixture_resize_cursor:complete");
    endwin();
    return 0;
}
