import { Direction, OppositeDirectionMap } from "../../shared/direction.ts";
import { pointToStr, wrapPoint, type Point } from "../../shared/point.ts";
import type { GameContext } from "../GameContext.ts";
import type { GameVisitable, GameVisitor } from "../GameVisitor.ts";
import { EffectType, type ActiveEffect, type ActiveEffectInfo } from "../effect.types.ts";
import { SnakeState, type SnakeConfig, type SnakeSegment } from "./snake.types.ts";
import { EventPublisher } from "../EventPublisher.ts";

type SnakeEvents = {
  headMoved: (head: Point) => void;
  tailRemoved: (tail: Point) => void;
};

export class Snake extends EventPublisher<SnakeEvents> implements GameVisitable {
  private _direction: Direction = Direction.Right;
  private _state: SnakeState = SnakeState.Alive;
  private pendingGrowths: number = 0;
  private _body: SnakeSegment[] = [];

  private _head: SnakeSegment;
  private bodyOccupied: Set<string>;
  private activeEffect?: ActiveEffect;

  constructor(c: SnakeConfig) {
    super();
    this.bodyOccupied = new Set();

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
    const { x: headX, y: headY } = this._head.point;

    for (let i = 1; i < snakeLength; i++) {
      const segment: SnakeSegment = {
        point: { x: headX - i, y: headY },
        direction: this._direction,
      };

      this._body.push(segment);
      this.bodyOccupied.add(pointToStr(segment.point));
    }
  }

  public *points(): Iterable<Point> {
    yield (this._head.point);
    for (const segment of this._body) yield (segment.point);
  }

  private updateHead(point: Point): void {
    this._head = {
      point,
      direction: this.direction
    }
    this.listeners.headMoved?.({ ...point });
  }

  private updateTail(): void {
    if (this.pendingGrowths > 0) {
      this.pendingGrowths--;
      return;
    }

    const removed = this._body.pop();
    if (!removed) return;
    this.bodyOccupied.delete(pointToStr(removed.point));
    this.listeners.tailRemoved?.(removed.point);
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

  private calculateNextPosition(): Point {
    let { x, y } = this._head.point;

    switch (this._direction) {
      case Direction.Up: y--; break;
      case Direction.Down: y++; break;
      case Direction.Left: x--; break;
      case Direction.Right: x++; break;
    }

    return { x, y };
  }

  public move(): void {
    this._body.unshift(this._head);
    this.bodyOccupied.add(pointToStr(this._head.point));

    const nextHeadPosition = this.calculateNextPosition();

    this.updateHead(nextHeadPosition);
    this.updateTail();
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
    const wrapped = wrapPoint(this.head.point, limitX, limitY);
    this.updateHead(wrapped);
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
        this._state = SnakeState.Dead;
        return true;
    }
  }
}
