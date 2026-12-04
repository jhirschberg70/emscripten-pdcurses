/*
 * stress_test.c — Rendering stress test with random cell attributes
 *
 * Fills every cell with a random printable ASCII character, random fg/bg
 * colours, and independently randomised blink/underline attributes, then
 * calls refresh().  Runs for FRAMES frames and reports elapsed time.
 */

#include <curses.h>
#include <emscripten.h>
#include <stdint.h>
#include <stdlib.h>
#include <time.h>

#define FRAMES 500

static uint32_t rand_ascii_char(void) {
    /* Printable ASCII: 0x21 ('!') through 0x7E ('~') */
    return (uint32_t)(rand() % (0x7E - 0x21 + 1)) + 0x21;
}

static int rand_color_pair(void) { 
    /* Return a random initialized color pair between 1 and 63 */
    return (rand() % 16) + 1; 
}

static uint32_t rand_attrs(void) {
    uint32_t attrs = A_NORMAL;
    if (rand() % 7 == 0) attrs |= A_BLINK;     /* ~14 % blink     */
    if (rand() % 7 == 0) attrs |= A_UNDERLINE; /* ~14 % underline */
    if (rand() % 7 == 0) attrs |= A_BOLD;      /* ~14 % bold      */
#ifdef A_ITALIC
    if (rand() % 7 == 0) attrs |= A_ITALIC;    /* ~14 % italic    */
#endif
    return attrs; 
}

int main(int argc, char **argv) {
    (void)argc;
    (void)argv;

    srand((unsigned int)time(NULL));

    /* Initialize Curses */
    initscr();
    start_color();
    cbreak();
    noecho();
    nonl();
    keypad(stdscr, TRUE);
    curs_set(0);

    #ifdef PDCURSES
    /* Enable blinking in PDCurses */
    PDC_set_blink(TRUE);
    PDC_set_bold(TRUE); // Enable bold text rendering for testing
    #endif

    /* Setup 15 random color pairs to simulate the random 24-bit hex colors */
    for (int i = 1; i < 16; i++) {
        int fg = i; // Foreground color is set to the loop index (1-15)
        int bg = 15 - fg; // Background color is set to a contrasting color (15 - fg)

        init_pair(i, fg, bg);
    }

    int rows, cols;
    getmaxyx(stdscr, rows, cols);

    attrset(A_NORMAL);
    mvprintw(0, 0, "Stress test: %d rows x %d cols, %d frames\n", rows, cols, FRAMES);
    refresh();

    int key;

    while (1) {
        key = getch();

        if (key ==  KEY_RESIZE) {
            resize_term(0, 0);
            getmaxyx(stdscr, rows, cols);
            clear();
            mvprintw(0, 0, "Stress test: %d rows x %d cols, %d frames\n", rows, cols, FRAMES);
            refresh();
        } else {
            break;
        }
    }
    
    double t_start = emscripten_get_now();

    for (int frame = 0; frame < FRAMES; frame++) {
        for (int row = 0; row < rows; row++) {
            for (int col = 0; col < cols; col++) {
                int pair = rand_color_pair();
                attrset(COLOR_PAIR(pair) | rand_attrs());
                mvaddch(row, col, rand_ascii_char());
            }
        }

        refresh();
    }
  
    double t_end   = emscripten_get_now();
    double elapsed = (t_end - t_start) / 1000.0;

    while (1) {
        key = getch();

        if (key == KEY_RESIZE) {
            resize_term(0, 0);
            clearok(stdscr, TRUE);
            refresh();
        } else {
            break;
        }
    }

    clear();
    attrset(A_NORMAL);
    mvprintw(0, 0, "Stress test complete: %d frames\n", FRAMES);
    if (elapsed > 0.0) {
        mvprintw(1, 0, "Total: %.2f s\n", elapsed);
    }
    refresh();

    getch(); /* Wait for key press to exit */

    /* Clean up */
    endwin();
    return 0;
}