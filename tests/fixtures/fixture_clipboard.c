#include <curses.h>
#include <stdio.h>
#include <string.h>
#include "pdc_test_helper.h"

int main(void)
{
    char sentinel[] = "unchanged";
    char *contents = NULL;
    long length = 0;
    int rc = 0;
    char result[256];
    int scenario = MAIN_THREAD_EM_ASM_INT({
        return window.__PDCClipboardScenario ?? 0;
    });

    initscr();
    mvaddstr(0, 0, "fixture_clipboard");
    if (scenario == 1)
    {
        const char text[] = {'a', 'b', 'c', 'd'};
        rc = PDC_setclipboard(text, 2);
    }
    else if (scenario == 2)
        rc = PDC_setclipboard("test", 4);
    else if (scenario == 3 || scenario == 9)
    {
        contents = sentinel;
        length = 99;
        rc = PDC_getclipboard(&contents, &length);
    }
    else if (scenario == 4)
        rc = PDC_clearclipboard();
    else if (scenario == 5)
        rc = PDC_setclipboard("test", -1);
    else if (scenario == 6)
        rc = PDC_setclipboard("漢x", 3);
    else if (scenario == 7)
        rc = PDC_setclipboard("漢", 2);
    else if (scenario == 8)
        rc = PDC_setclipboard("", 0);
    else if (scenario == 11)
    {
        rc = PDC_getclipboard(&contents, &length);
        if (rc == PDC_CLIP_SUCCESS &&
            (length != 3 || memcmp(contents, "a\0b", 3) || contents[3] != '\0'))
            rc = PDC_CLIP_ACCESS_ERROR;
    }
    else if (scenario == 12)
        rc = PDC_setclipboard("a\0b", 3);
    else if (scenario == 13)
        rc = PDC_getclipboard(NULL, &length) == PDC_CLIP_ACCESS_ERROR &&
             PDC_getclipboard(&contents, NULL) == PDC_CLIP_ACCESS_ERROR &&
             PDC_setclipboard(NULL, 0) == PDC_CLIP_ACCESS_ERROR ?
             PDC_CLIP_SUCCESS : PDC_CLIP_ACCESS_ERROR;
    else if (!pdc_test_mode_enabled())
    {
        PDC_setclipboard("fixture-clipboard", 17);
        PDC_clearclipboard();
    }

    if (scenario)
    {
        snprintf(result, sizeof(result), "{\"rc\":%d,\"length\":%ld,\"text\":\"%s\"}",
                 rc, length, contents ? contents : "");
        pdc_test_signal("clipboard-result", result);
        if (contents && contents != sentinel)
            PDC_freeclipboard(contents);
    }
    refresh();
    pdc_test_signal("fixture-status", "fixture_clipboard:complete");
    endwin();
    return 0;
}
