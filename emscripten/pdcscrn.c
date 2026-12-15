#include "pdcemscripten.h"
#include <emscripten/threading.h>

static _Atomic uint32_t screenReady = 0;

PDC_EMSCRIPTEN_COLOR pdc_color[PDC_MAXCOL];

static void _initialize_colors(void)
{
    int i, r, g, b, rgb;

    for (i = 0; i < 8; i++)
    {
        pdc_color[i].r = (i & COLOR_RED) ? 0xc0 : 0;
        pdc_color[i].g = (i & COLOR_GREEN) ? 0xc0 : 0;
        pdc_color[i].b = (i & COLOR_BLUE) ? 0xc0 : 0;

        pdc_color[i + 8].r = (i & COLOR_RED) ? 0xff : 0x40;
        pdc_color[i + 8].g = (i & COLOR_GREEN) ? 0xff : 0x40;
        pdc_color[i + 8].b = (i & COLOR_BLUE) ? 0xff : 0x40;
    }

    /* 256-color xterm extended palette: 216 colors in a 6x6x6 color
       cube, plus 24 shades of gray */

    for (i = 16, r = 0; r < 6; r++)
        for (g = 0; g < 6; g++)
            for (b = 0; b < 6; b++, i++)
            {
                pdc_color[i].r = (r ? r * 40 + 55 : 0);
                pdc_color[i].g = (g ? g * 40 + 55 : 0);
                pdc_color[i].b = (b ? b * 40 + 55 : 0);
            }

    for (i = 232; i < 256; i++)
        pdc_color[i].r = pdc_color[i].g = pdc_color[i].b = (i - 232) * 10 + 8;

    for (i = 0; i < 256; i++)
    {
        rgb = (pdc_color[i].r << 16) | (pdc_color[i].g << 8) | pdc_color[i].b;
        pdc_js_init_color(i, rgb);
    }
}

bool PDC_can_change_color(void)
{
    PDC_LOG(("PDC_can_change_color() - called\n"));
    return TRUE;
}

int PDC_color_content(short color, short *red, short *green, short *blue)
{
    PDC_LOG(("PDC_color_content() - called\n"));

    *red = DIVROUND(pdc_color[color].r * 1000, 255);
    *green = DIVROUND(pdc_color[color].g * 1000, 255);
    *blue = DIVROUND(pdc_color[color].b * 1000, 255);

    return OK;
}

int PDC_init_color(short color, short red, short green, short blue)
{
    PDC_LOG(("PDC_init_color() - called\n"));

    pdc_color[color].r = DIVROUND(red * 255, 1000);
    pdc_color[color].g = DIVROUND(green * 255, 1000);
    pdc_color[color].b = DIVROUND(blue * 255, 1000);

    int rgb = (pdc_color[color].r << 16) | (pdc_color[color].g << 8) | pdc_color[color].b;
    pdc_js_init_color(color, rgb);

    return OK;
}

void PDC_reset_prog_mode(void)
{
    PDC_LOG(("PDC_reset_prog_mode() - called.\n"));

    pdc_js_reset_prog_mode();
}

void PDC_reset_shell_mode(void)
{
    PDC_LOG(("PDC_reset_shell_mode() - called.\n"));
}

int PDC_resize_screen(int nlines, int ncols)
{
    PDC_LOG(("PDC_resize_screen() - called. Lines: %d Cols: %d\n",
             nlines, ncols));

    return pdc_js_resize_screen();
}

void PDC_restore_screen_mode(int i)
{
    PDC_LOG(("PDC_restore_screen_mode() - called\n"));
}

void PDC_save_screen_mode(int i)
{
    PDC_LOG(("PDC_save_screen_mode() - called\n"));
}

void PDC_scr_close(void)
{
    PDC_LOG(("PDC_scr_close() - called\n"));

    pdc_js_scr_close();
}

void PDC_scr_free(void)
{
    PDC_LOG(("PDC_scr_free() - called\n"));

    pdc_js_scr_free();
}

int PDC_scr_open(void)
{
    PDC_LOG(("PDC_scr_open() - called\n"));

    SP->orig_attr = FALSE;
    SP->mouse_wait = PDC_CLICK_PERIOD;
    SP->audible = TRUE;
    SP->mono = FALSE;
    SP->termattrs = A_COLOR | A_ITALIC | A_UNDERLINE | A_REVERSE;

    pdc_js_scr_free();
    _initialize_colors();
    PDC_kbd_init();

    screenReady = 0;
    pdc_js_scr_open((uint32_t *)&screenReady);

    emscripten_atomic_wait_u32((void *)&screenReady, 0, ATOMICS_WAIT_DURATION_INFINITE);

    return screenReady == 1 ? OK : ERR;
}