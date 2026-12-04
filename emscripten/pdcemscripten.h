#ifndef PDCEMSCRIPTEN_H
#define PDCEMSCRIPTEN_H

#include <curspriv.h>
#include <emscripten.h>
#include <stdint.h>

#define KEY_CODE_FLAG 0x80000000

typedef struct
{
  short r;
  short g;
  short b;
} PDC_EMSCRIPTEN_COLOR;

typedef struct
{
  uint32_t code_point;
  uint32_t color;
  uint32_t background;
  uint32_t attrs;
} PDC_EMSCRIPTEN_CELL;

extern PDC_EMSCRIPTEN_COLOR pdc_color[PDC_MAXCOL];

void PDC_kbd_init(void);

void pdc_js_init_color(int color, int rgb);
void pdc_js_reset_prog_mode(void);
int pdc_js_resize_screen(void);
void pdc_js_scr_close(void);
void pdc_js_scr_free(void);
void pdc_js_scr_open(uint32_t *flag);
void pdc_js_doupdate(int line_color);
void pdc_js_gotoyx(int row, int col);
void pdc_js_transform_line(const PDC_EMSCRIPTEN_CELL *buffer, int row, int col, int len);
void pdc_js_key_notify(uint32_t *flag);
void pdc_js_flushinp(void);
int pdc_js_get_key(void);
void pdc_js_mouse_event(void *status);
int pdc_js_get_modifiers(void);
void pdc_js_mouse_set(int enabled);
int pdc_js_get_keyboard_binary(void);
void pdc_js_set_keyboard_binary(int enabled);
int pdc_js_get_columns(void);
int pdc_js_get_rows(void);
void pdc_js_curs_set(int visibility);
void pdc_js_set_tabsize(int tabsize);
void pdc_js_beep(void);
int pdc_js_tracedump(const char *path);
void pdc_js_getclipboard(uint32_t *status, char **contents, long *length);
void pdc_js_setclipboard(const char *contents, long length, uint32_t *status);

#endif
