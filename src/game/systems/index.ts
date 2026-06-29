import type { CollisionConfig } from "../GameConfig";
import type { GameContext } from "../GameContext";
import type { GameState } from "../GameState";

export type GameSystem = (game: GameState, context: GameContext) => void;

export function createGameSystems(collisionConfig: CollisionConfig): GameSystem[] {
  const systems: GameSystem[] = [];
  if (collisionConfig.self) {
    systems.push(selfCollisionSystem);
  }

  systems.push(
    createBorderCollisionSystem(collisionConfig.border),
    itemCollisionSystem
  );

  return systems;
}

export const selfCollisionSystem: GameSystem = (game: GameState) => {
  if (game.snake.willCollideWithItself() && game.snake.tryToKill()) {
    game.endGame("You collided with your body!");
  }
};

function createBorderCollisionSystem(killOnCollision: boolean): GameSystem {
  return (game) => {
    if (game.board.isInBounds(game.snake.head.point)) return;
    if (killOnCollision && game.snake.tryToKill()) {
      game.endGame("You collided with the border!");
      return;
    }

    game.snake.wrap(game.board.columnCount, game.board.rowCount);
  };
}

export const itemCollisionSystem: GameSystem = (game: GameState, context: GameContext) => {
  const headPosition = game.snake.head.point;
  const found = game.itemManager.getAt(headPosition);
  if (!found) return;
  found.onCollide(game, context);
}
