import type { Point } from "../shared/point";
import type { BoardSize } from "./GameConfig";

const RESERVED = -1;

/**
 * Tracks free cells in O(1).
 *
 * freeCellIndices:
 *   Contains the indices of every free cell.
 *
 * freeCellLookup:
 *   Maps a cell index to its position in freeCellIndices.
 *   A value of -1 means the cell is reserved.
 *
 * Reservation and release are implemented using the
 * swap-remove technique, allowing O(1) updates.
 */
export class Board {
  public readonly columnCount: number;
  public readonly rowCount: number;
  private readonly freeCellIndices: number[] = [];
  private readonly freeCellLookup: number[];

  constructor(size: BoardSize) {
    this.columnCount = size.columnCount;
    this.rowCount = size.rowCount;
    this.freeCellLookup = new Array(this.cellCount);
    this.initFreeCells();
  }

  get cellCount(): number {
    return this.columnCount * this.rowCount;
  }

  get freeCellCount(): number {
    return this.freeCellIndices.length;
  }

  get center(): Point {
    return {
      x: Math.floor(this.columnCount / 2),
      y: Math.floor(this.rowCount / 2)
    };
  }

  private initFreeCells(): void {
    for (let i = 0; i < this.cellCount; i++) {
      this.freeCellIndices.push(i);
      this.freeCellLookup[i] = i;
    }
  }

  public clear(): void {
    this.freeCellIndices.length = 0;
    this.initFreeCells();
  }

  public toIndex(point: Point): number {
    return point.y * this.columnCount + point.x;
  }

  public fromIndex(index: number): Point {
    return {
      x: index % this.columnCount,
      y: Math.floor(index / this.columnCount)
    };
  }

  public isInBounds(point: Point): boolean {
    const { x, y } = point;
    return (
      x >= 0 && x < this.columnCount &&
      y >= 0 && y < this.rowCount
    );
  }

  public isReserved(point: Point): boolean {
    return this.freeCellLookup[this.toIndex(point)] === RESERVED;
  }

  private swapRemove(freeCellPosition: number): number {
    const lastFreeCellPosition = this.freeCellIndices.length - 1;

    const removedIndex = this.freeCellIndices[freeCellPosition]!;
    const lastIndex = this.freeCellIndices[lastFreeCellPosition]!;

    this.freeCellIndices[freeCellPosition] = lastIndex;
    this.freeCellLookup[lastIndex] = freeCellPosition;

    this.freeCellIndices.pop();
    this.freeCellLookup[removedIndex] = RESERVED;

    return removedIndex;
  }

  public release(point: Point) {
    if (!this.isInBounds(point)) return;

    const cellIndex = this.toIndex(point);

    if (this.freeCellLookup[cellIndex] !== RESERVED) return;

    this.freeCellLookup[cellIndex] = this.freeCellIndices.length;
    this.freeCellIndices.push(cellIndex);
  }

  public reserve(point: Point): void {
    if (!this.isInBounds(point)) return;

    const cellIndex = this.toIndex(point);
    const freeCellPosition = this.freeCellLookup[cellIndex]!;

    if (freeCellPosition === RESERVED) return;

    this.swapRemove(freeCellPosition);
  }

  public takeRandom(): Point | undefined {
    const freeCellsCount = this.freeCellIndices.length;
    if (freeCellsCount === 0) return;

    const randomFreePosition = Math.floor(Math.random() * freeCellsCount);
    const cellIndex = this.swapRemove(randomFreePosition);
    return this.fromIndex(cellIndex);
  }
}
