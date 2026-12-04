#include <curses.h>
#include "pdc_test_helper.h"

static void wait_for_stage(int stage)
{
    while (!MAIN_THREAD_EM_ASM_INT(return (window.__endwinStage || 0) >= $0, stage))
        napms(10);
}

int main(void)
{
    SCREEN *screen;
    int key;

    initscr();
    screen = SP;
    raw();
    keypad(stdscr, TRUE);
    nodelay(stdscr, TRUE);
    mousemask(ALL_MOUSE_EVENTS, NULL);
    addstr("endwin lifecycle");
    refresh();

    endwin();
    pdc_test_signal("fixture-status", "fixture_endwin:suspended");
    wait_for_stage(1);
    key = getch();
    pdc_test_signal("fixture-status", key == KEY_RESIZE && !isendwin() && is_termresized() ?
                    "fixture_endwin:resumed-with-resize" : "fixture_endwin:resume-failed");
    wait_for_stage(2);

    endwin();
    pdc_test_signal("fixture-status", "fixture_endwin:suspended-again");
    wait_for_stage(3);
    refresh();
    pdc_test_signal("fixture-status", isendwin() ?
                    "fixture_endwin:refresh-failed" : "fixture_endwin:refreshed");
    wait_for_stage(4);
    endwin();
    delscreen(screen);
    pdc_test_signal("fixture-status", "fixture_endwin:complete");
    return 0;
}
