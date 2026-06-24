import blessed from 'neo-blessed';
import type { Size } from '../../shared/size';
import type { RenderingConfig } from '../../SnakeGameConfig';
import type { BoardSize } from '../../game/GameConfig';
import { calculateMainBoardLayout } from './MainBoardGameUI.layout';
import { createOverlay, type OverlayOptions } from './OverlayUI';
import type { RenderResult } from '../renderer/GameViewCLIRenderer';

const OVERLAY_SIZE = { width: 40, height: 9 }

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

  addContent({ board, stats }: RenderResult): void {
    this.boardView.setContent(board);
    this.statsView.setContent(stats);
  }

  public showOverlay(options: OverlayOptions): void {
    if (this.overlay) this.screenContainer.remove(this.overlay);
    this.overlay = createOverlay(
      OVERLAY_SIZE,
      this.screenContainer,
      options
    );

    this.screen.render();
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
      border: { type: 'bg', ch: '▒' },
      style: {
        fg: 'white',
        border: { fg: 'gray' }
      }
    });
  }

}
