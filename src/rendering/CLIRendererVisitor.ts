import type { BoardSize } from "../game/GameConfig";
import type { GameVisitable, GameVisitor } from "../game/GameVisitor";
import { Stats } from "../game/Stats";
import type { Snake } from "../game/snake/Snake";
import type { SnakeTheme } from "../game/snake/snake.themes";
import type { Item } from "../game/items/Item";
import { EffectType } from "../game/effect.types";
import type { Point } from "../shared/point";

type RenderContext = { elapsedTime: number; };
type RenderResult = { board: string; stats: string; };

function addColor(target: string, color: string) {
  return `{${color}-fg}${target}{/${color}-fg}`;
}

export class CLIRendererVisitor implements GameVisitor {
  private grid: string[];
  private elapsedTime: number = 0;
  private statsContent: string = "";
  private snakeEffectContent: string = "";

  constructor(
    private readonly snakeTheme: SnakeTheme,
    private readonly cellCharWidth: number,
    private readonly boardSize: BoardSize
  ) {
    this.grid = this.generateGrid();
  }

  private generateGrid(): string[] {
    const { columnCount, rowCount } = this.boardSize;
    const totalCells = columnCount * rowCount;
    const emptyChar = " ".padEnd(this.cellCharWidth, " ");
    return Array(totalCells).fill(emptyChar);
  }

  private reset(elapsedTime: number): void {
    this.grid = this.generateGrid();
    this.statsContent = "";
    this.snakeEffectContent = "";
    this.elapsedTime = elapsedTime;
  }

  private fixedCharSize(char: string): string {
    return char.length > this.cellCharWidth
      ? char.slice(0, this.cellCharWidth)
      : char.padEnd(this.cellCharWidth, " ");
  }

  private drawAt(point: Point, char: string, color: string = "white"): void {
    const { columnCount, rowCount } = this.boardSize;
    const { x, y } = point;

    if (y >= 0 && y < rowCount && x >= 0 && x < columnCount) {
      const index = y * columnCount + x;
      this.grid[index] = addColor(
        (char.length === this.cellCharWidth) ? char : this.fixedCharSize(char),
        color
      );
    }
  }

  visitSnake(s: Snake): void {
    const snakeColor = s.hasEffect(EffectType.Star)
      ? ["yellow", "red", "cyan", "green"][Math.floor(Date.now() / 100) % 4]
      : "blue";

    for (const { point, direction } of s.Body) {
      this.drawAt(point, this.snakeTheme.body[direction], snakeColor);
    }
    const { point, direction } = s.Head;
    this.drawAt(point, this.snakeTheme.head[direction], snakeColor);

    // Snake
    const effectInfo = s.getActiveEffectInfo(this.elapsedTime);
    this.snakeEffectContent = "";
    if (!effectInfo) return;
    const { color, symbol, remainingSeconds } = effectInfo;
    this.snakeEffectContent = `${addColor(symbol, color)} ${remainingSeconds}s`;
  }

  visitItem(i: Item): void {
    const { symbol: label, color } = i.getAppearance(this.elapsedTime);
    this.drawAt(i.Point, label, color);
  }

  visitStats(s: Stats): void {
    // let stats = '{green-fg}Stats{/green-fg}\n';
    let stats = "";
    for (const [_, value] of s.Items) {
      stats += `${addColor(value.symbol, value.color)} ${value.count} \n`;
    }
    this.statsContent = stats;
  }
  /*
  const parts: string[] = new Array(this.grid.length + rows);
  
  let j = 0;
  
  for (...) {
    parts[j++] = this.grid[i];
  
    if (...) parts[j++] = "\n";
  }
  
  return parts.join("");
  */
  private generateBoardContent(): string {
    const { columnCount, rowCount } = this.boardSize;
    let content = "";
    const arrayLength = columnCount * rowCount;
    const colLength = columnCount;
    let colCount = 0;

    for (let i = 0; i < arrayLength; i++) {
      content += this.grid[i];

      colCount++;
      if (colCount === colLength) {
        content += "\n";
        colCount = 0;
      }
    }
    return content;
  }

  public render(drawableElements: GameVisitable[], context: RenderContext): RenderResult {
    this.reset(context.elapsedTime);

    for (const i of drawableElements) i.accept(this);

    return {
      board: this.generateBoardContent(),
      stats: this.statsContent + "\n\n" + this.snakeEffectContent,
    }
  }
}
