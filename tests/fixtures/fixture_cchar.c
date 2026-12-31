#include <curses.h>

#include "pdc_test_helper.h"

static int check_populated_count(void)
{
    cchar_t value;
    const wchar_t text[] = {L'A', L'\0'};
    attr_t attrs = WA_UNDERLINE;
    short color = 7;

    return setcchar(&value, text, 0, 0, NULL) == OK &&
           getcchar(&value, NULL, &attrs, &color, NULL) == 2 &&
           attrs == WA_UNDERLINE && color == 7;
}

static int check_empty_count(void)
{
    cchar_t value;
    const wchar_t text[] = {L'\0'};
    attr_t attrs = WA_UNDERLINE;
    short color = 7;

    return setcchar(&value, text, WA_BOLD, 3, NULL) == OK &&
           getcchar(&value, NULL, &attrs, &color, NULL) == 1 &&
           attrs == WA_UNDERLINE && color == 7;
}

static int check_populated_extraction(void)
{
    cchar_t value;
    const wchar_t text[] = {L'A', L'\0'};
    wchar_t output[] = {L'X', L'Y', L'Z'};
    attr_t attrs = 0;
    short color = 0;

    return setcchar(&value, text, WA_BOLD, 3, NULL) == OK &&
           getcchar(&value, output, &attrs, &color, NULL) == OK &&
           output[0] == L'A' && output[1] == L'\0' && output[2] == L'Z' &&
           attrs == WA_BOLD && color == 3;
}

static int check_empty_extraction(void)
{
    cchar_t value;
    const wchar_t text[] = {L'\0'};
    wchar_t output[] = {L'X', L'Y'};
    attr_t attrs = 0;
    short color = 0;

    return setcchar(&value, text, WA_BOLD, 3, NULL) == OK &&
           getcchar(&value, output, &attrs, &color, NULL) == OK &&
           output[0] == L'\0' && attrs == WA_BOLD && color == 3;
}

int main(void)
{
    int test_case = MAIN_THREAD_EM_ASM_INT({
        return window.__PDCursesCcharCase;
    });
    int passed = 0;

    if (!initscr())
        return 1;

    if (start_color() == OK && init_pair(3, COLOR_RED, COLOR_BLUE) == OK)
    {
        switch (test_case)
        {
        case 0:
            passed = check_populated_count();
            break;
        case 1:
            passed = check_empty_count();
            break;
        case 2:
            passed = check_populated_extraction();
            break;
        case 3:
            passed = check_empty_extraction();
            break;
        }
    }
    pdc_test_signal("fixture-status", passed ? "fixture_cchar:complete" :
                                             "fixture_cchar:failure");
    endwin();
    return passed ? 0 : 1;
}
