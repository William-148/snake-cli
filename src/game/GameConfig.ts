export type BoardSize = {
  columnCount: number;
  rowCount: number;
}

export type CollisionConfig = {
  self: boolean;
  border: boolean;
};

export type GameConfig = {
  initialSnakeLength: number;
  initialSpeed: number;
  boardSize: BoardSize;
  collision: CollisionConfig;
}
