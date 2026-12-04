#include "pdcemscripten.h"
#include <emscripten/threading.h>
#include <limits.h>
#include <stdatomic.h>
#include <stdlib.h>

static int wait_for_clipboard(_Atomic uint32_t *status)
{
    uint32_t result;

    while (!(result = atomic_load(status)))
        emscripten_atomic_wait_u32(status, 0, ATOMICS_WAIT_DURATION_INFINITE);

    return (int)result - 1;
}

/*man-start**************************************************************

  Name:                                                         clipboard

  Synopsis:
        int PDC_getclipboard(char **contents, long *length);
        int PDC_setclipboard(const char *contents, long length);
        int PDC_freeclipboard(char *contents);
        int PDC_clearclipboard(void);

  Description:
        PDC_getclipboard() gets the textual contents of the system's
        clipboard. This function returns the contents of the clipboard
        in the contents argument. It is the responsibilitiy of the
        caller to free the memory returned, via PDC_freeclipboard().
        The length of the clipboard contents is returned in the length
        argument.

        PDC_setclipboard copies length bytes of UTF-8 text into the
        system clipboard. The text must be valid UTF-8.

        PDC_clearclipboard() clears the system clipboard.

  Return Values:
        indicator of success/failure of call.
        PDC_CLIP_SUCCESS        the call was successful
        PDC_CLIP_MEMORY_ERROR   unable to allocate sufficient memory for
                                the clipboard contents
        PDC_CLIP_EMPTY          the clipboard contains no text
        PDC_CLIP_ACCESS_ERROR   clipboard unavailable, access denied,
                                or invalid arguments or UTF-8 text

  Portability                                X/Open    BSD    SYS V
        PDC_getclipboard                        -       -       -
        PDC_setclipboard                        -       -       -
        PDC_freeclipboard                       -       -       -
        PDC_clearclipboard                      -       -       -

**man-end****************************************************************/

int PDC_getclipboard(char **contents, long *length)
{
    _Atomic uint32_t status = 0;

    PDC_LOG(("PDC_getclipboard() - called\n"));

    if (!contents || !length)
        return PDC_CLIP_ACCESS_ERROR;

    *contents = NULL;
    *length = 0;

    pdc_js_getclipboard((uint32_t *)&status, contents, length);

    return wait_for_clipboard(&status);
}

int PDC_setclipboard(const char *contents, long length)
{
    _Atomic uint32_t status = 0;

    PDC_LOG(("PDC_setclipboard() - called\n"));

    if (!contents || length < 0 || length > INT_MAX)
        return PDC_CLIP_ACCESS_ERROR;

    pdc_js_setclipboard(contents, length, (uint32_t *)&status);
    return wait_for_clipboard(&status);
}

int PDC_freeclipboard(char *contents)
{
    PDC_LOG(("PDC_freeclipboard() - called\n"));

    free(contents);
    return PDC_CLIP_SUCCESS;
}

int PDC_clearclipboard(void)
{
    PDC_LOG(("PDC_clearclipboard() - called\n"));

    return PDC_setclipboard("", 0);
}
