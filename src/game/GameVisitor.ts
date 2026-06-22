import type { Snake } from "../game/snake/Snake";
import type { Item } from "../game/items/Item";
import type { Stats } from "../game/Stats";

export interface GameVisitor {
  visitSnake(s: Snake): void;
  visitItem(i: Item): void;
  visitStats(s: Stats): void;
}

export interface GameVisitable {
  accept(v: GameVisitor): void;
}
