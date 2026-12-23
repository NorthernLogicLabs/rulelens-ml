export type Point = [number, number];
export type NodeRow = [number, number, number, number, number, number];
export type Tree = NodeRow[];
export type Mode = "direct" | "surrogate";
export interface Data {
  version: number;
  forest: Tree[];
  points: [number, number, number, number][];
  preview: [number, number, number, number][];
  levels: { direct: Tree; surrogate: Tree; metrics: Record<string, number> }[];
}
export function trace(
  tree: Tree,
  p: Point,
): { path: number[]; probability: number; label: number } {
  if (!p.every((n) => Number.isFinite(n) && Math.abs(n) <= 3))
    throw Error("Coordinates out of range");
  const path: number[] = [];
  let i = 0;
  while (path.length < tree.length) {
    path.push(i);
    const [f, t, l, r, probability] = tree[i];
    if (l === -1)
      return { path, probability, label: Number(probability > 0.5) };
    i = Math.fround(p[f]) <= t ? l : r;
  }
  throw Error("Invalid tree");
}
export function forest(trees: Tree[], p: Point): number {
  let a = 0,
    b = 0;
  for (const t of trees) {
    const v = trace(t, p).probability;
    a += 1 - v;
    b += v;
  }
  return Number(b > a);
}
