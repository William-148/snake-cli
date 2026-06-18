import type { GameState } from "./GameState";
import type { GameContext } from "./GameContext";

export enum CollisionResult {
  Consume,
  Keep,
}

export interface Collidable {
  onCollide(game: GameState, context: GameContext): CollisionResult;
}
