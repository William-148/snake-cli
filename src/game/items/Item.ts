import type { Point } from "../../shared/point.ts";
import type { GameVisitor, GameVisitable } from "../GameVisitor.ts";
import type { GameState } from "../GameState.ts";
import type { GameContext } from "../GameContext.ts";
import { type Collidable } from "../collision.types.ts";
import { EffectType } from "../effect.types.ts";
import {
  Colors,
  ItemCategory,
  ItemCategoryMap,
  ItemId,
  type ItemAppearance,
} from "./item.types.ts";

function getRandomElement<T>(array: T[]): T | undefined {
  const randomIndex = Math.floor(Math.random() * array.length);
  return array[randomIndex];
}

export abstract class Item implements GameVisitable, Collidable {
  abstract readonly id: ItemId;
  abstract readonly symbol: string;
  abstract readonly color: string;

  constructor(protected _point: Point) { }

  abstract getAppearance(elapsedTime: number): ItemAppearance;

  get point() { return this._point; }
  get category() { return ItemCategoryMap[this.id]; }

  public hasCategory(category: ItemCategory): boolean {
    return ItemCategoryMap[this.id] === category;
  }

  accept(v: GameVisitor): void {
    v.visitItem(this);
  }
  abstract onCollide(game: GameState, context: GameContext): void;
}

export class Food extends Item {
  static variants = [" ", " ", " "];
  override id: ItemId = ItemId.Food;
  override symbol: string = " ";
  override color: string = "red";

  constructor(point: Point) {
    super(point);
    const variant = getRandomElement(Food.variants);
    if (variant) this.symbol = variant;
  }

  override getAppearance(_elapsedTime: number): ItemAppearance {
    return { symbol: this.symbol, color: this.color };
  }

  override onCollide(game: GameState, context: GameContext): void {
    game.snake.increase();
    game.stats.record(this);
    game.spawnItem(context);
    game.itemManager.remove(this._point);
  }
}

export class Wall extends Item {
  static variants = ["░░", " ", " ", " ", " ", " "];
  override id: ItemId = ItemId.Wall;
  override symbol: string = " ";
  override color: string = "white";
  private activationDelay = 5000;

  constructor(point: Point, protected createdAt: number) {
    super(point);
    const variant = getRandomElement(Wall.variants);
    if (variant) this.symbol = variant;
  }

  private isActive(elapsedTime: number): boolean {
    return elapsedTime - this.createdAt > this.activationDelay;
  }

  override getAppearance(elapsedTime: number): ItemAppearance {
    if (this.isActive(elapsedTime)) {
      return { symbol: this.symbol, color: this.color };
    }
    return { symbol: " ", color: "gray" };
  }

  override onCollide(game: GameState, context: GameContext): void {
    if (!this.isActive(context.elapsedTime)) return;

    const isKilled = game.snake.tryToKill();

    if (isKilled) {
      game.endGame("You collided with a wall!");
      return;
    }

    game.stats.record(this);
    game.itemManager.remove(this._point);
  }
}

export class Star extends Item {
  static variants = [" ", " ", " ", " ", " ", " "];
  override id: ItemId = ItemId.Star;
  override symbol: string = " ";
  override color: string = "yellow";

  override getAppearance(elapsedTime: number): ItemAppearance {
    const colorIndex = Math.floor(elapsedTime / 200) % Colors.length;
    const symbolIndex = Math.floor(elapsedTime / 250) % Star.variants.length;

    return {
      symbol: Star.variants[symbolIndex] ?? this.symbol,
      color: Colors[colorIndex] ?? this.color,
    };
  }

  override onCollide(game: GameState, context: GameContext): void {
    game.snake.activateEffect(
      {
        symbol: this.symbol,
        color: this.color,
        type: EffectType.Star,
        speedMultiplier: 0.8,
      },
      context.elapsedTime,
      15000,
    );
    game.itemManager.remove(this._point);
  }
}

export class SpeedBoost extends Item {
  override id: ItemId = ItemId.SpeedBoost;
  override symbol: string = " ";
  override color: string = "magenta";

  override getAppearance(_elapsedTime: number): ItemAppearance {
    return { symbol: this.symbol, color: this.color };
  }

  override onCollide(game: GameState, context: GameContext): void {
    game.snake.activateEffect(
      {
        symbol: this.symbol,
        color: this.color,
        type: EffectType.SpeedBoost,
        speedMultiplier: 0.7,
      },
      context.elapsedTime,
      10000,
    );
    game.itemManager.remove(this._point);
  }
}

export class Slow extends Item {
  override id: ItemId = ItemId.Slow;
  override symbol: string = "󰴻 ";
  override color: string = "magenta";

  override getAppearance(_elapsedTime: number): ItemAppearance {
    return { symbol: this.symbol, color: this.color };
  }

  override onCollide(game: GameState, context: GameContext): void {
    game.snake.activateEffect(
      {
        symbol: this.symbol,
        color: this.color,
        type: EffectType.Slow,
        speedMultiplier: 1.5,
      },
      context.elapsedTime,
      15000,
    );
    game.itemManager.remove(this._point);
  }
}
