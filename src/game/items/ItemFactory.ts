import type { Point } from "../../shared/point";
import { Food, Item, Slow, SpeedBoost, Star, Wall } from "./Item";

export class ItemFactory {
  static readonly LootTable = [
    {
      chance: 50,
      create: (point: Point, elapsedTime: number): Item =>
        new Wall(point, elapsedTime),
    },
    {
      chance: 18,
      create: (point: Point): Item => new Slow(point),
    },
    {
      chance: 17,
      create: (point: Point): Item => new SpeedBoost(point),
    },
    {
      chance: 15,
      create: (point: Point): Item => new Star(point),
    },
  ];

  public createFood(point: Point): Food {
    return new Food(point);
  }

  public createRandom(point: Point, elapsedTime: number): Item {
    const roll = Math.random() * 100;

    let accumulated = 0;

    for (const entry of ItemFactory.LootTable) {
      accumulated += entry.chance;

      if (roll < accumulated) {
        return entry.create(point, elapsedTime);
      }
    }

    return new Wall(point, elapsedTime);
  }
}
