import blessed from "neo-blessed";
import { SnakeThemes, type SnakeTheme } from "./game/snake/snake.themes";
import { CLISnakeThemePreview } from "./rendering/CLISnakeThemePreview";
import { ThemeSelectorMenu } from "./ui/ThemeSelectorMenu";
import { type ThemeSelectorLayoutConfig } from "./ui/theme-selector-menu.layout";

export const THEME_SELECTOR_LAYOUT: ThemeSelectorLayoutConfig = {
  panelsContentHeight: 15,
  listContentWidth: 20,
  previewContentWidth: 50
};

const SNAKE_INITIAL_POSITION = { x: 11, y: 9 };

export class ThemeSelectorController {
  private themeSelectorMenu: ThemeSelectorMenu;
  private themePreview: CLISnakeThemePreview;

  constructor(cellWidth: number, screen: blessed.Widgets.Screen) {
    this.themeSelectorMenu = new ThemeSelectorMenu({
      themes: SnakeThemes.map((i) => i.name),
      screen,
      themeSelectorLayoutConfig: THEME_SELECTOR_LAYOUT,
    });

    this.themePreview = this.createThemePreview(cellWidth);

    this.registerFocusListener();
  }

  private createThemePreview(cellWidth: number): CLISnakeThemePreview {
    return new CLISnakeThemePreview(SNAKE_INITIAL_POSITION, {
      cellWidth,
      width: THEME_SELECTOR_LAYOUT.previewContentWidth / cellWidth,
      height: THEME_SELECTOR_LAYOUT.panelsContentHeight,
    });
  }

  private updatePreview(theme: SnakeTheme): void {
    const board = this.themePreview.render(theme);
    this.themeSelectorMenu.setPreview(theme.name, board);
  }

  private registerFocusListener(): void {
    this.themeSelectorMenu.onFocus((_, index) => {
      const theme = SnakeThemes[index];
      if (theme) this.updatePreview(theme);
    });
  }

  public onSelect(callback: (selected: SnakeTheme) => void) {
    this.themeSelectorMenu.onSelect((_, index) => {
      const theme = SnakeThemes[index];
      if (theme) callback(theme);
    });
    return this;
  }

  public onCancel(callback: () => void) {
    this.themeSelectorMenu.onCancel(callback);
    return this;
  }

  public close(): void {
    this.themeSelectorMenu.close();
  }

  public startMenu(defaultSelectedTheme: SnakeTheme): void {
    this.themeSelectorMenu.selectListOption(defaultSelectedTheme.name);
    this.updatePreview(defaultSelectedTheme);
    this.themeSelectorMenu.show();
  }

}
