import blessed from "neo-blessed";
import type { Size } from "../../shared/size";
import { calculateThemeSelectorLayout, type ThemeSelectorContentSize } from "./ThemeSelectorMenu.layout";

export type ThemeSelectorMenuOptions = {
  themes: string[];
  screen: blessed.Widgets.Screen;
  themeSelectorContentSize: ThemeSelectorContentSize;
}

export class ThemeSelectorMenu {
  private readonly themes: string[];
  private readonly screen: blessed.Widgets.Screen;

  private container: blessed.Widgets.BoxElement;
  private list: blessed.Widgets.ListElement;
  private previewPanel: blessed.Widgets.BoxElement;

  constructor(options: ThemeSelectorMenuOptions) {
    const { themes, screen, themeSelectorContentSize } = options;
    const layout = calculateThemeSelectorLayout(themeSelectorContentSize);

    this.themes = themes;
    this.screen = screen;

    this.container = this.createContainer(layout.container);
    this.list = this.createList(layout.list);
    this.previewPanel = this.createPreviewPanel(layout.list, layout.preview);
  }

  private createContainer(config: Size) {
    const { width, height } = config;
    return blessed.box({
      top: "center",
      left: "center",
      width,
      height,
      border: "bg",
      label: " Select Snake Theme ",
      style: { label: { fg: "red" } },
    });
  }

  private createList(config: Size) {
    const { width, height } = config;
    return blessed.list({
      parent: this.container,
      top: 0,
      left: 0,
      width,
      height,
      border: "bg",
      keys: true,
      mouse: true,
      items: this.themes,
      style: {
        selected: {
          bg: "gray",
          fg: "cyan",
        },
      },
    });
  }

  private createPreviewPanel(list: Size, preview: Size): blessed.Widgets.BoxElement {
    const { width, height } = preview;

    return blessed.box({
      parent: this.container,
      top: 0,
      left: list.width,
      width,
      height,
      label: "",
      content: "",
      border: {
        type: "bg",
        ch: "*"
      },
      tags: true,
      style: {
        border: { fg: "red" },
        label: { fg: "cyan" },
      },
    });
  }

  public selectListOption(option: string) {
    const index = this.themes.indexOf(option);
    this.list.select(index > 0 ? index : 0);
  }

  public setPreview(title: string, content: string): void {
    this.previewPanel.setLabel(` ${title} `);
    this.previewPanel.content = content;
  }

  public onSelect(callback: (item: blessed.Widgets.BoxElement, index: number) => void): void {
    this.list.on("select", callback);
  }

  public onFocus(callback: (item: blessed.Widgets.BoxElement, index: number) => void): void {
    this.list.on("select item", callback);
  }

  public onCancel(callback: () => void): void {
    this.list.key("escape", callback);
  }

  public show(): void {
    this.screen.append(this.container);
    this.list.focus();
    this.screen.render();
  }

  public close(): void {
    this.screen.remove(this.container);
    this.screen.render();
  }

}
