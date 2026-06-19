import type { GameVisitor, GameVisitable } from "../rendering/GameVisitor";
import type { Item } from "./items/Item";
import type { ItemId } from "./items/item.types";

export type ItemStat = {
  symbol: string;
  count: number;
  color: string;
}

export class Stats implements GameVisitable {
  private items: Map<ItemId, ItemStat>;

  constructor() {
    this.items = new Map();
  }

  accept(v: GameVisitor): void {
    v.visitStats(this);
  }

  get Items() { return this.items; }

  public record(item: Item) {
    const counter = this.items.get(item.Id);
    if (counter) {
      counter.count++;
      return;
    }

    this.items.set(item.Id, {
      symbol: item.Symbol,
      color: item.Color,
      count: 1,
    });
  }
}
