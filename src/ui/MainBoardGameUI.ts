import blessed from 'neo-blessed';
import type { Size } from '../shared/size';
import { calculateMainBoardLayout } from './MainBoardGameUI.layout';
import type { MessageType } from './ui.constants';
import type { RenderingConfig } from '../SnakeGameConfig';
import type { BoardSize } from '../game/GameConfig';

type OverlayOptions = {
  title?: string;
  content?: string;
  footer?: string;
  type?: MessageType;
}

type MessageColors = {
  border: string;
  title: string;
  footer: string;
}

const MessageTypeColors: Record<MessageType, MessageColors> = {
  info: { border: 'cyan', title: 'blue', footer: 'cyan' },
  warning: { border: 'magenta', title: 'magenta', footer: 'gray' },
  error: { border: 'red', title: 'red', footer: 'cyan' },
  success: { border: 'green', title: 'green', footer: 'red' },
}

export class MainBoardGameUI {
  private screenContainer: blessed.Widgets.BoxElement;
  private boardView: blessed.Widgets.BoxElement;
  private statsView: blessed.Widgets.BoxElement;
  private overlay: blessed.Widgets.BoxElement | null = null;

  constructor(
    boardSize: BoardSize,
    renderConfig: RenderingConfig,
    private screen: blessed.Widgets.Screen
  ) {
    const layout = calculateMainBoardLayout(boardSize, renderConfig);
    this.screenContainer = this.createScreenContainer(layout.container);
    this.boardView = this.createBoardView(layout.boardView);
    this.statsView = this.createStatsView(
      layout.boardView.width,
      layout.statsView
    );
    this.screen.append(this.screenContainer);
  }

  get boardElement() { return this.boardView; }

  update(): void { this.screen.render(); }

  close(): void {
    this.screen.remove(this.screenContainer);
    this.screen.render();
  }

  addBoardContent(content: string): void {
    this.boardView.setContent(content);
  }

  addStatsContent(content: string): void {
    this.statsView.setContent(content);
  }

  hideOverlay(): void {
    if (!this.overlay) return;
    this.screenContainer.remove(this.overlay);
    this.overlay = null;
    this.screen.render();
  }

  private createScreenContainer(containerSize: Size): blessed.Widgets.BoxElement {
    const { width, height } = containerSize;

    return blessed.box({
      top: 'center',
      left: 'center',
      width,
      height
    });
  }

  private createStatsView(boardViewWidth: number, statsViewSize: Size): blessed.Widgets.BoxElement {
    const { width, height } = statsViewSize;

    return blessed.box({
      parent: this.screenContainer,
      top: 0,
      left: boardViewWidth,
      width,
      height,
      border: { type: 'bg' },
      tags: true,
      // style: {
      //   border: { bg: 'gray' }
      // },
    });
  }

  private createBoardView(boardViewSize: Size): blessed.Widgets.BoxElement {
    const { width, height } = boardViewSize;

    return blessed.box({
      parent: this.screenContainer,
      top: 0,
      left: 0,
      width,
      height,
      fullUnicode: true,
      tags: true,
      border: { type: 'bg', ch: 'X' },
      style: {
        fg: 'white',
        border: { bg: 'gray' }
      }
    });
  }

  private generateMessageOverlay(options: OverlayOptions, colors: MessageColors): string {
    const title = options.title
      ? `{bold}{${colors.title}-fg}${options.title}{/${colors.title}-fg}{/bold}\n\n`
      : "";
    const footer = options.footer
      ? `\n\n{${colors.footer}-fg}${options.footer}{/${colors.footer}-fg}`
      : "";

    return title + (options.content ?? "") + footer;
  }

  public showOverlay(options: OverlayOptions): void {
    if (this.overlay) this.screenContainer.remove(this.overlay);
    const colors = MessageTypeColors[options.type ?? 'info'];

    this.overlay = blessed.box({
      parent: this.screenContainer,
      top: 'center',
      left: 'center',
      width: 40,
      height: 9,
      content: this.generateMessageOverlay(options, colors),
      align: 'center',
      valign: 'middle',
      border: { type: 'line' },
      style: { border: { fg: colors.border } },
      tags: true
    });

    this.screen.render();
  }

}
