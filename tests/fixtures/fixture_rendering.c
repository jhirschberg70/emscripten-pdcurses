#include <curses.h>
#include "pdc_test_helper.h"

int main(void)
{
    initscr();
    start_color();
    use_default_colors();
    init_pair(1, COLOR_GREEN, COLOR_BLACK);
    init_pair(2, COLOR_YELLOW, COLOR_BLUE);

    attron(COLOR_PAIR(1) | A_BOLD);
    mvaddstr(0, 0, "fixture_rendering");
    attroff(COLOR_PAIR(1) | A_BOLD);

    attron(COLOR_PAIR(2) | A_UNDERLINE);
    mvaddstr(1, 0, "attributes");
    attroff(COLOR_PAIR(2) | A_UNDERLINE);

    refresh();
    pdc_test_signal("fixture-status", "fixture_rendering:complete");
    if (pdc_test_mode_enabled())
        napms(1500);
    endwin();
    return 0;
}
