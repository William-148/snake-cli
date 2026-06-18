export type Point = {
  x: number;
  y: number;
}

export function PointToStr(p: Point): string {
  return `${p.x}-${p.y}`
}
