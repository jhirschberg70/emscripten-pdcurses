import { startPDCursesShell } from "./browser-shell.js";

const demos = [
  { name: "firework", script: "firework.js" },
  { name: "hanoi", script: "hanoi.js" },
  { name: "ozdemo", script: "ozdemo.js" },
  { name: "ptest", script: "ptest.js" },
  { name: "rain", script: "rain.js" },
  { name: "stress_test", script: "stress_test.js" },
  { name: "test_cursor", script: "test_cursor.js" },
  { name: "test_mouse", script: "test_mouse.js" },
  { name: "testcurs", script: "testcurs.js" },
  { name: "worm", script: "worm.js" },
  { name: "xmas", script: "xmas.js" }
];

startPDCursesShell({ catalog: demos });
