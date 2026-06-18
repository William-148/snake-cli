import blessed from 'neo-blessed';

export interface BoardUIConfig {
  cellWidth: number;
  width: number;
  height: number;
}

type LayoutConfig = {
  boardWidth: number;
  boardHeight: number;
  sidebarWidth: number;
}

type OverlayOptions = {
  title?: string;
  content?: string;
  footer?: string;
  type?: 'info' | 'warning' | 'error' | 'success';
}

const OverlayColors = {
  info: { border: 'cyan', title: 'blue', footer: 'cyan' },
  warning: { border: 'magenta', title: 'magenta', footer: 'gray' },
  error: { border: 'red', title: 'red', footer: 'cyan' },
  success: { border: 'green', title: 'green', footer: 'red' },
}

export class MainBoardGameUI {
  private container: blessed.Widgets.BoxElement;
  private board: blessed.Widgets.BoxElement;
  private statsBox: blessed.Widgets.BoxElement;
  private overlay: blessed.Widgets.BoxElement | null = null;
  private config: BoardUIConfig;
  private layoutConfig: LayoutConfig;

  constructor(private screen: blessed.Widgets.Screen, config: BoardUIConfig) {
    this.config = config;
    this.layoutConfig = this.createLayoutConfig();
    this.container = this.createContainer();
    this.board = this.createBoard();
    this.statsBox = this.createStatsBox();
    this.screen.append(this.container);
  }

  get BoardElement() { return this.board; }

  update(): void { this.screen.render(); }

  close(): void {
    this.screen.remove(this.container);
    this.screen.render();
  }

  private createLayoutConfig(): LayoutConfig {
    return {
      boardWidth: this.config.width * this.config.cellWidth + 2,
      boardHeight: this.config.height + 2,
      sidebarWidth: 12
    }
  }

  private createContainer(): blessed.Widgets.BoxElement {
    const { boardWidth, boardHeight, sidebarWidth } = this.layoutConfig;

    return blessed.box({
      top: 'center',
      left: 'center',
      width: boardWidth + sidebarWidth + 1,
      height: boardHeight
    });
  }

  private createStatsBox(): blessed.Widgets.BoxElement {
    const { boardWidth, boardHeight, sidebarWidth } = this.layoutConfig;

    return blessed.box({
      parent: this.container,
      top: 0,
      left: boardWidth,
      width: sidebarWidth,
      height: boardHeight,
      border: { type: 'bg' },
      tags: true,
      // style: {
      //   border: { bg: 'gray' }
      // },
    });
  }

  private createBoard(): blessed.Widgets.BoxElement {
    const { boardWidth, boardHeight } = this.layoutConfig;

    return blessed.box({
      parent: this.container,
      top: 0,
      left: 0,
      width: boardWidth,
      height: boardHeight,
      fullUnicode: true,
      tags: true,
      border: { type: 'bg' },
      style: {
        fg: 'white',
        border: { bg: 'gray' }
      }
    });
  }

  showOverlay(options: OverlayOptions): void {
    if (this.overlay) this.container.remove(this.overlay);
    const colors = OverlayColors[options.type ?? 'info'];
    const title = options.title
      ? `{bold}{${colors.title}-fg}${options.title}{/${colors.title}-fg}{/bold}\n\n`
      : "";
    const footer = options.footer
      ? `\n\n{${colors.footer}-fg}${options.footer}{/${colors.footer}-fg}`
      : "";

    this.overlay = blessed.box({
      parent: this.container,
      top: 'center',
      left: 'center',
      width: 40,
      height: 9,
      content: title + (options.content ?? "") + footer,
      align: 'center',
      valign: 'middle',
      border: { type: 'line' },
      style: { border: { fg: colors.border } },
      tags: true
    });

    this.screen.render();
  }

  addBoardContent(content: string): void {
    this.board.setContent(content);
  }

  addStatsContent(content: string): void {
    this.statsBox.setContent(content);
  }

  hideOverlay(): void {
    if (this.overlay) {
      this.container.remove(this.overlay);
      this.overlay = null;
      this.screen.render();
    }
  }

}
