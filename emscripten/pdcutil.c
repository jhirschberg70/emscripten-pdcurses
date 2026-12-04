#include "pdcemscripten.h"
#include <time.h>
#include <unistd.h>

void PDC_beep(void)
{
    PDC_LOG(("PDC_beep() - called\n"));
    pdc_js_beep();
}

int PDC_tracedump(const char *path)
{
    PDC_LOG(("PDC_tracedump() - called\n"));
    return pdc_js_tracedump(path);
}

void PDC_napms(int ms)
{
    const struct timespec duration = {
        .tv_sec = ms / 1000,
        .tv_nsec = (long)(ms % 1000) * 1000000L
    };

    PDC_LOG(("PDC_napms() - called: ms=%d\n", ms));
    nanosleep(&duration, NULL);
}

const char *PDC_sysname(void)
{
    PDC_LOG(("PDC_sysname() - called\n"));
    return "emscripten";
}
