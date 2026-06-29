import { Direction } from "../shared/direction";
import { Snake } from "./snake/Snake";
import { ItemManager } from "./items/ItemManager";
import { type GameSystem, createGameSystems } from "./systems";
import type { GameConfig } from "./GameConfig";
import { type GameVisitable } from "./GameVisitor";
import type { GameContext } from "./GameContext";
import { Stats } from "./Stats";
import { Board } from "./Board";

export class GameState {
  public readonly board: Board;
  public snake: Snake;
  public readonly itemManager: ItemManager;
  public readonly systems: GameSystem[];
  public readonly stats: Stats;
  private initSnakeLength: number;

  private _isGameOver: boolean = false;
  private pendingDirections: Direction[] = [];
  private _gameOverMessage?: string;

  constructor(config: GameConfig) {
    const { boardSize, collision, initialSnakeLength } = config;
    this.initSnakeLength = initialSnakeLength;
    this.board = new Board(boardSize);
    this.stats = new Stats();

    this.itemManager = this.createItemManager();
    this.snake = this.createSnake();
    this.systems = createGameSystems(collision);

    this.spawnFood();
  }

  get isGameOver(): boolean { return this._isGameOver; }
  get gameOverMessage(): string | undefined { return this._gameOverMessage; }
  get drawables(): GameVisitable[] {
    return [
      this.snake,
      ...this.itemManager.items,
      this.stats
    ];
  }

  public reset(): void {
    this._isGameOver = false;
    this.pendingDirections.length = 0;
    this.board.reset();
    this.stats.clear();
    this.itemManager.clear();
    this._gameOverMessage = "";
    this.snake = this.createSnake();
    this.spawnFood();
  }

  public enqueueDirection(direction: Direction) {
    if (this._isGameOver) return;
    this.pendingDirections.unshift(direction);
  }

  public endGame(message: string): void {
    this._isGameOver = true;
    this._gameOverMessage = message;
  }

  private createSnake(): Snake {
    const center = this.board.center;
    const halfInitialLength = Math.floor(this.initSnakeLength / 2);

    const snake = new Snake({
      initPosition: {
        x: center.x + halfInitialLength,
        y: center.y
      },
      length: this.initSnakeLength
    })
      .on({
        headMoved: head => this.board.reserve(head),
        tailRemoved: tail => this.board.release(tail)
      });

    for (const point of snake.points()) {
      this.board.reserve(point);
    }

    return snake;
  }

  private createItemManager(): ItemManager {
    return new ItemManager()
      .on({
        add: point => this.board.reserve(point),
        remove: point => this.board.release(point)
      });
  }

  private spawnFood(): void {
    const point = this.board.getRandomFreeCell();
    if (!point) return;
    this.itemManager.spawnFood(point);
  }

  public spawnNextItems(context: GameContext): void {
    const foodPoint = this.board.getRandomFreeCell();
    if (foodPoint) this.itemManager.spawnFood(foodPoint);

    const specialPoint = this.board.getRandomFreeCell();
    if (specialPoint) this.itemManager.spawnSpecialItem(specialPoint, context);
  }

  public update(context: GameContext): void {
    if (this._isGameOver) return;

    const direction = this.pendingDirections.pop();
    if (direction !== undefined) this.snake.direction = direction;

    this.snake.update(context);

    for (const system of this.systems) {
      system(this, context);
      if (this.isGameOver) break;
    }

    // TODO: Check if the player won:
    // - The snake is alive
    // - The snake length is equal to cells count

  }
}
