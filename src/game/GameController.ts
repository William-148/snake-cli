import { type GameConfig } from "./GameConfig";
import { GameState } from "./GameState";
import { type GameVisitable } from './GameVisitor';
import type { Direction } from "../shared/direction";

export type GameTickEvent = {
  elapsedTime: number;
  drawableElements: GameVisitable[];
}

type GameControllerEvents = {
  gameTick?: (event: GameTickEvent) => void;
  gameOver?: (message: string) => void;
  pause?: () => void;
  resume?: () => void;
  reset?: () => void;
};

export class GameController {
  private readonly baseSpeed: number;
  private currentSpeedMultiplier: number = 1;
  private elapsedTime: number = 0;
  private lastTickTime: number = performance.now();
  private isPaused: boolean = false;

  private gameState: GameState;
  private loopTimeoutId?: NodeJS.Timeout;
  private handlers: GameControllerEvents;

  constructor(config: GameConfig) {
    this.baseSpeed = config.initialSpeed;
    this.gameState = new GameState(config);
    this.handlers = {};
  }

  private resetRuntimeState(): void {
    this.currentSpeedMultiplier = 1;
    this.elapsedTime = 0;
    this.lastTickTime = performance.now();
    this.isPaused = false;
  }

  public on(events: GameControllerEvents): this {
    Object.assign(this.handlers, events);
    return this;
  }

  public addMovement(direction: Direction) {
    this.gameState.enqueueDirection(direction);
  }

  private isLoopRunning(): boolean { return this.loopTimeoutId !== undefined; }

  private stopGameLoop(): void {
    if (!this.loopTimeoutId) return;

    clearTimeout(this.loopTimeoutId);
    this.loopTimeoutId = undefined;
  }

  private updateElapsedTime(): void {
    const now = performance.now();
    this.elapsedTime += now - this.lastTickTime;
    this.lastTickTime = now;
  }

  private finishGame(): void {
    this.stopGameLoop();
    this.handlers.gameOver?.(this.gameState.gameOverMessage ?? "");
  }

  private update(): void {
    this.updateElapsedTime();

    this.gameState.update({ elapsedTime: this.elapsedTime });

    this.currentSpeedMultiplier = this.gameState.snake.speedMultiplier;

    this.handlers.gameTick?.({
      elapsedTime: this.elapsedTime,
      drawableElements: this.gameState.drawableElements
    });
  }

  private startGameLoop(): void {
    if (this.isLoopRunning()) return;

    const loop = () => {
      this.update();

      if (this.gameState.isGameOver) return this.finishGame();

      this.loopTimeoutId = setTimeout(
        loop,
        this.baseSpeed * this.currentSpeedMultiplier
      );
    };

    this.loopTimeoutId = setTimeout(loop, 0);
  }

  private pause(): void {
    if (this.gameState.isGameOver) return;
    this.isPaused = true;
    this.stopGameLoop();
    this.handlers.pause?.();
  }

  private resume(): void {
    if (this.gameState.isGameOver) return;
    if (!this.isPaused) return;

    this.isPaused = false;
    this.lastTickTime = performance.now();

    this.handlers.resume?.();
    this.startGameLoop();
  }

  public togglePause(): void {
    if (this.isPaused) this.resume();
    else this.pause();
  }

  public reset(): void {
    if (this.isPaused) return;

    this.stopGameLoop();
    this.resetRuntimeState();
    this.gameState.reset();

    this.handlers.reset?.();
    this.startGameLoop();
  }

  public start(): void {
    this.lastTickTime = performance.now();
    this.startGameLoop();
  }

  public destroy(): void {
    this.stopGameLoop();
    this.gameState.endGame("Close Game");
  }

}
