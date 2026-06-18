export enum ItemId {
  Food,
  Wall,
  Star,
  Slow,
  SpeedBoost,
}

export enum ItemCategory {
  Food,
  Obstacle,
  PowerUp,
}

export const ItemCategoryMap: Record<ItemId, ItemCategory> = {
  [ItemId.Food]: ItemCategory.Food,
  [ItemId.Wall]: ItemCategory.Obstacle,
  [ItemId.Star]: ItemCategory.PowerUp,
  [ItemId.Slow]: ItemCategory.PowerUp,
  [ItemId.SpeedBoost]: ItemCategory.PowerUp,
};

export type ItemAppearance = {
  symbol: string;
  color: string;
};

export const Colors = ["yellow", "magenta", "cyan", "green", "red"];
