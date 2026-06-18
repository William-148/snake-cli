import { Snake } from "../game/snake/Snake";
import { type SnakeTheme } from "../game/snake/snake.themes";
import { Direction } from "../shared/direction";
import type { Point } from "../shared/point";
import { CLIRendererVisitor, type CLIRendererConfig } from "./CLIRendererVisitor";

export class CLISnakeThemePreview {
  private snake: Snake;
  private renderer: CLIRendererVisitor;

  constructor(snakeInitPosition: Point, private config: CLIRendererConfig) {
    this.snake = this.createPreviewSnake(snakeInitPosition);
    this.renderer = new CLIRendererVisitor(this.config);
  }

  private createPreviewSnake(initPosition: Point): Snake {
    const instructions = [
      { steps: 5, dir: Direction.Up },
      { steps: 4, dir: Direction.Right },
      { steps: 3, dir: Direction.Down },
      { steps: 3, dir: Direction.Right },
    ];
    const snake = new Snake({
      initPosition,
      length: 15,
    });
    for (const { dir, steps } of instructions) {
      snake.Direction = dir;
      for (let i = 1; i < steps; i++) snake.move();
    }
    return snake;
  }

  render(theme: SnakeTheme): string {
    this.renderer.SnakeTheme = theme;
    this.renderer.beginFrame(0);
    this.snake.accept(this.renderer);
    return this.renderer.render().board;
  }
}
