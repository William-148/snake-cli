export type Point = {
  x: number;
  y: number;
}

export function pointToStr(p: Point): string {
  return `${p.x}-${p.y}`
}

export function pointToIndex(p: Point, width: number): number {
  return p.y * width + p.x;
}
