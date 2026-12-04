#ifndef PDC_TEST_HELPER_H
#define PDC_TEST_HELPER_H

#ifdef __EMSCRIPTEN__
#include <emscripten.h>
#include <emscripten/threading.h>

static inline int pdc_test_mode_enabled(void)
{
    return MAIN_THREAD_EM_ASM_INT({
        if (typeof window === "undefined")
            return 0;

        return new URLSearchParams(window.location.search).get("pdcurses-test") === "1" ? 1 : 0;
    });
}

static inline void pdc_test_signal(const char *kind, const char *detail)
{
    MAIN_THREAD_EM_ASM({
        if (typeof window !== "undefined" &&
            typeof window["__PDCursesTestSignal"] === "function")
        {
            const kind = UTF8ToString($0);
            const detail = $1 ? UTF8ToString($1) : "";
            window["__PDCursesTestSignal"](kind, detail);
        }
    }, kind, detail);
}
#else
static inline void pdc_test_signal(const char *kind, const char *detail)
{
    (void)kind;
    (void)detail;
}

static inline int pdc_test_mode_enabled(void)
{
    return 0;
}
#endif

#endif
