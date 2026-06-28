export type Point = {
  x: number;
  y: number;
}

export function pointToStr(p: Point): string {
  return `${p.x}-${p.y}`
}

function wrapAxis(value: number, limit: number): number {
  if (limit <= 0)
    throw new Error("Limit must be greater than 0");

  if (value < 0) return limit - 1;
  if (value >= limit) return 0;
  return value;
}

export function wrapPoint(point: Point, limitX: number, limitY: number): Point {
  return {
    x: wrapAxis(point.x, limitX),
    y: wrapAxis(point.y, limitY)
  }
}
