/* PDCurses */

#include <curspriv.h>

/*man-start**************************************************************

getstr
------

### Synopsis

    int getstr(char *str);
    int wgetstr(WINDOW *win, char *str);
    int mvgetstr(int y, int x, char *str);
    int mvwgetstr(WINDOW *win, int y, int x, char *str);
    int getnstr(char *str, int n);
    int wgetnstr(WINDOW *win, char *str, int n);
    int mvgetnstr(int y, int x, char *str, int n);
    int mvwgetnstr(WINDOW *win, int y, int x, char *str, int n);

    int get_wstr(wint_t *wstr);
    int wget_wstr(WINDOW *win, wint_t *wstr);
    int mvget_wstr(int y, int x, wint_t *wstr);
    int mvwget_wstr(WINDOW *win, int, int, wint_t *wstr);
    int getn_wstr(wint_t *wstr, int n);
    int wgetn_wstr(WINDOW *win, wint_t *wstr, int n);
    int mvgetn_wstr(int y, int x, wint_t *wstr, int n);
    int mvwgetn_wstr(WINDOW *win, int y, int x, wint_t *wstr, int n);

### Description

   These routines call wgetch() repeatedly to build a string,
   interpreting erase and kill characters along the way, until a newline
   or carriage return is received. When PDCurses is built with wide-
   character support enabled, the narrow-character functions convert the
   wgetch()'d values into a multibyte string in the current locale
   before returning it. The resulting string is placed in the area
   pointed to by *str. The routines with n as the last argument read at
   most n characters.

   Note that there's no way to know how long the buffer passed to
   wgetstr() is, so use wgetnstr() to avoid buffer overflows.

### Return Value

   These functions return ERR on failure or any other value on success.

### Portability

   Function              | X/Open | ncurses | NetBSD
   :---------------------|:------:|:-------:|:------:
   getstr                |    Y   |    Y    |   Y
   wgetstr               |    Y   |    Y    |   Y
   mvgetstr              |    Y   |    Y    |   Y
   mvwgetstr             |    Y   |    Y    |   Y
   getnstr               |    Y   |    Y    |   Y
   wgetnstr              |    Y   |    Y    |   Y
   mvgetnstr             |    Y   |    Y    |   Y
   mvwgetnstr            |    Y   |    Y    |   Y
   get_wstr              |    Y   |    Y    |   Y
   wget_wstr             |    Y   |    Y    |   Y
   mvget_wstr            |    Y   |    Y    |   Y
   mvwget_wstr           |    Y   |    Y    |   Y
   getn_wstr             |    Y   |    Y    |   Y
   wgetn_wstr            |    Y   |    Y    |   Y
   mvgetn_wstr           |    Y   |    Y    |   Y
   mvwgetn_wstr          |    Y   |    Y    |   Y

**man-end****************************************************************/

#define MAXLINE 255

int wgetnstr(WINDOW *win, char *str, int n)
{
    wchar_t wstr[MAXLINE + 1];
    wint_t wintstr[MAXLINE + 1];
    int i;

    if (!str)
        return ERR;

    if (n < 0 || n > MAXLINE)
        n = MAXLINE;

    if (wgetn_wstr(win, wintstr, n) == ERR)
        return ERR;
    for (i = 0; i < n && wintstr[i] != L'\0'; ++i)
    {
        wstr[i] = (wchar_t)wintstr[i];
    }
    wstr[i] = L'\0';

    if (PDC_wcstombs(str, wstr, n) == (size_t)-1)
        return ERR;

    return OK;
}

int getstr(char *str)
{
    PDC_LOG(("getstr() - called\n"));

    return wgetnstr(stdscr, str, MAXLINE);
}

int wgetstr(WINDOW *win, char *str)
{
    PDC_LOG(("wgetstr() - called\n"));

    return wgetnstr(win, str, MAXLINE);
}

int mvgetstr(int y, int x, char *str)
{
    PDC_LOG(("mvgetstr() - called\n"));

    if (move(y, x) == ERR)
        return ERR;

    return wgetnstr(stdscr, str, MAXLINE);
}

int mvwgetstr(WINDOW *win, int y, int x, char *str)
{
    PDC_LOG(("mvwgetstr() - called\n"));

    if (wmove(win, y, x) == ERR)
        return ERR;

    return wgetnstr(win, str, MAXLINE);
}

int getnstr(char *str, int n)
{
    PDC_LOG(("getnstr() - called\n"));

    return wgetnstr(stdscr, str, n);
}

int mvgetnstr(int y, int x, char *str, int n)
{
    PDC_LOG(("mvgetnstr() - called\n"));

    if (move(y, x) == ERR)
        return ERR;

    return wgetnstr(stdscr, str, n);
}

int mvwgetnstr(WINDOW *win, int y, int x, char *str, int n)
{
    PDC_LOG(("mvwgetnstr() - called\n"));

    if (wmove(win, y, x) == ERR)
        return ERR;

    return wgetnstr(win, str, n);
}

static wint_t *
_pdc_wipeout_w(WINDOW *win, int y, int x, const wint_t *first, wint_t *last, bool echoed)
{
    if (last > first)
    {
        *--last = L'\0';
        if (echoed)
        {
            int y1 = win->_cury;
            int x1 = win->_curx;
            int cury, curx;
            int n;

            wmove(win, y, x);
            for (n = 0; first[n] != L'\0'; ++n)
            {
                waddch(win, (chtype)first[n]);
            }
            getyx(win, cury, curx);
            while (win->_cury < y1 || (win->_cury == y1 && win->_curx < x1))
            {
                waddch(win, ' ');
            }

            wmove(win, cury, curx);
        }
    }
    return last;
}

int wgetn_wstr(WINDOW *win, wint_t *wstr, int n)
{
    wint_t *oldstr = wstr;
    wint_t *p = wstr;
    wint_t ch;
    int y, x, code;
    bool stop, oldecho, oldcbreak, oldkeyboard_binary;
    int olddelayms;
    int res = OK;

    PDC_LOG(("wgetn_wstr() - called\n"));

    if (!win || !wstr)
        return ERR;

    if (n < 0 || n > MAXLINE)
        n = MAXLINE;

    oldcbreak = SP->cbreak; /* remember states */
    oldecho = SP->echo;
    olddelayms = win->_delayms;
    oldkeyboard_binary = PDC_get_keyboard_binary();

    SP->echo = FALSE;              /* we do echo ourselves */
    cbreak();                      /* ensure each key is returned immediately */
    win->_delayms = -1;            /* block until input */
    PDC_set_keyboard_binary(TRUE); /* disable browser keyboard shortcuts */

    getyx(win, y, x);

    wrefresh(win);

    stop = FALSE;

    while (!stop)
    {
        code = wget_wch(win, &ch);

        if (code == ERR)
        {
            if (p == oldstr)
            {
                *p++ = WEOF;
                *p = L'\0';
            }
            res = ERR;
            break;
        }

        if (code == KEY_CODE_YES)
        {
            if (ch == KEY_ENTER || ch == KEY_DOWN)
            {
                stop = TRUE;
                break;
            }
            else if (ch == KEY_BACKSPACE || ch == KEY_LEFT)
            {
                if (p > oldstr)
                    p = _pdc_wipeout_w(win, y, x, oldstr, p, oldecho);
            }
            else if (ch == KEY_EOL)
            {
                while (p > oldstr)
                    p = _pdc_wipeout_w(win, y, x, oldstr, p, oldecho);
            }
            else
            {
                beep();
            }
        }
        else
        {
            switch (ch)
            {
            case L'\n':
            case L'\r':
                stop = TRUE;
                break;

            case _ECHAR: /* CTRL-H */
            case 0x7f:   /* DEL */
                if (p > oldstr)
                    p = _pdc_wipeout_w(win, y, x, oldstr, p, oldecho);
                break;

            case _DLCHAR: /* CTRL-U -- Delete line */
                while (p > oldstr)
                    p = _pdc_wipeout_w(win, y, x, oldstr, p, oldecho);
                break;

            case _DWCHAR: /* CTRL-W -- Delete word */
                while (p > oldstr && *(p - 1) == L' ')
                    p = _pdc_wipeout_w(win, y, x, oldstr, p, oldecho);
                while (p > oldstr && *(p - 1) != L' ')
                    p = _pdc_wipeout_w(win, y, x, oldstr, p, oldecho);
                break;

            default:
                if (p - oldstr < n)
                {
                    *p++ = ch;
                    *p = L'\0';

                    if (oldecho)
                    {
                        int oldy = win->_cury;
                        int oldx = win->_curx;

                        if (waddch(win, (chtype)ch) == ERR)
                        {
                            p = _pdc_wipeout_w(win, y, x, oldstr, p, oldecho);
                            beep();
                            continue;
                        }

                        if (win->_scroll && oldy == win->_bmarg &&
                            win->_cury == win->_bmarg && win->_curx < oldx)
                        {
                            if (--y < 0)
                                y = 0;
                        }
                    }
                }
                else
                {
                    beep();
                }
                break;
            }
        }

        wrefresh(win);
    }

    *p = L'\0';

    if (res == OK)
    {
        if (oldecho)
        {
            waddch(win, '\n');
        }
        else
        {
            win->_curx = 0;
            if (win->_cury < win->_bmarg)
                win->_cury++;
            else if (win->_scroll)
                wscrl(win, 1);
        }
    }

    wrefresh(win);

    SP->echo = oldecho; /* restore old settings */
    SP->cbreak = oldcbreak;
    win->_delayms = olddelayms;
    PDC_set_keyboard_binary(oldkeyboard_binary);

    return res;
}

int get_wstr(wint_t *wstr)
{
    PDC_LOG(("get_wstr() - called\n"));

    return wgetn_wstr(stdscr, wstr, MAXLINE);
}

int wget_wstr(WINDOW *win, wint_t *wstr)
{
    PDC_LOG(("wget_wstr() - called\n"));

    return wgetn_wstr(win, wstr, MAXLINE);
}

int mvget_wstr(int y, int x, wint_t *wstr)
{
    PDC_LOG(("mvget_wstr() - called\n"));

    if (move(y, x) == ERR)
        return ERR;

    return wgetn_wstr(stdscr, wstr, MAXLINE);
}

int mvwget_wstr(WINDOW *win, int y, int x, wint_t *wstr)
{
    PDC_LOG(("mvwget_wstr() - called\n"));

    if (wmove(win, y, x) == ERR)
        return ERR;

    return wgetn_wstr(win, wstr, MAXLINE);
}

int getn_wstr(wint_t *wstr, int n)
{
    PDC_LOG(("getn_wstr() - called\n"));

    return wgetn_wstr(stdscr, wstr, n);
}

int mvgetn_wstr(int y, int x, wint_t *wstr, int n)
{
    PDC_LOG(("mvgetn_wstr() - called\n"));

    if (move(y, x) == ERR)
        return ERR;

    return wgetn_wstr(stdscr, wstr, n);
}

int mvwgetn_wstr(WINDOW *win, int y, int x, wint_t *wstr, int n)
{
    PDC_LOG(("mvwgetn_wstr() - called\n"));

    if (wmove(win, y, x) == ERR)
        return ERR;

    return wgetn_wstr(win, wstr, n);
}
