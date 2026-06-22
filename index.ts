import { Screen } from "./src/ui/screen";
import { SnakeGame } from "./src/SnakeGame";

// Quit on Escape, q, or Control-C.
Screen.key(["q", "C-c"], function (_, __) {
  return process.exit(0);
});

new SnakeGame().start();

