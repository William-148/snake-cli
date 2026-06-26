import type { Item } from "./items/Item";
import type { ItemId } from "./items/item.types";
import type { GameVisitor, GameVisitable } from "./GameVisitor";

export type ItemStat = {
  symbol: string;
  count: number;
  color: string;
}

export class Stats implements GameVisitable {
  private _items: Map<ItemId, ItemStat>;

  constructor() {
    this._items = new Map();
  }

  accept(v: GameVisitor): void {
    v.visitStats(this);
  }

  get items() { return this._items.values(); }

  public clear(): void {
    this._items.clear();
  }

  public record(item: Item) {
    const counter = this._items.get(item.id);
    if (counter) {
      counter.count++;
      return;
    }

    this._items.set(item.id, {
      symbol: item.symbol,
      color: item.color,
      count: 1,
    });
  }
}
