import blessed from 'neo-blessed';
import { EventSource } from './base/EventSource';
import { Direction } from './shared/direction';
import { GameController, type GameTickEvent } from "./game/GameController";
import { type GameConfig } from './game/GameConfig';
import { type SnakeTheme } from "./ui/snake.themes";
import { GameViewCLIRenderer } from './ui/renderer/GameViewCLIRenderer';
import { KeyListenerManager } from './ui/KeyListenerManager';
import { MainBoardGameUI } from './ui/board/MainBoardGameUI';
import { type SnakeGameConfig } from "./SnakeGameConfig";

const MOVEMENT_KEYS = ["up", "down", "left", "right"];
export const KeyToDirection: Record<string, Direction> = {
  up: Direction.Up,
  down: Direction.Down,
  left: Direction.Left,
  right: Direction.Right,
};

type GameRunnerEvents = { exit: () => void; }

export type GameRunnerOptions = {
  snakeTheme: SnakeTheme;
  screen: blessed.Widgets.Screen;
  config: SnakeGameConfig;
}

export class GameRunner extends EventSource<GameRunnerEvents> {
  private boardUi: MainBoardGameUI;
  private boardKeyManager: KeyListenerManager;
  private gameController: GameController;
  private renderer: GameViewCLIRenderer;

  constructor({ snakeTheme, screen, config }: GameRunnerOptions) {
    super();
    const { game, render } = config;

    this.boardUi = new MainBoardGameUI(game.boardSize, render, screen);
    this.boardKeyManager = new KeyListenerManager(this.boardUi.boardElement);
    this.renderer = new GameViewCLIRenderer(snakeTheme, render.cellCharWidth, game.boardSize);

    this.gameController = this.createGameController(game);
    this.registerControls();
  }

  private createGameController(gameConfig: GameConfig): GameController {
    return new GameController(gameConfig)
      .on({
        gameTick: this.renderFrame.bind(this),
        gameOver: this.onGameOver.bind(this),
        pause: this.onPause.bind(this),
        resume: () => this.boardUi.hideOverlay(),
        reset: () => this.boardUi.hideOverlay()
      });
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
      this.handlers.exit?.();
    });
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
