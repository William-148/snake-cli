import type { GameVisitor, GameVisitable } from "../rendering/GameVisitor";
import type { Item } from "./items/Item";
import type { ItemId } from "./items/item.types";

export class Stats implements GameVisitable {
  private items: Map<ItemId, { label: string; count: number; color: string }>;

  constructor() {
    this.items = new Map();
  }

  accept(v: GameVisitor): void {
    v.visitStats(this);
  }

  get Items() {
    return this.items;
  }

  public record(item: Item) {
    const counter = this.items.get(item.Id);
    if (counter) {
      counter.count++;
      return;
    }

    this.items.set(item.Id, {
      label: item.Symbol,
      color: item.Color,
      count: 1,
    });
  }
}
