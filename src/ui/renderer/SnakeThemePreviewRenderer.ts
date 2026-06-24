import type { BoardSize } from "../../game/GameConfig";
import { Snake } from "../../game/snake/Snake";
import { Direction } from "../../shared/direction";
import type { Point } from "../../shared/point";
import { type SnakeTheme } from "../snake.themes";
import { GameViewCLIRenderer } from "./GameViewCLIRenderer";

export type SnakeThemePreviewRendererOptions = {
  snakeInitPosition: Point;
  cellCharWidth: number;
  boardSize: BoardSize;
}

export class SnakeThemePreviewRenderer {
  private snake: Snake;
  private cellCharWidth: number;
  private boardSize: BoardSize;

  constructor(options: SnakeThemePreviewRendererOptions) {
    const { snakeInitPosition, cellCharWidth, boardSize } = options;
    this.snake = this.createPreviewSnake(snakeInitPosition);
    this.cellCharWidth = cellCharWidth;
    this.boardSize = boardSize;
  }

  private createPreviewSnake(initPosition: Point): Snake {
    const instructions = [
      { steps: 3, dir: Direction.Up },
      { steps: 4, dir: Direction.Right },
      { steps: 5, dir: Direction.Down },
      { steps: 3, dir: Direction.Right },
      { steps: 3, dir: Direction.Down },
      { steps: 4, dir: Direction.Left },
    ];
    const snake = new Snake({
      initPosition,
      length: 20,
    });
    for (const { dir, steps } of instructions) {
      snake.direction = dir;
      for (let i = 1; i < steps; i++) snake.move();
    }
    return snake;
  }

  render(snakeTheme: SnakeTheme): string {
    const renderer = new GameViewCLIRenderer(
      snakeTheme,
      this.cellCharWidth,
      this.boardSize
    );

    const { board } = renderer.render(
      [this.snake],
      { elapsedTime: 0 }
    );

    return board;
  }
}
