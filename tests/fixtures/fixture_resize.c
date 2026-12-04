#include <curses.h>
#include "pdc_test_helper.h"

static void wait_for_stage(int stage)
{
    while (!MAIN_THREAD_EM_ASM_INT(return (window.__resizeStage || 0) >= $0, stage))
        napms(10);
}

int main(void)
{
    SCREEN *screen;

    initscr();
    screen = SP;
    raw();
    keypad(stdscr, TRUE);
    nodelay(stdscr, TRUE);
    refresh();

    if (is_termresized())
        return 1;
    pdc_test_signal("fixture-status", "fixture_resize:ready");
    wait_for_stage(1);

    if (getch() != KEY_RESIZE || !is_termresized())
        return 1;
    pdc_test_signal("fixture-status", "fixture_resize:first");
    wait_for_stage(2);

    if (getch() != KEY_RESIZE || !is_termresized() || getch() != 'a')
        return 1;
    pdc_test_signal("fixture-status", "fixture_resize:repeated");
    wait_for_stage(3);

    if (resize_term(0, 0) == ERR || is_termresized())
        return 1;
    pdc_test_signal("fixture-status", "fixture_resize:cleared");
    wait_for_stage(4);

    if (getch() != KEY_RESIZE || is_termresized())
        return 1;
    if (getch() != KEY_RESIZE || !is_termresized())
        return 1;
    if (resize_term(0, 0) == ERR || is_termresized())
        return 1;
    pdc_test_signal("fixture-status", "fixture_resize:again");
    wait_for_stage(5);

    keypad(stdscr, FALSE);
    if (getch() != 'b' || !is_termresized())
        return 1;
    endwin();
    delscreen(screen);
    pdc_test_signal("fixture-status", "fixture_resize:complete");
    return 0;
}
