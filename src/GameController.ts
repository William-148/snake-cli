import { CLIRendererVisitor } from "./rendering/CLIRendererVisitor";
import { KeyListenerManager } from "./ui/KeyListenerManager";
import { MainBoardGameUI } from "./ui/MainBoardGameUI";
import { GameState } from "./game/GameState";
import type { GameConfig } from "./game/GameConfig";
import type { SnakeTheme } from "./game/snake/snake.themes";

export class GameController {
  private currentSpeedMultiplier: number = 1;
  private elapsedTime: number = 0;
  private lastTickTime: number = Date.now();
  private isPaused: boolean = false;
  private isGameControllerActive: boolean = true;

  private keyManager: KeyListenerManager;
  private gameState: GameState;
  private boardUi: MainBoardGameUI;
  private renderer: CLIRendererVisitor;
  private readonly baseSpeed: number;
  private finishHandler?: () => void;

  constructor(snakeTheme: SnakeTheme, config: GameConfig) {
    this.baseSpeed = config.initialSpeed;
    this.gameState = new GameState(config);
    this.boardUi = new MainBoardGameUI(config);
    this.renderer = new CLIRendererVisitor(config);
    this.renderer.SnakeTheme = snakeTheme;
    this.keyManager = new KeyListenerManager();

    this.registerMovementControls();
    this.registerPauseControls();
    this.registerRestartControls();
    this.registerExitControls();
  }

  private registerMovementControls(): void {
    this.keyManager.register(["up", "down", "left", "right"], (_, key) => {
      this.gameState.NextDirection = key.name;
    });
  }

  private registerPauseControls(): void {
    this.keyManager.register(["p", "P"], (_, __) => {
      if (this.gameState.IsGameOver) return;
      if (this.isPaused) this.resume();
      else this.pause();
    });
  }

  private registerRestartControls(): void {
    this.keyManager.register(["r", "R"], (_, __) => {
      if (this.isPaused) return;
      this.boardUi.hideOverlay();
      this.restart();
    });
  }

  private registerExitControls(): void {
    this.keyManager.register(["x", "X"], (_, __) => {
      this.destroy();
      this.finishHandler?.();
    });
  }

  public onFinish(callback: () => void): void {
    this.finishHandler = callback;
  }

  private resetRuntimeState(): void {
    this.currentSpeedMultiplier = 1;
    this.elapsedTime = 0;
    this.lastTickTime = Date.now();
    this.isPaused = false;
  }

  private updateElapsedTime(): void {
    const now = Date.now();
    this.elapsedTime += now - this.lastTickTime;
    this.lastTickTime = now;
  }

  private pause(): void {
    this.isPaused = true;
    this.boardUi.showOverlay({
      title: "Paused",
      footer: "[P] resume",
    });
  }

  private showGameOver(): void {
    this.boardUi.showOverlay({
      title: "Game Over!",
      content: this.gameState.GameOverMessage,
      footer: "[R] restart  [X] exit",
      type: "error",
    });
  }

  private syncSpeedMultiplier(): void {
    const multiplier = this.gameState.Snake.SpeedMultiplier;

    if (this.currentSpeedMultiplier === multiplier) return;

    this.currentSpeedMultiplier = multiplier;
  }

  private render(): void {
    this.renderer.beginFrame(this.elapsedTime);
    this.gameState.DrawableElements.forEach(
      i => i.accept(this.renderer)
    );
    const { board, stats } = this.renderer.render();

    this.boardUi.addBoardContent(board);
    this.boardUi.addStatsContent(stats);
    this.boardUi.update();
  }

  private update(): void {
    this.updateElapsedTime();

    this.gameState.update({ elapsedTime: this.elapsedTime });

    this.render();

    this.syncSpeedMultiplier();
  }

  private startGameLoop(): void {
    const loop = () => {
      if (this.isPaused || !this.isGameControllerActive) return;

      this.update();

      if (this.gameState.IsGameOver) return this.showGameOver();

      setTimeout(loop, this.baseSpeed * this.currentSpeedMultiplier);
    };

    loop();
  }

  private resume(): void {
    if (this.gameState.IsGameOver) return;

    this.isPaused = false;
    this.lastTickTime = Date.now();

    this.boardUi.hideOverlay();
    this.startGameLoop();
  }

  private restart(): void {
    const shouldRestartLoop = this.gameState.IsGameOver;

    this.resetRuntimeState();
    this.gameState.reset();

    if (shouldRestartLoop) this.startGameLoop();
  }

  public start(): void {
    this.lastTickTime = Date.now();

    this.startGameLoop();
  }

  public destroy(): void {
    this.isGameControllerActive = false;

    this.boardUi.close();
    this.keyManager.unregisterAll();
    this.gameState.endGame("Close Game");
  }

}
