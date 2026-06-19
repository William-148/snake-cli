import blessed from 'neo-blessed';
import { CLIRendererVisitor } from "./rendering/CLIRendererVisitor";
import { KeyListenerManager } from "./ui/KeyListenerManager";
import { MainBoardGameUI } from "./ui/MainBoardGameUI";
import { GameState } from "./game/GameState";
import type { SnakeTheme } from "./game/snake/snake.themes";
import type { SnakeGameConfig } from './SnakeGameConfig';

export class GameController {
  private currentSpeedMultiplier: number = 1;
  private elapsedTime: number = 0;
  private lastTickTime: number = Date.now();
  private isPaused: boolean = false;

  private boardKeyManager: KeyListenerManager;
  private gameState: GameState;
  private boardUi: MainBoardGameUI;
  private renderer: CLIRendererVisitor;
  private readonly baseSpeed: number;
  private onExitHandler?: () => void;
  private loopTimeoutId?: NodeJS.Timeout;

  constructor(snakeTheme: SnakeTheme, screen: blessed.Widgets.Screen, config: SnakeGameConfig) {
    this.baseSpeed = config.game.initialSpeed;
    this.gameState = new GameState(config.game);
    this.renderer = new CLIRendererVisitor(
      config.render.cellCharWidth,
      config.game.board
    );
    this.renderer.SnakeTheme = snakeTheme;
    this.boardUi = new MainBoardGameUI(screen, config.game.board, config.render);
    this.boardKeyManager = new KeyListenerManager(this.boardUi.BoardElement);

    this.registerControls();
  }

  private registerControls(): void {
    this.boardKeyManager.register(["up", "down", "left", "right"], (_, key) => {
      this.gameState.NextDirection = key.name;
    });

    this.boardKeyManager.register(["p", "P"], (_, __) => {
      if (this.gameState.IsGameOver) return;

      if (this.isPaused) this.resumeFromPause();
      else this.pause();
    });

    this.boardKeyManager.register(["r", "R"], (_, __) => {
      this.restart();
    });

    this.boardKeyManager.register(["x", "X"], (_, __) => {
      this.onExitHandler?.();
    });
  }

  public onExit(callback: () => void) {
    this.onExitHandler = callback;
    return this;
  }

  private resetRuntimeState(): void {
    this.currentSpeedMultiplier = 1;
    this.elapsedTime = 0;
    this.lastTickTime = Date.now();
    this.isPaused = false;
  }

  private isLoopRunning(): boolean { return this.loopTimeoutId !== undefined; }

  private stopGameLoop(): void {
    if (!this.loopTimeoutId) return;

    clearTimeout(this.loopTimeoutId);
    this.loopTimeoutId = undefined;
  }

  private updateElapsedTime(): void {
    const now = Date.now();
    this.elapsedTime += now - this.lastTickTime;
    this.lastTickTime = now;
  }

  private pause(): void {
    this.isPaused = true;
    this.stopGameLoop();

    this.boardUi.showOverlay({
      title: "Paused",
      footer: "[P] resume",
    });
  }

  private finishGame(): void {
    this.stopGameLoop();

    this.boardUi.showOverlay({
      title: "Game Over!",
      content: this.gameState.GameOverMessage,
      footer: "[R] restart  [X] exit",
      type: "error",
    });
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

    this.currentSpeedMultiplier = this.gameState.Snake.SpeedMultiplier;

    this.render();
  }

  private startGameLoop(): void {
    if (this.isLoopRunning()) return;

    const loop = () => {
      this.update();

      if (this.gameState.IsGameOver) return this.finishGame();

      this.loopTimeoutId = setTimeout(
        loop,
        this.baseSpeed * this.currentSpeedMultiplier
      );
    };

    this.loopTimeoutId = setTimeout(loop, 0);
  }

  private resumeFromPause(): void {
    if (!this.isPaused) return;
    if (this.gameState.IsGameOver) return;

    this.isPaused = false;
    this.lastTickTime = Date.now();

    this.boardUi.hideOverlay();
    this.startGameLoop();
  }

  private restart(): void {
    if (this.isPaused) return;

    this.stopGameLoop();
    this.resetRuntimeState();
    this.boardUi.hideOverlay();
    this.gameState.reset();
    this.startGameLoop();
  }

  public start(): void {
    this.lastTickTime = Date.now();
    this.startGameLoop();
  }

  public destroy(): void {
    this.stopGameLoop();

    this.boardUi.close();
    this.boardKeyManager.unregisterAll();
    this.gameState.endGame("Close Game");
  }

}
