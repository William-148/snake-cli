import type { GameVisitor, GameVisitable } from "../../rendering/GameVisitor.ts";
import { Direction, OppositeDirectionMap } from "../../shared/direction.ts";
import { PointToStr, type Point } from "../../shared/point.ts";
import type { GameContext } from "../GameContext.ts";
import { EffectType, type ActiveEffect } from "../effect.types.ts";
import {
  SnakeState,
  type SnakeConfig,
  type SnakeSegment,
} from "./snake.types.ts";

export class Snake implements GameVisitable {
  private direction: Direction;
  private state: SnakeState;
  private head: SnakeSegment;
  private body: SnakeSegment[];
  private bodyOccupied: Set<string>;
  private pendingGrowths: number;
  private activeEffect?: ActiveEffect;

  constructor(c: SnakeConfig) {
    this.body = [];
    this.bodyOccupied = new Set();
    this.direction = Direction.Right;
    this.state = SnakeState.Alive;
    this.pendingGrowths = 0;

    this.head = {
      point: { x: c.initPosition.x, y: c.initPosition.y },
      direction: this.direction,
    };
    this.generateBody(c.length);
  }

  get Head() { return this.head; }
  get Body(): readonly SnakeSegment[] { return this.body; }
  get Size() { return this.body.length + 1; }
  get State() { return this.state; }
  get ActiveEffect() { return this.activeEffect; }
  get SpeedMultiplier(): number {
    return this.activeEffect?.speedMultiplier ?? 1;
  }

  set Direction(nextDirection: Direction) {
    if (OppositeDirectionMap[this.direction] === nextDirection) return;
    this.direction = nextDirection;
  }

  accept(v: GameVisitor): void {
    v.visitSnake(this);
  }

  private generateBody(snakeLength: number) {
    for (let i = 1; i < snakeLength; i++) {
      const segment: SnakeSegment = {
        point: { x: this.head.point.x - i, y: this.head.point.y },
        direction: this.direction,
      };

      this.body.push(segment);
      this.bodyOccupied.add(PointToStr(segment.point));
    }
  }

  public hasEffect(type: EffectType): boolean {
    return this.activeEffect?.type === type;
  }

  public activateEffect(
    effect: Omit<ActiveEffect, "expiresAt">,
    gameTime: number,
    durationMs: number,
  ): void {
    this.activeEffect = {
      ...effect,
      expiresAt: gameTime + durationMs,
    };
  }

  public getActiveEffectInfo(
    gameTime: number,
  ): { symbol: string; color: string; remainingSeconds: number } | null {
    if (!this.activeEffect) return null;
    const { symbol, color, expiresAt } = this.activeEffect;
    return {
      symbol,
      color,
      remainingSeconds: Math.ceil((expiresAt - gameTime) / 1000),
    };
  }

  private checkEffectExpiration(gameTime: number): void {
    if (!this.activeEffect) return;
    if (gameTime >= this.activeEffect.expiresAt) {
      this.activeEffect = undefined;
    }
  }

  private calculateNextHead(): SnakeSegment {
    const { point } = this.head;
    let x = point.x, y = point.y;

    switch (this.direction) {
      case Direction.Up: y--; break;
      case Direction.Down: y++; break;
      case Direction.Left: x--; break;
      case Direction.Right: x++; break;
    }

    return {
      point: { x, y },
      direction: this.direction,
    };
  }

  public move(): void {
    this.body.unshift(this.head);
    this.bodyOccupied.add(PointToStr(this.head.point));
    this.head = this.calculateNextHead();

    if (this.pendingGrowths > 0) {
      this.pendingGrowths--;
      return;
    }

    const tailToRemove = this.body.pop();
    if (tailToRemove) this.bodyOccupied.delete(PointToStr(tailToRemove.point));
  }

  public update(context: GameContext): void {
    this.checkEffectExpiration(context.elapsedTime);
    this.move();
  }

  public wouldCollideWithSelf(): boolean {
    return this.bodyOccupied.has(PointToStr(this.head.point));
  }

  public hasPointOccuped(point: Point): boolean {
    if (PointToStr(this.head.point) === PointToStr(point)) return true;
    return this.bodyOccupied.has(PointToStr(point));
  }

  public wrap(limitX: number, limitY: number) {
    if (limitX < 0 || limitY < 0)
      throw new Error("Limits must be non-negative");

    const { x, y } = this.head.point;
    let oppositeX = x,
      oppositeY = y;

    if (x < 0) oppositeX = limitX;
    else if (x > limitX) oppositeX = 0;

    if (y < 0) oppositeY = limitY;
    else if (y > limitY) oppositeY = 0;

    if (x === oppositeX && y === oppositeY) return;

    this.head = {
      direction: this.head.direction,
      point: { x: oppositeX, y: oppositeY },
    };
  }

  public increase(count: number = 1): void {
    this.pendingGrowths += count;
  }

  public tryToKill(): boolean {
    if (!this.activeEffect) return true;

    switch (this.activeEffect.type) {
      case EffectType.Star:
        return false;
      default:
        return true;
    }
  }
}
