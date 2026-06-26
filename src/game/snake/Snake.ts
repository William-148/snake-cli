import { Direction, OppositeDirectionMap } from "../../shared/direction.ts";
import { pointToStr, type Point } from "../../shared/point.ts";
import type { GameContext } from "../GameContext.ts";
import type { GameVisitable, GameVisitor } from "../GameVisitor.ts";
import { EffectType, type ActiveEffect, type ActiveEffectInfo } from "../effect.types.ts";
import { SnakeState, type SnakeConfig, type SnakeSegment } from "./snake.types.ts";

export class Snake implements GameVisitable {
  private _direction: Direction;
  private _state: SnakeState;
  private _head: SnakeSegment;
  private _body: SnakeSegment[];
  private bodyOccupied: Set<string>;
  private pendingGrowths: number;
  private activeEffect?: ActiveEffect;

  constructor(c: SnakeConfig) {
    this._body = [];
    this.bodyOccupied = new Set();
    this._direction = Direction.Right;
    this._state = SnakeState.Alive;
    this.pendingGrowths = 0;

    this._head = {
      point: { x: c.initPosition.x, y: c.initPosition.y },
      direction: this._direction,
    };
    this.generateBody(c.length);
  }

  get head(): SnakeSegment { return { ...this._head }; }
  get body(): readonly SnakeSegment[] { return this._body; }
  get length() { return this._body.length + 1; }
  get state() { return this._state; }
  get direction() { return this._direction; }
  get speedMultiplier(): number {
    return this.activeEffect?.speedMultiplier ?? 1;
  }

  set direction(direction: Direction) {
    if (OppositeDirectionMap[this._direction] === direction) return;
    this._direction = direction;
  }

  accept(v: GameVisitor): void {
    v.visitSnake(this);
  }

  private generateBody(snakeLength: number) {
    for (let i = 1; i < snakeLength; i++) {
      const segment: SnakeSegment = {
        point: { x: this._head.point.x - i, y: this._head.point.y },
        direction: this._direction,
      };

      this._body.push(segment);
      this.bodyOccupied.add(pointToStr(segment.point));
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

  public getActiveEffectInfo(gameTime: number): ActiveEffectInfo | null {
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
    const { point } = this._head;
    let x = point.x, y = point.y;

    switch (this._direction) {
      case Direction.Up: y--; break;
      case Direction.Down: y++; break;
      case Direction.Left: x--; break;
      case Direction.Right: x++; break;
    }

    return {
      point: { x, y },
      direction: this._direction,
    };
  }

  public move(): void {
    this._body.unshift(this._head);
    this.bodyOccupied.add(pointToStr(this._head.point));
    this._head = this.calculateNextHead();

    if (this.pendingGrowths > 0) {
      this.pendingGrowths--;
      return;
    }

    const tailToRemove = this._body.pop();
    if (tailToRemove) this.bodyOccupied.delete(pointToStr(tailToRemove.point));
  }

  public update(context: GameContext): void {
    this.checkEffectExpiration(context.elapsedTime);
    this.move();
  }

  public willCollideWithItself(): boolean {
    return this.bodyOccupied.has(pointToStr(this._head.point));
  }

  public hasPointOccupied(point: Point): boolean {
    const strPoint = pointToStr(point);
    if (pointToStr(this._head.point) === strPoint) return true;
    return this.bodyOccupied.has(strPoint);
  }

  public wrap(limitX: number, limitY: number) {
    if (limitX < 0 || limitY < 0)
      throw new Error("Limits must be non-negative");

    const { x, y } = this._head.point;
    let oppositeX = x, oppositeY = y;

    if (x < 0) oppositeX = limitX - 1;
    else if (x >= limitX) oppositeX = 0;

    if (y < 0) oppositeY = limitY - 1;
    else if (y >= limitY) oppositeY = 0;

    this._head = {
      direction: this._head.direction,
      point: { x: oppositeX, y: oppositeY },
    };
  }

  public increase(count: number = 1): void {
    this.pendingGrowths += count;
  }

  public tryToKill(): boolean {
    if (!this.activeEffect) {
      this._state = SnakeState.Dead
      return true;
    }

    switch (this.activeEffect.type) {
      case EffectType.Star: return false;
      default:
        this._state = SnakeState.Dead
        return true;
    }
  }
}
