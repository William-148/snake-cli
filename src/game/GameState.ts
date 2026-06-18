import type { GameConfig } from "./GameConfig";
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
  private config: GameConfig;

  private isGameOver: boolean = false;
  private gameOverMessage?: string;
  private directionBuffer: Direction[];

  constructor(config: GameConfig) {
    this.config = config;
    this.directionBuffer = [];
    this.items = new Map();
    this.stats = new Stats();
    this.itemFactory = new ItemFactory();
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
    const { width, height, initialSnakeLength } = this.config;

    return new Snake({
      initPosition: {
        x: Math.floor(width / 2) + Math.floor(initialSnakeLength / 2),
        y: Math.floor(height / 2),
      },
      length: initialSnakeLength,
    });
  }

  private createDefaultItem(): void {
    const { width, height } = this.config;
    let point: Point;

    do {
      point = {
        x: Math.floor(Math.random() * width),
        y: Math.floor(Math.random() * height),
      };
    } while (this.snake.hasPointOccuped(point));

    this.items.set(PointToStr(point), this.itemFactory.createFood(point));
  }

  private calculateFreeCells(): Point[] {
    const freeCells: Point[] = [];

    for (let y = 0; y < this.config.height; y++) {
      for (let x = 0; x < this.config.width; x++) {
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

    if (
      freeCells.length === 0 &&
      this.snake.Size >= this.config.width * this.config.height
    ) {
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

  private checkBorderCollision(): boolean {
    const { width, height } = this.config;
    const { x, y } = this.snake.Head.point;

    return x < 0 || x >= width || y < 0 || y >= height;
  }

  private checkItemCollision(context: GameContext): void {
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
    if (this.config.checkSelfCollision && this.snake.wouldCollideWithSelf()) {
      if (this.tryToKillSnake("You collided with your body!")) {
        return;
      }
    }

    // Handle border collision
    if (this.checkBorderCollision()) {
      if (
        this.config.checkBorderCollision &&
        this.tryToKillSnake("You collided with the border!")
      ) {
        return;
      }
      const { width, height } = this.config;
      this.snake.wrap(width - 1, height - 1);
    }

    // Handle item collision
    this.checkItemCollision(context);
  }
}
