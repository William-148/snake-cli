import blessed from 'neo-blessed';
import { Direction } from './shared/direction';
import { type SnakeTheme } from "./ui/snake.themes";
import { GameViewCLIRenderer } from './ui/renderer/GameViewCLIRenderer';
import { KeyListenerManager } from './ui/KeyListenerManager';
import { MainBoardGameUI } from './ui/board/MainBoardGameUI';
import { GameController, type GameTickEvent } from "./game/GameController";
import { type SnakeGameConfig } from "./SnakeGameConfig";

const MOVEMENT_KEYS = ["up", "down", "left", "right"];
export const KeyToDirection: Record<string, Direction> = {
  up: Direction.Up,
  down: Direction.Down,
  left: Direction.Left,
  right: Direction.Right,
};

export type GameRunnerOptions = {
  snakeTheme: SnakeTheme;
  screen: blessed.Widgets.Screen;
  config: SnakeGameConfig;
}

export class GameRunner {
  private boardUi: MainBoardGameUI;
  private boardKeyManager: KeyListenerManager;
  private gameController: GameController;
  private renderer: GameViewCLIRenderer;

  private onExitHandler?: () => void;

  constructor({ snakeTheme, screen, config }: GameRunnerOptions) {
    const { game, render } = config;

    this.boardUi = new MainBoardGameUI(game.boardSize, render, screen);
    this.boardKeyManager = new KeyListenerManager(this.boardUi.boardElement);

    this.renderer = new GameViewCLIRenderer(snakeTheme, render.cellCharWidth, game.boardSize);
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
    this.boardKeyManager.register(MOVEMENT_KEYS, (_, key) => {
      const direction = KeyToDirection[key.name];
      if (direction !== undefined) {
        this.gameController.addMovement(direction);
      }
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
    const renderedContent = this.renderer.render(
      drawableElements,
      { elapsedTime }
    );
    this.boardUi.addContent(renderedContent);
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
