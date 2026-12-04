#include <curses.h>
#include <locale.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include <wchar.h>

#include "pdc_test_helper.h"

#define MAX_RESULT_BUF 2048

static int get_config_int(const char *key, int default_val)
{
    return MAIN_THREAD_EM_ASM_INT({
        const k = UTF8ToString($0);
        const cfg = window.__PDCursesGetstrConfig;
        if (cfg && cfg[k] !== undefined && cfg[k] !== null) {
            return Number(cfg[k]);
        }
        return $1;
    }, key, default_val);
}

static void get_config_str(const char *key, char *buf, int maxlen, const char *default_val)
{
    MAIN_THREAD_EM_ASM({
        const k = UTF8ToString($0);
        const cfg = window.__PDCursesGetstrConfig;
        const val = (cfg && cfg[k] !== undefined && cfg[k] !== null) ? String(cfg[k]) : UTF8ToString($3);
        stringToUTF8(val, $1, $2);
    }, key, buf, maxlen, default_val);
}

static void escape_json_str(const char *in, char *out, size_t out_size)
{
    size_t j = 0;
    if (!in)
    {
        if (out_size > 0)
            out[0] = '\0';
        return;
    }

    for (size_t i = 0; in[i] && j + 6 < out_size; ++i)
    {
        unsigned char c = (unsigned char)in[i];
        if (c == '"' || c == '\\')
        {
            out[j++] = '\\';
            out[j++] = (char)c;
        }
        else if (c == '\t')
        {
            out[j++] = '\\';
            out[j++] = 't';
        }
        else if (c == '\n')
        {
            out[j++] = '\\';
            out[j++] = 'n';
        }
        else if (c == '\r')
        {
            out[j++] = '\\';
            out[j++] = 'r';
        }
        else if (c < 32)
        {
            j += snprintf(&out[j], out_size - j, "\\u%04x", c);
        }
        else
        {
            out[j++] = (char)c;
        }
    }
    out[j] = '\0';
}

int main(void)
{
    char fn[64];
    int n, echo_flag, scroll_flag;
    int start_y, start_x;
    int win_lines, win_cols, win_begy, win_begx;
    int check_y, check_x, check_y2, check_x2;
    WINDOW *win = NULL;
    int rc = ERR;
    int end_y = 0, end_x = 0;
    int cell1 = -1, cell2 = -1;
    char char_buf[512];
    char escaped_str[1024];
    char result_json[MAX_RESULT_BUF];
    size_t out_len = 0;
    int is_wide_build = 0;

    wint_t wbuf[512];
    char codes_buf[512];
    is_wide_build = 1;
    memset(wbuf, 0, sizeof(wbuf));
    codes_buf[0] = '\0';

    setlocale(LC_ALL, "");
    memset(char_buf, 0, sizeof(char_buf));
    escaped_str[0] = '\0';

    get_config_str("fn", fn, sizeof(fn), "wgetnstr");
    n = get_config_int("n", 255);
    echo_flag = get_config_int("echo", 1);
    scroll_flag = get_config_int("scroll", 0);
    start_y = get_config_int("start_y", 0);
    start_x = get_config_int("start_x", 0);
    win_lines = get_config_int("win_lines", 0);
    win_cols = get_config_int("win_cols", 0);
    win_begy = get_config_int("win_begy", 0);
    win_begx = get_config_int("win_begx", 0);
    check_y = get_config_int("check_y", -1);
    check_x = get_config_int("check_x", -1);
    check_y2 = get_config_int("check_y2", -1);
    check_x2 = get_config_int("check_x2", -1);

    initscr();

    if (echo_flag)
        echo();
    else
        noecho();

    cbreak();
    keypad(stdscr, TRUE);

    if (win_lines > 0 && win_cols > 0)
    {
        win = newwin(win_lines, win_cols, win_begy, win_begx);
        keypad(win, TRUE);
    }
    else
    {
        win = stdscr;
    }

    if (scroll_flag)
        scrollok(win, TRUE);
    else
        scrollok(win, FALSE);

    wmove(win, start_y, start_x);
    wrefresh(win);

    if (strcmp(fn, "wgetn_wstr") == 0)
    {
        rc = wgetn_wstr(win, wbuf, n);
    }
    else if (strcmp(fn, "wget_wstr") == 0)
    {
        rc = wget_wstr(win, wbuf);
    }
    else if (strcmp(fn, "getn_wstr") == 0)
    {
        rc = getn_wstr(wbuf, n);
    }
    else if (strcmp(fn, "get_wstr") == 0)
    {
        rc = get_wstr(wbuf);
    }
    else if (strcmp(fn, "mvwgetn_wstr") == 0)
    {
        rc = mvwgetn_wstr(win, start_y, start_x, wbuf, n);
    }
    else if (strcmp(fn, "mvgetn_wstr") == 0)
    {
        rc = mvgetn_wstr(start_y, start_x, wbuf, n);
    }
    else
    if (strcmp(fn, "wgetnstr") == 0)
    {
        rc = wgetnstr(win, char_buf, n);
    }
    else if (strcmp(fn, "wgetstr") == 0)
    {
        rc = wgetstr(win, char_buf);
    }
    else if (strcmp(fn, "getnstr") == 0)
    {
        rc = getnstr(char_buf, n);
    }
    else if (strcmp(fn, "getstr") == 0)
    {
        rc = getstr(char_buf);
    }
    else if (strcmp(fn, "mvwgetnstr") == 0)
    {
        rc = mvwgetnstr(win, start_y, start_x, char_buf, n);
    }
    else if (strcmp(fn, "mvgetnstr") == 0)
    {
        rc = mvgetnstr(start_y, start_x, char_buf, n);
    }
    else
    {
        /* Default fallback */
        rc = wgetnstr(win, char_buf, n);
    }

    getyx(win, end_y, end_x);

    if (check_y >= 0 && check_x >= 0)
        cell1 = (int)(mvwinch(win, check_y, check_x) & A_CHARTEXT);

    if (check_y2 >= 0 && check_x2 >= 0)
        cell2 = (int)(mvwinch(win, check_y2, check_x2) & A_CHARTEXT);

    if (strncmp(fn, "wgetn_wstr", 10) == 0 || strncmp(fn, "wget_wstr", 9) == 0 ||
        strncmp(fn, "getn_wstr", 9) == 0 || strncmp(fn, "get_wstr", 8) == 0 ||
        strncmp(fn, "mvwgetn_wstr", 12) == 0 || strncmp(fn, "mvgetn_wstr", 11) == 0)
    {
        wchar_t tmp_ws[512];
        size_t wi = 0;
        size_t cpos = 0;

        while (wbuf[wi] != L'\0' && wi < 511)
        {
            tmp_ws[wi] = (wchar_t)wbuf[wi];
            wi++;
        }
        tmp_ws[wi] = L'\0';
        out_len = wi;

        wcstombs(char_buf, tmp_ws, sizeof(char_buf) - 1);
        char_buf[sizeof(char_buf) - 1] = '\0';

        cpos += snprintf(&codes_buf[cpos], sizeof(codes_buf) - cpos, "[");
        for (size_t i = 0; i < out_len && cpos + 16 < sizeof(codes_buf); ++i)
        {
            cpos += snprintf(&codes_buf[cpos], sizeof(codes_buf) - cpos,
                             "%s%u", (i > 0 ? "," : ""), (unsigned int)wbuf[i]);
        }
        snprintf(&codes_buf[cpos], sizeof(codes_buf) - cpos, "]");
    }
    else
    {
        out_len = strlen(char_buf);
        snprintf(codes_buf, sizeof(codes_buf), "[]");
    }

    escape_json_str(char_buf, escaped_str, sizeof(escaped_str));

    snprintf(result_json, sizeof(result_json),
             "{\"ret\":%d,\"cury\":%d,\"curx\":%d,\"len\":%zu,\"is_wide\":%d,"
             "\"cell1\":%d,\"cell2\":%d,\"str\":\"%s\",\"codes\":%s}",
             rc, end_y, end_x, out_len, is_wide_build,
             cell1, cell2, escaped_str, codes_buf);

    pdc_test_signal("fixture-result", result_json);
    pdc_test_signal("fixture-status", "fixture_getstr:complete");

    if (win && win != stdscr)
        delwin(win);

    endwin();
    return 0;
}
