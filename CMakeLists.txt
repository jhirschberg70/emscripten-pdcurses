cmake_minimum_required(VERSION 3.21)

project(EPDCurses LANGUAGES C)

if(NOT EMSCRIPTEN)
    message(FATAL_ERROR "This build requires the Emscripten toolchain. Configure with a CMake preset.")
endif()

option(PDCURSES_BUILD_DEMOS "Build interactive demos" ON)
option(PDCURSES_BUILD_FIXTURES "Build browser test fixtures" OFF)
option(PDCURSES_BROWSER_TESTS "Register the Playwright browser suite with CTest" OFF)

include(GNUInstallDirs)
include(CMakePackageConfigHelpers)

set(EPDCURSES_INSTALL_CMAKEDIR "${CMAKE_INSTALL_LIBDIR}/pdcurses/cmake/EPDCurses")

find_package(Python3 REQUIRED COMPONENTS Interpreter)
set(libpdcurses_js "${CMAKE_CURRENT_BINARY_DIR}/libpdcurses.js")
add_custom_command(
    OUTPUT "${libpdcurses_js}"
    COMMAND "${Python3_EXECUTABLE}" "${CMAKE_CURRENT_SOURCE_DIR}/emscripten/generate-libpdcurses.js.py"
        "${CMAKE_CURRENT_SOURCE_DIR}/emscripten/pdcurses.js"
        "${CMAKE_CURRENT_SOURCE_DIR}/emscripten/libpdcurses.js.template"
        "${libpdcurses_js}"
    DEPENDS emscripten/generate-libpdcurses.js.py emscripten/pdcurses.js emscripten/libpdcurses.js.template
    VERBATIM
)
add_custom_target(libpdcurses_js DEPENDS "${libpdcurses_js}")

set(pdcurses_core
    addch addchstr addstr attr beep bkgd border clear color delch deleteln
    getch getstr getyx inch inchstr initscr inopts insch insstr instr kernel
    keyname mouse move outopts overlay pad panel printw refresh scanw scr_dump
    scroll slk termattr touch util window debug
)
set(pdcurses_port pdcclip pdcdisp pdcgetsc pdckbd pdcscrn pdcsetsc pdcutil)

set(pdcurses_sources)
foreach(source IN LISTS pdcurses_core)
    list(APPEND pdcurses_sources "pdcurses/${source}.c")
endforeach()
foreach(source IN LISTS pdcurses_port)
    list(APPEND pdcurses_sources "emscripten/${source}.c")
endforeach()

add_library(pdcurses STATIC ${pdcurses_sources})
add_library(EPDCurses::pdcurses ALIAS pdcurses)
add_dependencies(pdcurses libpdcurses_js)
set_target_properties(pdcurses PROPERTIES OUTPUT_NAME pdcursesw DEBUG_POSTFIX _g)
target_include_directories(pdcurses PUBLIC
    $<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}>
    $<INSTALL_INTERFACE:${CMAKE_INSTALL_INCLUDEDIR}/pdcurses>
)
target_compile_options(pdcurses PUBLIC -pthread PRIVATE -Wall $<$<CONFIG:Debug>:-g3>)
target_compile_definitions(pdcurses PRIVATE $<$<CONFIG:Debug>:PDCDEBUG>)
target_link_options(pdcurses INTERFACE
    -pthread
    "$<BUILD_INTERFACE:SHELL:--js-library \"${libpdcurses_js}\">"
    "$<INSTALL_INTERFACE:SHELL:--js-library \"$<INSTALL_PREFIX>/${CMAKE_INSTALL_LIBDIR}/pdcurses/libpdcurses.js\">"
)
set_property(TARGET pdcurses APPEND PROPERTY INTERFACE_LINK_DEPENDS
    "$<BUILD_INTERFACE:${libpdcurses_js}>"
    "$<INSTALL_INTERFACE:$<INSTALL_PREFIX>/${CMAKE_INSTALL_LIBDIR}/pdcurses/libpdcurses.js>"
)

install(TARGETS pdcurses EXPORT EPDCursesTargets
    ARCHIVE DESTINATION "${CMAKE_INSTALL_LIBDIR}/pdcurses"
)
install(FILES curses.h curspriv.h panel.h emscripten/pdcemscripten.h
    DESTINATION "${CMAKE_INSTALL_INCLUDEDIR}/pdcurses")
install(FILES "${libpdcurses_js}" emscripten/pdcurses.css
    DESTINATION "${CMAKE_INSTALL_LIBDIR}/pdcurses")

configure_package_config_file(
    cmake/EPDCursesConfig.cmake.in
    "${CMAKE_CURRENT_BINARY_DIR}/EPDCursesConfig.cmake"
    INSTALL_DESTINATION "${EPDCURSES_INSTALL_CMAKEDIR}"
)
install(EXPORT EPDCursesTargets
    FILE EPDCursesTargets.cmake
    NAMESPACE EPDCurses::
    DESTINATION "${EPDCURSES_INSTALL_CMAKEDIR}"
)
install(FILES
    "${CMAKE_CURRENT_BINARY_DIR}/EPDCursesConfig.cmake"
    DESTINATION "${EPDCURSES_INSTALL_CMAKEDIR}"
)

function(add_emscripten_program target source)
    add_executable(${target} "${source}")
    set_target_properties(${target} PROPERTIES
        SUFFIX ".js"
        RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/emscripten"
    )
    target_link_libraries(${target} PRIVATE pdcurses)
    target_compile_options(${target} PRIVATE -Wall $<$<CONFIG:Debug>:-g3>)
    target_link_options(${target} PRIVATE
        -sEXIT_RUNTIME=1
        "-sEXPORTED_FUNCTIONS=['_main','_malloc']"
        -sMODULARIZE
        -sPROXY_TO_PTHREAD
        -sPTHREAD_POOL_SIZE=2
        $<$<CONFIG:Debug>:-g3>
        $<$<CONFIG:Debug>:-sASSERTIONS=2>
        $<$<CONFIG:Debug>:-sSTACK_OVERFLOW_CHECK=2>
    )
endfunction()

if(PDCURSES_BUILD_DEMOS)
    set(demos
        firework hanoi ozdemo ptest rain stress_test test_mouse
        testcurs test_cursor worm xmas
    )
    add_custom_target(demos)
    foreach(demo IN LISTS demos)
        add_emscripten_program(${demo} "demos/${demo}.c")
        target_include_directories(${demo} PRIVATE "${CMAKE_CURRENT_SOURCE_DIR}/demos")
        add_dependencies(demos ${demo})
    endforeach()
endif()

if(PDCURSES_BUILD_FIXTURES)
    set(fixtures
        fixture_cchar fixture_clipboard fixture_endwin fixture_getstr fixture_keyboard fixture_mouse
        fixture_line_color fixture_newterm fixture_rendering fixture_resize fixture_resize_cursor fixture_slk fixture_tracedump fixture_unicode
    )
    add_custom_target(fixtures)
    foreach(fixture IN LISTS fixtures)
        add_emscripten_program(${fixture} "tests/fixtures/${fixture}.c")
        add_dependencies(fixtures ${fixture})
    endforeach()
endif()

if(PDCURSES_BUILD_DEMOS OR PDCURSES_BUILD_FIXTURES)
    foreach(asset browser-shell.js pdcurses.js pdcurses.css)
        configure_file("emscripten/${asset}" "emscripten/${asset}" COPYONLY)
    endforeach()
endif()

if(PDCURSES_BUILD_DEMOS)
    foreach(asset index.html demos.js demos.css)
        configure_file("emscripten/${asset}" "emscripten/${asset}" COPYONLY)
    endforeach()
endif()

if(PDCURSES_BUILD_FIXTURES)
    configure_file("tests/browser/index.html" "emscripten/test.html" COPYONLY)
    configure_file("tests/browser/test-shell.js" "emscripten/test-shell.js" COPYONLY)
endif()

include(CTest)
if(PDCURSES_BROWSER_TESTS AND NOT BUILD_TESTING)
    message(FATAL_ERROR "PDCURSES_BROWSER_TESTS requires BUILD_TESTING=ON.")
endif()
if(BUILD_TESTING AND PDCURSES_BROWSER_TESTS)
    if(NOT PDCURSES_BUILD_FIXTURES)
        message(FATAL_ERROR "PDCURSES_BROWSER_TESTS requires PDCURSES_BUILD_FIXTURES=ON.")
    endif()
    find_program(NODE_EXECUTABLE NAMES node REQUIRED)
    find_program(EMRUN_EXECUTABLE NAMES emrun emrun.bat
        HINTS "$ENV{EMSDK}/upstream/emscripten" REQUIRED)
    add_test(NAME browser
        COMMAND "${CMAKE_COMMAND}" -E env
            "PDCURSES_TEST_ROOT=${CMAKE_BINARY_DIR}"
            "PDCURSES_TEST_EMRUN=${EMRUN_EXECUTABLE}"
            "${NODE_EXECUTABLE}" -e
            "process.argv.splice(1, 0, require.resolve('@playwright/test/cli')); require(process.argv[1])"
            test
    )
    set_tests_properties(browser PROPERTIES WORKING_DIRECTORY "${CMAKE_SOURCE_DIR}/tests")
endif()
