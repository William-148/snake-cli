export enum Direction {
  Up,
  Down,
  Right,
  Left
}

export const DirectionMap: Record<string, Direction> = {
  up: Direction.Up,
  down: Direction.Down,
  left: Direction.Left,
  right: Direction.Right,
};

export const OppositeDirectionMap: Record<Direction, Direction> = {
  [Direction.Up]: Direction.Down,
  [Direction.Down]: Direction.Up,
  [Direction.Left]: Direction.Right,
  [Direction.Right]: Direction.Left
};
