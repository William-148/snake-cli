import type { Point } from "../shared/point";
import type { BoardSize } from "./GameConfig";

/**
 * Tracks free cells in O(1).
 *
 * - freeCellIndices stores the indices of all currently free cells.
 * - freeCellLookup maps a cell index to its position in freeCellIndices.
 * - reservationCount stores the number of active reservations per cell.
 *
 * Cells are added to or removed from freeCellIndices using the
 * swap-remove technique, providing O(1) reservation, release,
 * and random free-cell selection.
 */
export class Board {
  public readonly columnCount: number;
  public readonly rowCount: number;
  private readonly reservationCount: Uint8Array;
  private readonly freeCellIndices: number[] = [];
  private readonly freeCellLookup: number[];

  constructor(size: BoardSize) {
    this.columnCount = size.columnCount;
    this.rowCount = size.rowCount;
    this.reservationCount = new Uint8Array(this.cellCount);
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
    this.freeCellIndices.length = 0;
    for (let i = 0; i < this.cellCount; i++) {
      this.freeCellIndices.push(i);
      this.freeCellLookup[i] = i;
    }
  }

  public reset(): void {
    this.reservationCount.fill(0);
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
    return this.reservationCount[this.toIndex(point)]! > 0;
  }

  private swapRemove(freeCellPosition: number): number {
    const lastFreeCellPosition = this.freeCellIndices.length - 1;

    const removedIndex = this.freeCellIndices[freeCellPosition]!;
    const lastIndex = this.freeCellIndices[lastFreeCellPosition]!;

    this.freeCellIndices[freeCellPosition] = lastIndex;
    this.freeCellLookup[lastIndex] = freeCellPosition;

    this.freeCellIndices.pop();

    return removedIndex;
  }

  public release(point: Point) {
    if (!this.isInBounds(point)) return;

    const cellIndex = this.toIndex(point);

    if (this.reservationCount[cellIndex] === 0) {
      return;
    }

    if (--this.reservationCount[cellIndex]! > 0) {
      return;
    }

    this.freeCellLookup[cellIndex] = this.freeCellIndices.length;
    this.freeCellIndices.push(cellIndex);
  }

  public reserve(point: Point): void {
    if (!this.isInBounds(point)) return;

    const cellIndex = this.toIndex(point);

    if (this.reservationCount[cellIndex]!++ > 0) {
      return;
    }

    const freeCellPosition = this.freeCellLookup[cellIndex]!;
    this.swapRemove(freeCellPosition);
  }

  /**
   * Returns a random free cell without reserving it.
   *
   * Consecutive calls may return the same cell if it has not been
   * reserved or occupied in between.
   */
  public getRandomFreeCell(): Point | undefined {
    if (this.freeCellIndices.length === 0) return;

    const randomFreeCellPosition = Math.floor(Math.random() * this.freeCellIndices.length);
    const cellIndex = this.freeCellIndices[randomFreeCellPosition]!;

    return this.fromIndex(cellIndex);
  }

}
