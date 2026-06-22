import blessed from 'neo-blessed';
import { type SnakeTheme } from "./game/snake/snake.themes";
import { CLIRendererVisitor } from './rendering/CLIRendererVisitor';
import { KeyListenerManager } from './ui/KeyListenerManager';
import { MainBoardGameUI } from './ui/MainBoardGameUI';
import { GameController, type GameTickEvent } from "./GameController";
import { type SnakeGameConfig } from "./SnakeGameConfig";

export class GameSession {
  private boardUi: MainBoardGameUI;
  private boardKeyManager: KeyListenerManager;
  private gameController: GameController;
  private renderer: CLIRendererVisitor;

  private onExitHandler?: () => void;

  constructor(snakeTheme: SnakeTheme, screen: blessed.Widgets.Screen, config: SnakeGameConfig) {
    const { game, render } = config;

    this.boardUi = new MainBoardGameUI(game.board, render, screen);
    this.boardKeyManager = new KeyListenerManager(this.boardUi.boardElement);

    this.renderer = new CLIRendererVisitor(snakeTheme, render.cellCharWidth, game.board);
    this.gameController = new GameController(game)
      .on({
        gameTick: this.renderFrame.bind(this),
        gameOver: this.onGameOver.bind(this),
        pause: this.onPause.bind(this),
        resume: () => this.boardUi.hideOverlay(),
        reset: () => this.boardUi.hideOverlay()
      });

    this.registerControls();
  }

  private registerControls(): void {
    this.boardKeyManager.register(["up", "down", "left", "right"], (_, key) => {
      this.gameController.Movement = key.name;
    });

    this.boardKeyManager.register(["p", "P"], (_, __) => {
      this.gameController.togglePause();
    });

    this.boardKeyManager.register(["r", "R"], (_, __) => {
      this.gameController.reset();
    });

    this.boardKeyManager.register(["x", "X"], (_, __) => {
      this.onExitHandler?.();
    });
  }

  public onExit(callback: () => void) {
    this.onExitHandler = callback;
    return this;
  }

  private renderFrame({ elapsedTime, drawableElements }: GameTickEvent): void {
    const { board, stats } = this.renderer.render(
      drawableElements,
      { elapsedTime }
    );

    this.boardUi.addBoardContent(board);
    this.boardUi.addStatsContent(stats);
    this.boardUi.update();
  }

  private onGameOver(message: string): void {
    this.boardUi.showOverlay({
      title: "Game Over!",
      content: message,
      footer: "[R] restart  [X] exit",
      type: "error",
    });
  }

  private onPause(): void {
    this.boardUi.showOverlay({
      title: "Paused",
      footer: "[P] resume",
    });
  }

  public start(): void {
    this.gameController.start();
  }

  public destroy(): void {
    this.gameController.destroy();
    this.boardUi.close();
    this.boardKeyManager.unregisterAll();
  }

}
