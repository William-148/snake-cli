import type { Point } from "../shared/point";
import type { BoardSize } from "./GameConfig";

export class Board {
  public readonly columnCount: number;
  public readonly rowCount: number;

  constructor(size: BoardSize) {
    this.columnCount = size.columnCount;
    this.rowCount = size.rowCount;
  }

  get cellCount(): number {
    return this.columnCount * this.rowCount;
  }

  get center(): Point {
    return {
      x: Math.floor(this.columnCount / 2),
      y: Math.floor(this.rowCount / 2)
    };
  }

  public isInBounds(point: Point): boolean {
    const { x, y } = point;
    return (
      x >= 0 &&
      x < this.columnCount &&
      y >= 0 &&
      y < this.rowCount
    );
  }

  public *points(): Iterable<Point> {
    for (let y = 0; y < this.rowCount; y++) {
      for (let x = 0; x < this.columnCount; x++) {
        yield { x, y };
      }
    }
  }

  public filter(predicate: (point: Point) => boolean): Point[] {
    const freeCells: Point[] = [];

    for (const point of this.points()) {
      if (predicate(point)) freeCells.push(point);
    }

    return freeCells;
  }

}
