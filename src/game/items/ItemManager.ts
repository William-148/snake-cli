import { pointToStr, type Point } from "../../shared/point";
import { EventSource } from "../../base/EventSource";
import type { GameContext } from "../GameContext";
import { Item } from "./Item";
import { ItemCategory } from "./item.types";
import { ItemFactory } from "./ItemFactory";

type ItemManagerEvents = {
  add: (point: Point) => void;
  remove: (point: Point) => void;
};

export class ItemManager extends EventSource<ItemManagerEvents> {
  private _items: Map<string, Item>;
  private itemFactory: ItemFactory;

  constructor() {
    super();
    this._items = new Map();
    this.itemFactory = new ItemFactory();
  }

  get size(): number { return this._items.size; }
  get items(): MapIterator<Item> { return this._items.values(); }

  public getAt(point: Point): Item | undefined {
    return this._items.get(pointToStr(point));
  }

  public hasAt(point: Point): boolean {
    return this._items.has(pointToStr(point));
  }

  public add(item: Item): void {
    this._items.set(pointToStr(item.point), item);
    this.handlers.add?.(item.point);
  }

  public remove(point: Point): void {
    this._items.delete(pointToStr(point));
    this.handlers.remove?.(point);
  }

  public clear(): void {
    this._items.clear();
  }

  public spawnFood(point: Point): void {
    this.add(this.itemFactory.createFood(point));
  }

  private hasPowerUpItem(): boolean {
    for (const item of this._items.values()) {
      if (item.hasCategory(ItemCategory.PowerUp)) {
        return true;
      }
    }
    return false;
  }

  public spawnSpecialItem(point: Point, context: GameContext) {
    const item = this.itemFactory.createRandom(point, context.elapsedTime);
    if (item.hasCategory(ItemCategory.PowerUp) && this.hasPowerUpItem()) {
      return;
    }
    this.add(item);
  }

}
