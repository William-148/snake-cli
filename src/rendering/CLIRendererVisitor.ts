import type { GameVisitor } from "./GameVisitor";
import type { BoardSize } from "../game/GameConfig";
import { Stats } from "../game/Stats";
import type { Snake } from "../game/snake/Snake";
import type { SnakeTheme } from "../game/snake/snake.themes";
import type { Item } from "../game/items/Item";
import { EffectType } from "../game/effect.types";

export class CLIRendererVisitor implements GameVisitor {
  private grid: string[] = [];
  private colors: string[] = [];
  private elapsedTime: number;
  private statsContent: string = "";
  private snakeEffectContent: string = "";
  private snakeTheme?: SnakeTheme;

  constructor(private cellCharWidth: number, private boardSize: BoardSize) {
    const { columnCount, rowCount } = this.boardSize;
    const totalCells = columnCount * rowCount;
    this.grid = Array(totalCells).fill(" ".padEnd(this.cellCharWidth, " "));
    this.colors = Array(totalCells).fill("white");
    this.elapsedTime = 0;
  }

  set SnakeTheme(theme: SnakeTheme) {
    this.snakeTheme = theme;
  }

  clearGrid(): void {
    const { columnCount, rowCount } = this.boardSize;
    const totalCells = columnCount * rowCount;
    this.grid = Array(totalCells).fill(" ".padEnd(this.cellCharWidth, " "));
    this.colors = Array(totalCells).fill("white");
    this.statsContent = "";
  }

  beginFrame(elapsedTime: number): void {
    this.elapsedTime = elapsedTime;
    this.clearGrid();
  }

  private fixedCharSize(char: string): string {
    return char.length > this.cellCharWidth
      ? char.slice(0, this.cellCharWidth)
      : char.padEnd(this.cellCharWidth, " ");
  }

  private drawAt(x: number, y: number, char: string, color: string = "white"): void {
    const { columnCount, rowCount } = this.boardSize;
    if (y >= 0 && y < rowCount && x >= 0 && x < columnCount) {
      const index = y * columnCount + x;
      this.grid[index] = (char.length === this.cellCharWidth)
        ? char
        : this.fixedCharSize(char);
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
    const effectInfo = s.getActiveEffectInfo(this.elapsedTime);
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
      stats += `{${value.color}-fg}${value.symbol} {/${value.color}-fg}${value.count} \n`;
    }
    this.statsContent = stats;
  }

  private generateBoardContent(): string {
    const { columnCount, rowCount } = this.boardSize;
    let content = "";
    const arrayLength = columnCount * rowCount;
    const colLength = columnCount;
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
