#include <curses.h>
#include <wchar.h>
#include "pdc_test_helper.h"

int main(void)
{
    initscr();
    noecho();
    start_color();
    PDC_set_blink(TRUE);
    init_pair(1, COLOR_YELLOW, COLOR_BLUE);

    attrset(COLOR_PAIR(1) | A_UNDERLINE);
    mvaddstr(0, 0, "a ");
    mvaddch(1, 0, 'r' | A_REVERSE);
    mvaddch(2, 0, 'i' | A_ITALIC);
    mvaddwstr(3, 0, L"漢");
    mvaddch(4, 0, 'b' | A_BLINK);
    move(2, 0);
    refresh();
    pdc_test_signal("fixture-status", "fixture_line_color:default");
    getch();

    if (PDC_set_line_color(COLOR_RED) == ERR ||
        PDC_set_line_color(-2) != ERR ||
        PDC_set_line_color(COLORS) != ERR)
    {
        pdc_test_signal("fixture-status", "fixture_line_color:error");
        endwin();
        return 1;
    }
    mvaddch(5, 0, 'n');
    move(2, 0);
    refresh();
    pdc_test_signal("fixture-status", "fixture_line_color:red");
    getch();

    init_color(COLOR_RED, 0, 1000, 1000);
    refresh();
    pdc_test_signal("fixture-status", "fixture_line_color:redefined");
    getch();

    PDC_set_line_color(COLOR_BLACK);
    refresh();
    pdc_test_signal("fixture-status", "fixture_line_color:black");
    getch();

    PDC_set_line_color(-1);
    refresh();
    pdc_test_signal("fixture-status", "fixture_line_color:reset");
    getch();
    pdc_test_signal("fixture-status", "fixture_line_color:complete");
    endwin();
    return 0;
}
