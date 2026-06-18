import type {
  GameVisitor,
  GameVisitable,
} from "../../rendering/GameVisitor.ts";
import type { Point } from "../../shared/point.ts";
import { CollisionResult, type Collidable } from "../collision.types.ts";
import { EffectType } from "../effect.types.ts";
import type { GameState } from "../GameState.ts";
import type { GameContext } from "../GameContext.ts";
import {
  Colors,
  ItemCategory,
  ItemCategoryMap,
  ItemId,
  type ItemAppearance,
} from "./item.types.ts";

export abstract class Item implements GameVisitable, Collidable {
  abstract readonly Id: ItemId;
  abstract readonly Symbol: string;
  abstract readonly Color: string;

  constructor(protected point: Point) { }

  abstract getAppearance(elapsedTime: number): ItemAppearance;

  get Point() {
    return this.point;
  }
  get Category() {
    return ItemCategoryMap[this.Id];
  }

  public hasCategory(category: ItemCategory): boolean {
    return ItemCategoryMap[this.Id] === category;
  }

  accept(v: GameVisitor): void {
    v.visitItem(this);
  }
  abstract onCollide(game: GameState, context: GameContext): CollisionResult;
}

export class Food extends Item {
  override Id: ItemId = ItemId.Food;
  override Symbol: string = " ";
  override Color: string = "red";

  override getAppearance(_elapsedTime: number): ItemAppearance {
    return { symbol: this.Symbol, color: this.Color };
  }

  override onCollide(game: GameState, context: GameContext): CollisionResult {
    game.Snake.increase();
    game.Stats.record(this);
    game.generateItem(context);
    return CollisionResult.Consume;
  }
}

export class Wall extends Item {
  static Variants = [" ", " ", " ", " ", " "];
  override Id: ItemId = ItemId.Wall;
  override Symbol: string = " ";
  override Color: string = "white";
  private activationDelay = 5000;

  constructor(
    point: Point,
    protected createdAt: number,
  ) {
    super(point);
    const variant =
      Wall.Variants[Math.floor(Math.random() * Wall.Variants.length)];
    if (variant) this.Symbol = variant;
  }

  override getAppearance(elapsedTime: number): ItemAppearance {
    if (this.activationDelay >= elapsedTime - this.createdAt) {
      return { symbol: " ", color: "gray" };
    }
    return { symbol: this.Symbol, color: this.Color };
  }

  override onCollide(game: GameState, context: GameContext): CollisionResult {
    if (this.activationDelay >= context.elapsedTime - this.createdAt) {
      return CollisionResult.Keep;
    }
    const isKilled = game.Snake.tryToKill();

    if (isKilled) {
      game.endGame("You collided with a wall!");
      return CollisionResult.Keep;
    }

    game.Stats.record(this);
    return CollisionResult.Consume;
  }
}

export class Star extends Item {
  static Variants = [" ", " ", " ", " ", " "];
  override Id: ItemId = ItemId.Star;
  // override Symbol: string = " ";
  override Symbol: string = " ";
  override Color: string = "yellow";

  override getAppearance(elapsedTime: number): ItemAppearance {
    const colorIndex = Math.floor(elapsedTime / 200) % Colors.length;
    const symbolIndex = Math.floor(elapsedTime / 250) % Star.Variants.length;

    return {
      symbol: Star.Variants[symbolIndex] ?? this.Symbol,
      color: Colors[colorIndex] ?? this.Color,
    };
  }

  override onCollide(game: GameState, context: GameContext): CollisionResult {
    game.Snake.activateEffect(
      {
        symbol: this.Symbol,
        color: this.Color,
        type: EffectType.Star,
        speedMultiplier: 0.8,
      },
      context.elapsedTime,
      15000,
    );
    return CollisionResult.Consume;
  }
}

export class SpeedBoost extends Item {
  override Id: ItemId = ItemId.SpeedBoost;
  override Symbol: string = " ";
  override Color: string = "magenta";

  override getAppearance(_elapsedTime: number): ItemAppearance {
    return { symbol: this.Symbol, color: this.Color };
  }

  override onCollide(game: GameState, context: GameContext): CollisionResult {
    game.Snake.activateEffect(
      {
        symbol: this.Symbol,
        color: this.Color,
        type: EffectType.SpeedBoost,
        speedMultiplier: 0.7,
      },
      context.elapsedTime,
      10000,
    );
    return CollisionResult.Consume;
  }
}

export class Slow extends Item {
  override Id: ItemId = ItemId.Slow;
  override Symbol: string = " ";
  override Color: string = "magenta";

  override getAppearance(_elapsedTime: number): ItemAppearance {
    return { symbol: this.Symbol, color: this.Color };
  }

  override onCollide(game: GameState, context: GameContext): CollisionResult {
    game.Snake.activateEffect(
      {
        symbol: this.Symbol,
        color: this.Color,
        type: EffectType.Slow,
        speedMultiplier: 1.5,
      },
      context.elapsedTime,
      15000,
    );
    return CollisionResult.Consume;
  }
}
