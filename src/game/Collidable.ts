import type { GameState } from "./GameState";
import type { GameContext } from "./GameContext";

export interface Collidable {
  onCollide(game: GameState, context: GameContext): void;
}
