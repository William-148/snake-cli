import type { GameConfig } from "./game/GameConfig";

export type RenderingConfig = {
  cellCharWidth: number;
}

export type SnakeGameConfig = {
  game: GameConfig;
  render: RenderingConfig;
}

export const DefaultSnakeGameConfig: SnakeGameConfig = {
  game: {
    // initialSpeed: 150,
    initialSpeed: 125,
    // initialSpeed: 100,
    // initialSpeed: 80,
    initialSnakeLength: 20,
    boardSize: {
      columnCount: 40,
      rowCount: 20
    },
    collision: {
      self: true,
      border: false
    }
  },
  render: {
    cellCharWidth: 2
  }
}

