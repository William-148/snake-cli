import type { Size } from "../../shared/size";
import { BOX_BORDER_SIZE } from "../ui.constants";

export type ThemeSelectorContentSize = {
  listContentWidth: number;
  previewContentWidth: number;
  /** Content height for all elements */
  contentSharedHeight: number;
}

export type ThemeSelectorLayout = {
  container: Size;
  list: Size;
  preview: Size;
};

export function calculateThemeSelectorLayout(size: ThemeSelectorContentSize): ThemeSelectorLayout {
  const { listContentWidth, previewContentWidth, contentSharedHeight } = size;

  const list: Size = {
    width: listContentWidth + BOX_BORDER_SIZE,
    height: contentSharedHeight + BOX_BORDER_SIZE
  }

  const preview: Size = {
    width: previewContentWidth + BOX_BORDER_SIZE,
    height: contentSharedHeight + BOX_BORDER_SIZE
  }

  const container: Size = {
    width: list.width + preview.width + BOX_BORDER_SIZE,
    height: Math.max(list.height, preview.height) + BOX_BORDER_SIZE
  }

  return { container, list, preview };
}
