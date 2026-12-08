import type { DNode } from "../types";

export const CELL = 100;
export const PAD = 60;
export const VIEW_W = PAD * 2 + CELL * 12;
export const VIEW_H = PAD * 2 + CELL * 7;
export const NODE_W = 150;
export const NODE_H = 96;

export const cx = (n: DNode) => PAD + n.x * CELL;
export const cy = (n: DNode) => PAD + n.y * CELL;

/** Point where the line from a's centre toward (tx,ty) leaves a's card. */
function exitPoint(ax: number, ay: number, tx: number, ty: number, margin: number) {
  const dx = tx - ax;
  const dy = ty - ay;
  const hw = NODE_W / 2 + margin;
  const hh = NODE_H / 2 + margin;
  const t = Math.min(dx === 0 ? Infinity : hw / Math.abs(dx), dy === 0 ? Infinity : hh / Math.abs(dy));
  return [ax + dx * t, ay + dy * t] as const;
}

/**
 * Path between two nodes, card edge to card edge.
 * `lane` shifts the line sideways so a request and its response don't overlap.
 */
export function linkPath(a: DNode, b: DNode, lane = 0) {
  const ax = cx(a), ay = cy(a), bx = cx(b), by = cy(b);
  const len = Math.hypot(bx - ax, by - ay) || 1;
  const ux = -(by - ay) / len; // unit normal, flips with direction
  const uy = (bx - ax) / len;
  const nx = ux * lane;
  const ny = uy * lane;
  const [sx, sy] = exitPoint(ax + nx, ay + ny, bx + nx, by + ny, 6);
  const [ex, ey] = exitPoint(bx + nx, by + ny, ax + nx, ay + ny, 6);
  return { d: `M${sx.toFixed(1)} ${sy.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}`, mx: (sx + ex) / 2, my: (sy + ey) / 2, sx, sy, ex, ey, ux, uy };
}

/** Lane for a flow: the two directions between the same pair of nodes sit on opposite sides. */
export function laneFor() {
  // The normal flips with direction, so a constant lane puts A→B and B→A on opposite sides of the edge.
  return 9;
}

/**
 * Fit the camera to the lesson's nodes (all of them, so it doesn't jump between steps).
 * Keeps a sensible aspect ratio and leaves room above cards for badges.
 */
export function fitView(nodes: DNode[]) {
  if (!nodes.length) return { x: 0, y: 0, w: VIEW_W, h: VIEW_H };
  const xs = nodes.map(cx), ys = nodes.map(cy);
  let x0 = Math.min(...xs) - NODE_W / 2 - 70;
  let x1 = Math.max(...xs) + NODE_W / 2 + 70;
  let y0 = Math.min(...ys) - NODE_H / 2 - 64;
  let y1 = Math.max(...ys) + NODE_H / 2 + 44;
  const minW = 900, minH = 380;
  const grow = (a: number, b: number, size: number): [number, number] => {
    const extra = Math.max(0, size - (b - a)) / 2;
    return [a - extra, b + extra];
  };
  [x0, x1] = grow(x0, x1, Math.max(minW, (y1 - y0) * 1.5));
  [y0, y1] = grow(y0, y1, Math.max(minH, (x1 - x0) * 0.4));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
