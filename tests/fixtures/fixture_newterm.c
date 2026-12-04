#include <curses.h>
#include "pdc_test_helper.h"

static void wait_for_stage(int stage)
{
    while (!MAIN_THREAD_EM_ASM_INT(return (window.__newtermStage || 0) >= $0, stage))
        emscripten_thread_sleep(10);
}

int main(void)
{
    SCREEN *screen;
    int key;

    screen = newterm(NULL, stdout, stdin);
    if (!screen || mvaddstr(0, 0, "first screen") == ERR || refresh() == ERR)
        return 1;
    pdc_test_signal("fixture-status", "fixture_newterm:first");
    wait_for_stage(1);

    if (endwin() == ERR)
        return 1;
    delscreen(screen);
    if (SP || stdscr || curscr)
        return 1;
    pdc_test_signal("fixture-status", "fixture_newterm:deleted");
    wait_for_stage(2);

    screen = newterm(NULL, stdout, stdin);
    if (!screen || !stdscr || !curscr || raw() == ERR ||
        nodelay(stdscr, TRUE) == ERR ||
        mvaddstr(0, 0, "second screen") == ERR || refresh() == ERR)
        return 1;
    pdc_test_signal("fixture-status", "fixture_newterm:second");

    do
    {
        key = getch();
        if (key == ERR)
            napms(10);
    } while (key == ERR);

    if (key != 'z')
        return 1;
    pdc_test_signal("fixture-status", "fixture_newterm:input");
    wait_for_stage(3);
    if (endwin() == ERR)
        return 1;
    delscreen(screen);
    pdc_test_signal("fixture-status", "fixture_newterm:complete");
    return 0;
}
