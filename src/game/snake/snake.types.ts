import type { Direction } from "../../shared/direction";
import type { Point } from "../../shared/point";

export type SnakeConfig = {
  initPosition: Point;
  length: number;
};

export type SnakeSegment = {
  point: Point;
  direction: Direction;
};

export enum SnakeState {
  Alive,
  Dead,
}
