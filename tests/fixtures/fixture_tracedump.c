#include <curses.h>
#include <stdio.h>
#include <unistd.h>
#include <sys/stat.h>
#include "pdc_test_helper.h"

static void wait_for_stage(int stage)
{
    while (!MAIN_THREAD_EM_ASM_INT(return (window.__traceStage || 0) >= $0, stage))
        napms(10);
}

int main(void)
{
    initscr();
    pdc_test_signal("fixture-status", tracedump() == ERR ?
                    "fixture_tracedump:missing-before" : "fixture_tracedump:missing-before-failed");

    if (mkdir("/tmp/trace-test", 0700) || chdir("/tmp/trace-test"))
    {
        pdc_test_signal("fixture-status", "fixture_tracedump:setup-failed");
        return 1;
    }

    traceon();
    if (!SP->dbfp || chdir("/"))
    {
        pdc_test_signal("fixture-status", "fixture_tracedump:setup-failed");
        return 1;
    }
    PDC_debug("during marker\n");
    pdc_test_signal("fixture-status", "fixture_tracedump:ready");
    wait_for_stage(1);
    pdc_test_signal("fixture-status", tracedump() == OK ?
                    "fixture_tracedump:during-ok" : "fixture_tracedump:during-failed");

    PDC_debug("after marker\n");
    traceoff();
    pdc_test_signal("fixture-status", "fixture_tracedump:closed");
    wait_for_stage(2);
    pdc_test_signal("fixture-status", tracedump() == OK ?
                    "fixture_tracedump:after-ok" : "fixture_tracedump:after-failed");

    wait_for_stage(3);
    pdc_test_signal("fixture-status", tracedump() == ERR ?
                    "fixture_tracedump:dispatch-error" : "fixture_tracedump:dispatch-error-failed");

    if (unlink("/tmp/trace-test/trace"))
    {
        pdc_test_signal("fixture-status", "fixture_tracedump:unlink-failed");
        return 1;
    }
    pdc_test_signal("fixture-status", tracedump() == ERR ?
                    "fixture_tracedump:missing-after" : "fixture_tracedump:missing-after-failed");

    if (chdir("/tmp/trace-test"))
        return 1;
    traceon();
    if (!SP->dbfp)
        return 1;
    PDC_debug("flush failure marker\n");
    if (close(fileno(SP->dbfp)))
        return 1;
    pdc_test_signal("fixture-status", tracedump() == ERR ?
                    "fixture_tracedump:flush-error" : "fixture_tracedump:flush-error-failed");
    pdc_test_signal("fixture-status", tracedump() == ERR ?
                    "fixture_tracedump:flush-error-again" : "fixture_tracedump:flush-error-again-failed");
    traceoff();
    endwin();
    pdc_test_signal("fixture-status", "fixture_tracedump:complete");
    return 0;
}
