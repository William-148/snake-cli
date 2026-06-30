import { type Point } from "../../shared/point";
import { type BoardSize } from "../../game/GameConfig";
import type { GameVisitable, GameVisitor } from "../../game/GameVisitor";
import { type Snake } from "../../game/snake/Snake";
import { type Item } from "../../game/items/Item";
import { EffectType, type ActiveEffectInfo } from "../../game/effect.types";
import { Stats } from "../../game/Stats";
import { type SnakeTheme } from "../snake.themes";

type RenderContext = { elapsedTime: number; };
export type RenderResult = { board: string; stats: string; };

function addColor(target: string, color: string) {
  return `{${color}-fg}${target}{/${color}-fg}`;
}

const SnakeColors = ["yellow", "red", "cyan", "green"];
function getSnakeColor(s: Snake): string {
  return s.hasEffect(EffectType.Star)
    ? SnakeColors[Math.floor(performance.now() / 100) % SnakeColors.length]!
    : "blue";
}

export class GameViewCLIRenderer implements GameVisitor {
  private buffer: string[] = [];
  private elapsedTime: number = 0;
  private statsContent: string = "";
  private snakeEffectContent: string = "";
  private readonly emptyChar: string;

  constructor(
    private readonly snakeTheme: SnakeTheme,
    private readonly cellCharWidth: number,
    private readonly boardSize: BoardSize
  ) {
    this.emptyChar = " ".padEnd(this.cellCharWidth, " ");
  }

  private initBuffer() {
    const { columnCount, rowCount } = this.boardSize;
    return new Array(columnCount * rowCount);
  }

  private reset(elapsedTime: number): void {
    this.buffer = this.initBuffer();
    this.statsContent = "";
    this.snakeEffectContent = "";
    this.elapsedTime = elapsedTime;
  }

  private isOutOfBounds(x: number, y: number): boolean {
    const { columnCount, rowCount } = this.boardSize;
    return y < 0 || y >= rowCount || x < 0 || x >= columnCount;
  }

  private formatChar(char: string, color: string): string {
    if (char.length === this.cellCharWidth) {
      return addColor(char, color);
    }
    else if (char.length > this.cellCharWidth) {
      return addColor(char.slice(0, this.cellCharWidth), color)
    }

    return addColor(char.padEnd(this.cellCharWidth, " "), color)
  }

  private write(point: Point, value: string) {
    const { x, y } = point;

    if (this.isOutOfBounds(x, y)) return;

    const index = y * this.boardSize.columnCount + x;
    this.buffer[index] = value;
  }

  private setSnakeEffect(effect: ActiveEffectInfo | null): void {
    if (!effect) return;
    const { color, symbol, remainingSeconds } = effect;
    this.snakeEffectContent = `${addColor(symbol, color)} ${remainingSeconds}s`;
  }

  visitSnake(s: Snake): void {
    const { head, body } = this.snakeTheme;
    const snakeColor = getSnakeColor(s);

    for (const { point, direction } of s.body) {
      this.write(point, this.formatChar(body[direction], snakeColor));
    }

    const { point, direction } = s.head;
    this.write(point, this.formatChar(head[direction], snakeColor));

    this.setSnakeEffect(s.getActiveEffectInfo(this.elapsedTime));
  }

  visitItem(i: Item): void {
    const { symbol, color } = i.getAppearance(this.elapsedTime);
    this.write(i.point, this.formatChar(symbol, color))
  }

  visitStats(s: Stats): void {
    let stats = '{green-fg}Stats{/green-fg}\n';
    for (const value of s.items) {
      stats += `${addColor(value.symbol, value.color)} ${value.count} \n`;
    }
    this.statsContent = stats;
  }

  private renderBoard(): string {
    const { columnCount, rowCount } = this.boardSize;
    const parts: string[] = new Array(this.buffer.length + rowCount);

    for (let i = 0, j = 0; i < this.buffer.length; i++) {
      parts[j++] = this.buffer[i] ?? this.emptyChar;

      if ((i + 1) % columnCount === 0) {
        parts[j++] = "\n";
      }
    }

    return parts.join("");
  }

  public render(drawableElements: GameVisitable[], context: RenderContext): RenderResult {
    this.reset(context.elapsedTime);

    for (const i of drawableElements) i.accept(this);

    return {
      board: this.renderBoard(),
      stats: this.statsContent + "\n\n" + this.snakeEffectContent,
    }
  }
}
