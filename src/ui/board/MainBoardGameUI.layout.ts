import type { Size } from '../../shared/size';
import type { BoardSize } from '../../game/GameConfig';
import type { RenderingConfig } from '../../SnakeGameConfig';
import { BOX_BORDER_SIZE } from '../ui.constants';

export type MainBoardLayout = {
  container: Size;
  boardView: Size;
  statsView: Size;
}

export function calculateMainBoardLayout(boardSize: BoardSize, renderConfig: RenderingConfig): MainBoardLayout {
  const { columnCount, rowCount } = boardSize;
  const { cellCharWidth } = renderConfig;

  const sharedHeight = rowCount + BOX_BORDER_SIZE;

  const boardView: Size = {
    width: (columnCount * cellCharWidth) + BOX_BORDER_SIZE,
    height: sharedHeight
  }

  const statsView: Size = {
    width: 12,
    height: sharedHeight
  }

  const container: Size = {
    width: boardView.width + statsView.width,
    height: sharedHeight
  }

  return { container, boardView, statsView };
}
