import type { GameVisitor } from "./GameVisitor";
import type { Snake } from "../game/snake/Snake";
import type { SnakeTheme } from "../game/snake/snake.themes";
import type { Item } from "../game/items/Item";
import { EffectType } from "../game/effect.types";
import { Stats } from "../game/Stats";

export type CLIRendererConfig = {
  cellWidth: number;
  width: number;
  height: number;
};

export class CLIRendererVisitor implements GameVisitor {
  private grid: string[] = [];
  private colors: string[] = [];
  private cellWidth: number;
  private width: number;
  private height: number;
  private elapsedTime: number;
  private statsContent: string = "";
  private snakeEffectContent: string = "";
  private snakeTheme?: SnakeTheme;

  constructor(config: CLIRendererConfig) {
    this.grid = Array(config.height * config.width).fill(
      " ".padEnd(config.cellWidth, " "),
    );
    this.colors = Array(config.height * config.width).fill("white");
    this.cellWidth = config.cellWidth;
    this.width = config.width;
    this.height = config.height;
    this.elapsedTime = 0;
  }

  set SnakeTheme(theme: SnakeTheme) {
    this.snakeTheme = theme;
  }

  clearGrid(): void {
    this.grid = Array(this.height * this.width).fill(
      " ".padEnd(this.cellWidth, " "),
    );
    this.colors = Array(this.height * this.width).fill("white");
    this.statsContent = "";
  }

  beginFrame(elapsedTime: number): void {
    this.elapsedTime = elapsedTime;
    this.clearGrid();
  }

  private fixedCharSize(char: string): string {
    return char.length > this.cellWidth
      ? char.slice(0, this.cellWidth)
      : char.padEnd(this.cellWidth, " ");
  }

  private drawAt(
    x: number,
    y: number,
    char: string,
    color: string = "white",
  ): void {
    if (y >= 0 && y < this.height && x >= 0 && x < this.width) {
      const index = y * this.width + x;
      this.grid[index] =
        char.length === this.cellWidth ? char : this.fixedCharSize(char);
      this.colors[index] = color;
    }
  }

  visitSnake(s: Snake): void {
    if (!this.snakeTheme) {
      throw new Error("SnakeTheme must be set before rendering");
    }
    const snakeColor = s.hasEffect(EffectType.Star)
      ? ["yellow", "red", "cyan", "green"][Math.floor(Date.now() / 100) % 4]
      : "blue";

    for (const { point, direction } of s.Body) {
      this.drawAt(
        point.x,
        point.y,
        this.snakeTheme.body[direction],
        snakeColor,
      );
    }
    const { point, direction } = s.Head;
    this.drawAt(point.x, point.y, this.snakeTheme.head[direction], snakeColor);

    // Snake
    const effectInfo = s?.getActiveEffectInfo(this.elapsedTime);
    if (!effectInfo) {
      this.snakeEffectContent = "";
      return;
    }
    const { color, symbol: label, remainingSeconds } = effectInfo;
    this.snakeEffectContent = `{${color}-fg}${label}{/${color}-fg} ${remainingSeconds}s`;
  }

  visitItem(i: Item): void {
    const { x, y } = i.Point;
    const { symbol: label, color } = i.getAppearance(this.elapsedTime);
    this.drawAt(x, y, label, color);
  }

  visitStats(s: Stats): void {
    // let stats = '{green-fg}Stats{/green-fg}\n';
    let stats = "";
    for (const [_, value] of s.Items) {
      stats += `{${value.color}-fg}${value.label} {/${value.color}-fg}${value.count} \n`;
    }
    this.statsContent = stats;
  }

  private generateBoardContent(): string {
    let content = "";
    const arrayLength = this.width * this.height;
    const colLength = this.width;
    let colCount = 0;

    for (let i = 0; i < arrayLength; i++) {
      const char = this.grid[i];
      const color = this.colors[i];
      content += `{${color}-fg}${char}{/${color}-fg}`;

      colCount++;
      if (colCount === colLength) {
        content += "\n";
        colCount = 0;
      }
    }
    return content;
  }

  render(): { board: string; stats: string } {
    return {
      board: this.generateBoardContent(),
      stats: this.statsContent + "\n\n" + this.snakeEffectContent,
    };
  }
}
