#define _XOPEN_SOURCE_EXTENDED 1
#include <curses.h>
#include <locale.h>
#include <wchar.h> 

// Modified wait to prevent getch() from forcing an implicit stdscr refresh
void wait_safe(WINDOW *input_win) {
    wrefresh(stdscr); // Explicitly refresh only our visual layer
    wgetch(input_win); // Poll input from the isolated dummy window instead
}

int main(int argc, char *argv[]) {
    setlocale(LC_ALL, ""); 
    initscr();
    start_color();
    cbreak();
    noecho(); // Prevent typed characters from printing over your test
    keypad(stdscr, TRUE);
    curs_set(0);

    #ifdef PDCURSES
    PDC_set_bold(TRUE); // Enable bold text rendering for testing
    PDC_set_blink(TRUE); // Enable blinking text rendering for testing
    #endif

    // Create an invisible 1x1 input tracking window at the bottom corner 
    // to shield stdscr from getch() side-effects
    WINDOW *input_win = newwin(1, 1, LINES - 1, COLS - 1);
    keypad(input_win, TRUE);

    nodelay(input_win, TRUE); // Temporarily disable blocking behavior for user input to allow initial refresh
    wait_safe(input_win); // Initial refresh to clear the win 
    curs_set(1); // Make the cursor visible for testing
    nodelay(input_win, FALSE); // Restore blocking behavior for user input

    // 1. Print standard "A" at (5,5)
    mvaddwstr(5, 5, L"A");
    wait_safe(input_win); // "A" renders

    // 2. Move cursor directly over the "A" to inspect it
    move(5, 5); 
    wait_safe(input_win); // Cursor sits on "A". Press a key; "A" remains!

    // 3. Move cursor away to (5,6) and print italicized "W"
    attron(A_ITALIC);
    mvaddwstr(5, 6, L"W"); 
    attroff(A_ITALIC);
    wait_safe(input_win); // Italicized "W" renders next to "A"

    // 4. Move the cursor directly over the italicized "W"
    move(5, 6); 
    wait_safe(input_win); // Cursor sits on "W", "A" remains perfectly intact

    // 5. Move the cursor away to (5,7) and print bold "B"
    init_pair(1, COLOR_RED, COLOR_BLACK);
    attrset(COLOR_PAIR(1) | A_BOLD);
    mvaddwstr(5, 7, L"B");
    attrset(COLOR_PAIR(0));
    wait_safe(input_win); // Bold "B" renders next to "W"

    // 6. Move the cursor directly over the bold "B"
    move(5, 7);
    wait_safe(input_win); // Cursor sits on "B", "A" and "W" remain perfectly intact

    // 7. Move the cursor away to (5,8) and print underlined "U"
    attron(A_UNDERLINE);
    mvaddwstr(5, 8, L"U");
    attroff(A_UNDERLINE);
    wait_safe(input_win); // Underlined "U" renders next to "B"

    // 8. Move the cursor directly over the underlined "U"
    move(5, 8);
    wait_safe(input_win); // Cursor sits on "U", "A", "W", and "B" remain perfectly intact

    // 9. Move the cursor away to (5,9) and print a bold, italicized, underlined "X"
    attron(A_BOLD | A_ITALIC | A_UNDERLINE);
    mvaddwstr(5, 9, L"X");
    attroff(A_BOLD | A_ITALIC | A_UNDERLINE);
    wait_safe(input_win); // Bold, italicized, underlined "X" renders next to "U"

    // 10. Move the cursor directly over the bold, italicized, underlined "X"
    move(5, 9);
    wait_safe(input_win); // Cursor sits on "X", all previous characters remain perfectly intact

    // 11. Move the cursor away to (5,10) and print an ambiguous width Unicode character (skier emoji)
    mvaddwstr(5, 10, L"⛷");
    wait_safe(input_win); // Ambiguous width character renders next to "X"

    // 12. Move cursor directly over the ambiguous width character
    move(5, 10);
    wait_safe(input_win); // Cursor highlights all of ambiguous width character, all previous characters remain perfectly intact

    // 13. Move the cursor away to (5,11) and print a wide Unicode character
    attrset(COLOR_PAIR(1));
    mvaddwstr(5, 11, L"寬");
    attrset(COLOR_PAIR(0));
    wait_safe(input_win); // Wide character renders overlapping the ambiguous width character (Western locales) or next to it (East Asian locales)

    // 14. Move cursor directly over the wide character
    move(5, 11);
    wait_safe(input_win); // Cursor sits on the wide character, all previous characters remain perfectly intact

    // 15. Print standard "A" at (5,5)
    mvaddwstr(6, 5, L"A");

    // 16. Move cursor directly over the "A" to inspect it
    move(6, 5); 
    wait_safe(input_win); // Cursor sits on "A". Press a key; "A" remains!

    // 17. Move cursor away to (5,6) and print italicized "W"
    attron(A_ITALIC);
    mvaddwstr(6, 6, L"W"); 
    attroff(A_ITALIC);

    // 18. Move the cursor directly over the italicized "W"
    move(6, 6); 
    wait_safe(input_win); // Cursor sits on "W", "A" remains perfectly intact

    // 19. Move the cursor away to (5,7) and print bold "B"
    attrset(COLOR_PAIR(1) | A_BOLD);
    mvaddwstr(6, 7, L"B");
    attrset(COLOR_PAIR(0));

    // 20. Move the cursor directly over the bold "B"
    move(6, 7);
    wait_safe(input_win); // Cursor sits on "B", "A" and "W" remain perfectly intact

    // 21. Move the cursor away to (5,8) and print underlined "U"
    attron(A_UNDERLINE);
    mvaddwstr(6, 8, L"U");
    attroff(A_UNDERLINE);

    // 22. Move the cursor directly over the underlined "U"
    move(6, 8);
    wait_safe(input_win); // Cursor sits on "U", "A", "W", and "B" remain perfectly intact

    // 23. Move the cursor away to (5,9) and print a bold, italicized, underlined "X"
    attron(A_BOLD | A_ITALIC | A_UNDERLINE);
    mvaddwstr(6, 9, L"X");
    attroff(A_BOLD | A_ITALIC | A_UNDERLINE);

    // 24. Move the cursor directly over the bold, italicized, underlined "X"
    move(6, 9);
    wait_safe(input_win); // Cursor sits on "X", all previous characters remain perfectly intact

    // 25. Move the cursor away to (5,10) and print an ambiguous width Unicode character (skier emoji)
    mvaddwstr(6, 10, L"⛷");

    // 26. Move cursor directly over the ambiguous width character
    move(6, 10);
    wait_safe(input_win); // Cursor highlights all of ambiguous width character, all previous characters remain perfectly intact

    // 27. Move the cursor away to (5,11) and print a wide Unicode character
    attrset(COLOR_PAIR(1));
    mvaddwstr(6, 11, L"寬");
    attrset(COLOR_PAIR(0));

    // 28. Move cursor directly over the wide character
    move(6, 11);
    wait_safe(input_win); // Cursor sits on the wide character, all previous characters remain perfectly intact
    
    // 29. Insert a character at the cursor position (6,11) and verify that the
    //     wide character is shifted correctly and the cursor remains on the
    //     inserted character, with the inserted character visible on top of the skier
    init_pair(1, COLOR_RED, COLOR_BLACK);
    attrset(COLOR_PAIR(1));
    insch(L'Z'); // Insert 'Z' at (6,11), shifting the wide character to the right
    wait_safe(input_win);
    
    // 30. Move the cursor away to (6,10) and print an ambiguous width character
    //    (skier emoji). The Z inserted previously should remain on top of the skier
    mvaddwstr(6, 10, L"⛷");
    wait_safe(input_win);

    // 31. Move the cursor away to (7,5) and print an italic W followed by a
    //     blinking ' at (7, 6). The W will overlap into cell 7, 6, but the
    //     blinking ' will not be drawn over the top of the W that overlaps into
    //     its cell. The blinking SHOULDN'T cause the part of the W that
    //     overlaps into cell 7, 6 to be hidden.
    attron(A_ITALIC);
    mvaddwstr(7, 5, L"W");
    attroff(A_ITALIC);
    attron(A_BLINK);
    mvaddwstr(7, 6, L"'");
    attroff(A_BLINK);
    wait_safe(input_win);

    delwin(input_win);
    endwin();
    return 0;
}
