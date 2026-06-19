import { DefaultSnakeTheme, type SnakeTheme } from "./game/snake/snake.themes";
import { MainMenu } from "./ui/MainMenu";
import { Screen } from "./ui/screen";
import { GameController } from "./GameController";
import { type GameConfig } from "./game/GameConfig";
import { ThemeSelectorController } from "./ThemeSelectorController";
import { DefaultSnakeGameConfig, type SnakeGameConfig } from "./SnakeGameConfig";

export class SnakeGame {
  private config: SnakeGameConfig;
  private mainMenu: MainMenu;
  private selectedTheme: SnakeTheme = DefaultSnakeTheme;
  private themeSelector?: ThemeSelectorController;

  constructor() {
    this.config = { ...DefaultSnakeGameConfig }
    this.mainMenu = new MainMenu(
      ["Start Game", "Select Snake Theme", "Exit"],
      Screen
    );
    this.registerMenuEvents();
  }

  private registerMenuEvents(): void {
    this.mainMenu.onSelect((_, index) => {
      switch (index) {
        case 0: return this.initGame();
        case 1: return this.initThemeSelectorMenu();
        default: return process.exit(0);
      }
    });
  }

  private initGame(): void {
    this.mainMenu.hide();
    const game = new GameController(this.selectedTheme, Screen, this.config);
    game.onExit(() => {
      game.destroy();
      this.mainMenu.show();
    }).start();
  }

  private getThemeSelector(): ThemeSelectorController {
    if (this.themeSelector) return this.themeSelector;
    this.themeSelector = new ThemeSelectorController(this.config.render, Screen)
      .onSelect((selected) => {
        this.themeSelector?.close();
        this.selectedTheme = selected;
        this.mainMenu.show();
      })
      .onCancel(() => {
        this.themeSelector?.close();
        this.mainMenu.show();
      });

    return this.themeSelector;
  }

  private initThemeSelectorMenu(): void {
    this.mainMenu.hide();
    const themeSelector = this.getThemeSelector();
    themeSelector.startMenu(this.selectedTheme);
  }

  public start(): void {
    this.mainMenu.show();
  }
}
