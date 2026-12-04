/* PDCurses */

#include <curspriv.h>

/*man-start**************************************************************

debug
-----

### Synopsis

    void traceon(void);
    void traceoff(void);
    int tracedump(void);
    void PDC_debug(const char *, ...);

### Description

   traceon() and traceoff() toggle the recording of debugging
   information to the file "trace". Although not standard, similar
   functions are in some other curses implementations.

   tracedump() flushes an active trace and requests a download of the
   most recently opened trace, even after traceoff(). It returns OK if
   the download was requested, or ERR on a flush or download setup error.
   The browser may still block the download or the user may cancel it.

   PDC_debug() is the function that writes to the file, based on whether
   traceon() has been called. It's used from the PDC_LOG() macro.

   The environment variable PDC_TRACE_FLUSH controls whether the trace
   file contents are fflushed after each write. The default is not. Set
   it to enable this (may affect performance).

### Portability

   Function              | X/Open | ncurses | NetBSD
   :---------------------|:------:|:-------:|:------:
   traceon               |    -   |    -    |   -
   traceoff              |    -   |    -    |   -
   tracedump             |    -   |    -    |   -
   PDC_debug             |    -   |    -    |   -

**man-end****************************************************************/

#include <stdlib.h>
#include <string.h>
#include <sys/types.h>
#include <time.h>

static bool want_fflush = FALSE;
static char *trace_path = NULL;

void PDC_debug(const char *fmt, ...)
{
    va_list args;
    char hms[9];
    time_t now;

    if (!SP || !SP->dbfp)
        return;

    time(&now);
    strftime(hms, 9, "%H:%M:%S", localtime(&now));
    fprintf(SP->dbfp, "At: %8.8ld - %s ", (long)clock(), hms);

    va_start(args, fmt);
    vfprintf(SP->dbfp, fmt, args);
    va_end(args);

    /* If you are crashing and losing debugging information, enable this
       by setting the environment variable PDC_TRACE_FLUSH. This may
       impact performance. */

    if (want_fflush)
        fflush(SP->dbfp);

    /* If with PDC_TRACE_FLUSH enabled you are still losing logging in
       crashes, you may need to add a platform-dependent mechanism to
       flush the OS buffers as well (such as fsync() on POSIX) -- but
       expect terrible performance. */
}

void traceon(void)
{
    char *path;

    if (!SP)
        return;

    if (SP->dbfp)
        fclose(SP->dbfp);

    /* open debug log file append */
    SP->dbfp = fopen("trace", "a");
    if (!SP->dbfp)
    {
        fprintf(stderr, "PDC_debug(): Unable to open debug log file\n");
        return;
    }

    path = realpath("trace", NULL);
    if (!path)
    {
        fprintf(stderr, "traceon(): Unable to resolve debug log path\n");
        fclose(SP->dbfp);
        SP->dbfp = NULL;
        return;
    }
    free(trace_path);
    trace_path = path;

    if (getenv("PDC_TRACE_FLUSH"))
        want_fflush = TRUE;

    PDC_LOG(("traceon() - called\n"));
}

void traceoff(void)
{
    if (!SP || !SP->dbfp)
        return;

    PDC_LOG(("traceoff() - called\n"));

    fclose(SP->dbfp);
    SP->dbfp = NULL;
    want_fflush = FALSE;
}

int tracedump(void)
{
    if (!trace_path)
    {
        fprintf(stderr, "tracedump(): No debug log file\n");
        return ERR;
    }

    if (SP && SP->dbfp &&
        (fflush(SP->dbfp) == EOF || ferror(SP->dbfp)))
    {
        fprintf(stderr, "tracedump(): Unable to flush debug log file\n");
        return ERR;
    }

    return PDC_tracedump(trace_path);
}
