#include <curspriv.h>
#include <locale.h>
#include <string.h>

#include "pdc_test_helper.h"

static int run_case(int test_case)
{
    const wchar_t invalid_wide[] = {0xd800, 0};
    const char invalid_multibyte[] = {(char)0xff, '\0'};
    struct {
        wchar_t guard;
        wchar_t text[8];
    } wide = {L'X', {0}};
    struct {
        char guard;
        char text[8];
    } narrow = {'X', {0}};
    const char *label;

    switch (test_case)
    {
    case 0:
        return PDC_mbstowcs(wide.text, invalid_multibyte, 7) == (size_t)-1 &&
               wide.guard == L'X';
    case 1:
        return PDC_wcstombs(narrow.text, invalid_wide, 7) == (size_t)-1 &&
               narrow.guard == 'X';
    case 2:
        return slk_set(1, "keep", 0) == OK &&
               slk_set(1, NULL, 0) == OK &&
               (label = slk_label(1)) && !*label;
    case 3:
        return slk_label(0) == NULL && slk_label(9) == NULL;
    case 4:
        return slk_set(1, "keep", 0) == OK &&
               slk_set(1, invalid_multibyte, 0) == ERR &&
               (label = slk_label(1)) && !strcmp(label, "keep");
    case 5:
        return slk_set(1, "éééééééééééééééééééé", 0) == OK &&
               (label = slk_label(1)) &&
               !strcmp(label, "éééééééééééééééééééé");
    case 6:
        return slk_set(1, "keep", 0) == OK &&
               slk_wset(2, L"                                   ", 0) == OK &&
               slk_set(2, "                                   ", 0) == OK &&
               (label = slk_label(1)) && !strcmp(label, "keep") &&
               (label = slk_label(2)) && !*label;
    case 7:
        return slk_wset(1, invalid_wide, 0) == OK &&
               slk_label(1) == NULL;
    case 8:
        return waddch(stdscr, invalid_wide[0]) == OK &&
               wmove(stdscr, 0, 0) == OK &&
               winnstr(stdscr, narrow.text, 7) == ERR &&
               narrow.guard == 'X';
    case 9:
        return noecho() == OK &&
               unget_wch(L'\n') == OK &&
               unget_wch(invalid_wide[0]) == OK &&
               wgetnstr(stdscr, narrow.text, 7) == ERR &&
               narrow.guard == 'X';
    case 10:
        return PDC_mbstowcs(wide.text, "abc", 2) == 2 &&
               wide.text[0] == L'a' && wide.text[1] == L'b' &&
               wide.text[2] == L'\0' &&
               PDC_wcstombs(narrow.text, L"abc", 2) == 2 &&
               !strcmp(narrow.text, "ab");
    case 11:
        return slk_set(1, "keep", 0) == OK &&
               slk_set(0, "change", 0) == ERR &&
               slk_set(1, "change", 3) == ERR &&
               slk_wset(9, L"change", 0) == ERR &&
               (label = slk_label(1)) && !strcmp(label, "keep");
    case 12:
        return winnstr(stdscr, NULL, 7) == ERR &&
               wgetnstr(stdscr, NULL, 7) == ERR;
    default:
        return 0;
    }
}

int main(void)
{
    int test_case = MAIN_THREAD_EM_ASM_INT({
        return window.__PDCursesSlkCase;
    });
    int passed;

    setlocale(LC_ALL, "");
    if (slk_init(1) == ERR || !initscr())
        return 1;

    passed = run_case(test_case);
    pdc_test_signal("fixture-status", passed ? "fixture_slk:complete" :
                                             "fixture_slk:failure");
    endwin();
    return passed ? 0 : 1;
}
