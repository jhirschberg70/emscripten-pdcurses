#include "pdcemscripten.h"
#include <emscripten/threading.h>

static _Atomic uint32_t keyReady = 0;

void PDC_kbd_init(void)
{
    pdc_js_key_notify((uint32_t *)&keyReady);
}

bool PDC_check_key(int timeout)
{
    PDC_LOG(("PDC_check_key() - called\n"));

    if (keyReady)
        return TRUE;

    if (timeout == 0)
        return FALSE;

    emscripten_atomic_wait_u32((void *)&keyReady, 0,
                               timeout < 0 ? ATOMICS_WAIT_DURATION_INFINITE : (int64_t)timeout * 1000000);

    return keyReady;
}

void PDC_flushinp(void)
{
    PDC_LOG(("PDC_flushinp() - called\n"));

    pdc_js_flushinp();
}

int PDC_get_key(void)
{
    PDC_LOG(("PDC_get_key() - called\n"));

    int raw_key = pdc_js_get_key();

    SP->key_code = (raw_key & KEY_CODE_FLAG) ? TRUE : FALSE;

    int key = raw_key & ~KEY_CODE_FLAG;

    PDC_modifiers_set();

    if (SP->key_code && key == KEY_MOUSE)
    {
        pdc_js_mouse_event(&SP->mouse_status);
    }
    else if (SP->key_code && key == KEY_RESIZE)
    {
        SP->resized = TRUE;
    }

    return key;
}

bool PDC_has_mouse(void)
{
    PDC_LOG(("PDC_has_mouse() - called\n"));

    return TRUE;
}

int PDC_modifiers_set(void)
{
    PDC_LOG(("PDC_modifiers_set() - called\n"));

    if (!SP)
        return ERR;

    SP->key_modifiers =
        (unsigned long)pdc_js_get_modifiers();

    return OK;
}

int PDC_mouse_set(void)
{
    PDC_LOG(("PDC_mouse_set() - called\n"));

    if (!SP)
        return ERR;

    pdc_js_mouse_set(SP->_trap_mbe ? 1 : 0);

    return OK;
}

bool PDC_get_keyboard_binary()
{
    PDC_LOG(("PDC_get_keyboard_binary() - called\n"));

    return pdc_js_get_keyboard_binary();
}

void PDC_set_keyboard_binary(bool on)
{
    PDC_LOG(("PDC_set_keyboard_binary() - called\n"));

    pdc_js_set_keyboard_binary(on ? 1 : 0);
}
