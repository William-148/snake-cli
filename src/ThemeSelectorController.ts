import blessed from "neo-blessed";
import { SnakeThemes, type SnakeTheme } from "./ui/snake.themes";
import { SnakeThemePreviewRenderer } from "./ui/renderer/SnakeThemePreviewRenderer";
import { ThemeSelectorMenu } from "./ui/theme-selector/ThemeSelectorMenu";
import { type ThemeSelectorContentSize } from "./ui/theme-selector/ThemeSelectorMenu.layout";
import type { RenderingConfig } from "./SnakeGameConfig";

export const THEME_SELECTOR_LAYOUT: ThemeSelectorContentSize = {
  listContentWidth: 20,
  previewContentWidth: 50,
  contentSharedHeight: 15
};

const SNAKE_INITIAL_POSITION = { x: 11, y: 6 };

export class ThemeSelectorController {
  private themeSelectorMenu: ThemeSelectorMenu;
  private themePreview: SnakeThemePreviewRenderer;

  constructor(renderConfig: RenderingConfig, screen: blessed.Widgets.Screen) {
    this.themeSelectorMenu = new ThemeSelectorMenu({
      themes: SnakeThemes.map((i) => i.name),
      screen,
      themeSelectorContentSize: THEME_SELECTOR_LAYOUT,
    });

    this.themePreview = this.createThemePreview(renderConfig.cellCharWidth);

    this.registerFocusListener();
  }

  private createThemePreview(cellCharWidth: number): SnakeThemePreviewRenderer {
    return new SnakeThemePreviewRenderer({
      snakeInitPosition: SNAKE_INITIAL_POSITION,
      cellCharWidth,
      boardSize: {
        columnCount: THEME_SELECTOR_LAYOUT.previewContentWidth / cellCharWidth,
        rowCount: THEME_SELECTOR_LAYOUT.contentSharedHeight
      }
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
