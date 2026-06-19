import type { BoardSize, CollisionConfig, GameConfig } from "./GameConfig";
import type { GameContext } from "./GameContext";
import { Snake } from "./snake/Snake";
import { Item } from "./items/Item";
import { Direction, DirectionMap } from "../shared/direction";
import { PointToStr, type Point } from "../shared/point";
import { Stats } from "./Stats";
import { CollisionResult } from "./collision.types";
import { ItemFactory } from "./items/ItemFactory";
import { ItemCategory } from "./items/item.types";
import type { GameVisitable } from "../rendering/GameVisitor";

export class GameState {
  private snake: Snake;
  private items: Map<string, Item>;
  private stats: Stats;
  private itemFactory: ItemFactory;
  private board: BoardSize;
  private collision: CollisionConfig;
  private defaultSnakeLength: number;

  private isGameOver: boolean = false;
  private gameOverMessage?: string;
  private directionBuffer: Direction[];

  constructor(config: GameConfig) {
    this.directionBuffer = [];
    this.items = new Map();
    this.stats = new Stats();
    this.itemFactory = new ItemFactory();

    const { board, collision, initialSnakeLength } = config;
    this.board = board;
    this.collision = collision;
    this.defaultSnakeLength = initialSnakeLength;

    this.snake = this.createDefaultSnake();
    this.createDefaultItem();
  }

  set NextDirection(key: string) {
    const direction = DirectionMap[key];
    if (this.isGameOver || direction === undefined) return;
    this.directionBuffer.unshift(direction);
  }

  get Snake() { return this.snake; }
  get Items() { return this.items; }
  get Stats() { return this.stats; }
  get IsGameOver(): boolean { return this.isGameOver; }
  get GameOverMessage(): string | undefined { return this.gameOverMessage; }

  get DrawableElements(): GameVisitable[] {
    return [
      this.snake,
      ...this.items.values(),
      this.stats
    ];
  }

  public reset(): void {
    this.isGameOver = false;
    this.directionBuffer = [];
    this.items = new Map();
    this.stats = new Stats();
    this.itemFactory = new ItemFactory();
    this.gameOverMessage = "";
    this.snake = this.createDefaultSnake();
    this.createDefaultItem();
  }

  public endGame(message: string): void {
    this.isGameOver = true;
    this.gameOverMessage = message;
  }

  private createDefaultSnake(): Snake {
    const { columnCount, rowCount } = this.board;
    const centerX = Math.floor(columnCount / 2) + Math.floor(this.defaultSnakeLength / 2);
    const centerY = Math.floor(rowCount / 2);

    return new Snake({
      initPosition: { x: centerX, y: centerY },
      length: this.defaultSnakeLength
    });
  }

  private createDefaultItem(): void {
    const { columnCount, rowCount } = this.board;
    let point: Point;

    do {
      const randomX = Math.floor(Math.random() * columnCount);
      const randomY = Math.floor(Math.random() * rowCount);

      point = { x: randomX, y: randomY };
    } while (this.snake.hasPointOccuped(point));

    this.items.set(PointToStr(point), this.itemFactory.createFood(point));
  }

  private calculateFreeCells(): Point[] {
    const freeCells: Point[] = [];
    const { columnCount, rowCount } = this.board;

    for (let y = 0; y < rowCount; y++) {
      for (let x = 0; x < columnCount; x++) {
        const point = { x, y };

        if (this.snake.hasPointOccuped(point)) continue;
        if (this.items.has(PointToStr(point))) continue;

        freeCells.push(point);
      }
    }
    return freeCells;
  }

  private hasPowerUpItem(): boolean {
    for (const item of this.items.values()) {
      if (item.hasCategory(ItemCategory.PowerUp)) {
        return true;
      }
    }
    return false;
  }

  public generateItem(context: GameContext): void {
    const freeCells = this.calculateFreeCells();
    const { columnCount, rowCount } = this.board;
    const totalCells = columnCount * rowCount;

    if (freeCells.length === 0 && this.snake.Size >= totalCells) {
      this.endGame("You win");
      return;
    }

    const amount = Math.min(2, freeCells.length);

    for (let i = 0; i < amount; i++) {
      const index = Math.floor(Math.random() * freeCells.length);
      const point = freeCells.splice(index, 1)[0];

      if (!point) continue;

      const item =
        i === 0
          ? this.itemFactory.createFood(point)
          : this.itemFactory.createRandom(point, context.elapsedTime);
      if (item.hasCategory(ItemCategory.PowerUp) && this.hasPowerUpItem()) {
        continue;
      }
      this.items.set(PointToStr(point), item);
    }
  }

  private tryToKillSnake(message: string): boolean {
    if (this.snake.tryToKill()) {
      this.endGame(message);
      return true;
    }
    return false;
  }

  private isOutOfBounds(): boolean {
    const { columnCount, rowCount } = this.board;
    const { x, y } = this.snake.Head.point;

    return x < 0 || x >= columnCount || y < 0 || y >= rowCount;
  }

  private handleItemCollision(context: GameContext): void {
    const found = this.items.get(PointToStr(this.snake.Head.point));
    if (!found) return;
    const result = found.onCollide(this, context);
    if (result === CollisionResult.Consume) {
      this.items.delete(PointToStr(found.Point));
    }
  }

  public update(context: GameContext): void {
    if (this.isGameOver) return;

    const direction = this.directionBuffer.pop();
    if (direction !== undefined) this.snake.Direction = direction;
    this.snake.update(context);

    // Handle snake self collision
    if (this.collision.self && this.snake.wouldCollideWithSelf()) {
      if (this.tryToKillSnake("You collided with your body!")) {
        return;
      }
    }

    // Handle border collision
    if (this.isOutOfBounds()) {
      if (
        this.collision.border &&
        this.tryToKillSnake("You collided with the border!")
      ) {
        return;
      }
      const { columnCount, rowCount } = this.board;
      this.snake.wrap(columnCount - 1, rowCount - 1);
    }

    // Handle item collision
    this.handleItemCollision(context);
  }
}
