import blessed from "neo-blessed";

export class MainMenu {
  private container: blessed.Widgets.BoxElement;
  private menu: blessed.Widgets.ListElement;

  constructor(options: string[], private screen: blessed.Widgets.Screen) {
    this.container = blessed.box({
      top: "center",
      left: "center",
      width: 80,
      height: 20,
      border: "line",
    });

    this.menu = blessed.list({
      parent: this.container,
      top: "center",
      left: "center",
      align: "center",
      keys: true,
      mouse: true,
      items: options,
      style: {
        selected: {
          bg: "gray",
          fg: "cyan",
        },
      },
    });

    this.screen.append(this.container);
  }

  public onSelect(callback: (item: blessed.Widgets.BoxElement, index: number) => void) {
    this.menu.on("select", callback);
  }

  show() {
    this.container.show();
    this.menu.show();
    this.menu.focus();
    this.screen.render();
  }

  hide() {
    this.menu.hide();
    this.container.hide();
    this.screen.render();
  }
}
