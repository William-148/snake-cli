import { Direction } from "../shared/direction";
import type { GameContext } from "./GameContext";
import type { CollisionConfig, GameConfig } from "./GameConfig";
import { Snake } from "./snake/Snake";
import { Stats } from "./Stats";
import { type GameVisitable } from "./GameVisitor";
import { ItemManager } from "./items/ItemManager";
import { Board } from "./Board";
import type { Point } from "../shared/point";

function takeRandom<T>(array: T[]): T | undefined {
  const index = Math.floor(Math.random() * array.length);
  return array.splice(index, 1)[0];
}

export class GameState {
  public snake: Snake;
  public readonly stats: Stats;
  public readonly itemManager: ItemManager;
  public readonly board: Board;
  private collision: CollisionConfig;
  private initSnakeLenght: number;

  private _isGameOver: boolean = false;
  private directionBuffer: Direction[] = [];
  private _gameOverMessage?: string;

  constructor(config: GameConfig) {
    this.stats = new Stats();
    this.itemManager = new ItemManager();

    const { boardSize, collision, initialSnakeLength } = config;
    this.board = new Board(boardSize);
    this.collision = collision;
    this.initSnakeLenght = initialSnakeLength;

    this.snake = this.createDefaultSnake();
    this.spawnFoodRandomly();
  }

  get isGameOver(): boolean { return this._isGameOver; }
  get gameOverMessage(): string | undefined { return this._gameOverMessage; }
  get drawableElements(): GameVisitable[] {
    return [
      this.snake,
      ...this.itemManager.items,
      this.stats
    ];
  }

  public reset(): void {
    this._isGameOver = false;
    this.directionBuffer = [];
    this.stats.clear();
    this.itemManager.clear();
    this._gameOverMessage = "";
    this.snake = this.createDefaultSnake();
    this.spawnFoodRandomly();
  }

  public enqueueDirection(direction: Direction) {
    if (this._isGameOver) return;
    this.directionBuffer.unshift(direction);
  }

  public endGame(message: string): void {
    this._isGameOver = true;
    this._gameOverMessage = message;
  }

  private createDefaultSnake(): Snake {
    const center = this.board.center;
    const snakeLengthCenter = Math.floor(this.initSnakeLenght / 2);

    return new Snake({
      initPosition: {
        x: center.x + snakeLengthCenter,
        y: center.y
      },
      length: this.initSnakeLenght
    });
  }

  private isOccupied(point: Point): boolean {
    return (
      this.snake.hasPointOccupied(point) ||
      this.itemManager.hasAt(point)
    );
  }

  private spawnFoodRandomly(): void {
    const point = takeRandom(this.board.filter(i => !this.isOccupied(i)));
    if (!point) return;
    this.itemManager.spawnFood(point);
  }

  public spawnItem(context: GameContext): void {
    const freeCells = this.board.filter(i => !this.isOccupied(i));

    const foodPoint = takeRandom(freeCells);
    if (foodPoint) this.itemManager.spawnFood(foodPoint);

    const specialPoint = takeRandom(freeCells);
    if (specialPoint) this.itemManager.spawnSpecialItem(specialPoint, context);
  }

  private handleSelfCollision(): void {
    if (!this.collision.self) return;
    if (this.snake.willCollideWithItself() && this.snake.tryToKill()) {
      this.endGame("You collided with your body!");
    }
  }

  private handleBorderCollision(): void {
    if (this.board.isInBounds(this.snake.head.point)) return;
    if (this.collision.border && this.snake.tryToKill()) {
      this.endGame("You collided with the border!");
      return;
    }

    this.snake.wrap(this.board.columnCount, this.board.rowCount);
  }

  private handleItemCollision(context: GameContext): void {
    const found = this.itemManager.getAt(this.snake.head.point);
    if (!found) return;
    found.onCollide(this, context);
  }

  public update(context: GameContext): void {
    if (this._isGameOver) return;

    const direction = this.directionBuffer.pop();
    if (direction !== undefined) this.snake.direction = direction;

    this.snake.update(context);

    this.handleSelfCollision();
    this.handleBorderCollision();
    this.handleItemCollision(context);
    // TODO: Check if the player won:
    // - The snake is alive
    // - The snake length is equal to cells count
  }
}
