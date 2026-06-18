import type { Size } from "../shared/size";

export type ThemeSelectorLayoutConfig = {
  panelsContentHeight: number;
  listContentWidth: number;
  previewContentWidth: number;
}

export type LayoutSizes = {
  container: Size;
  list: Size;
  preview: Size;
};

const BOX_BORDER_SIZE = 2; // Add to elements that have borders

export function calculateLayoutSizes(c: ThemeSelectorLayoutConfig): LayoutSizes {
  const list: Size = {
    width: c.listContentWidth + BOX_BORDER_SIZE,
    height: c.panelsContentHeight + BOX_BORDER_SIZE
  }
  const preview: Size = {
    width: c.previewContentWidth + BOX_BORDER_SIZE,
    height: c.panelsContentHeight + BOX_BORDER_SIZE
  }
  const container: Size = {
    width: list.width + preview.width + BOX_BORDER_SIZE,
    height: Math.max(list.height, preview.height) + BOX_BORDER_SIZE
  }

  return { container, list, preview };
}

