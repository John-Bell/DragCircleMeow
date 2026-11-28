import type { Point2D, WheelLetter, WheelNodeLayout } from '../types';

export function distanceSquared(a: Point2D, b: Point2D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

/**
 * Projects `point` onto segment [segStart, segEnd] and returns both
 * the squared distance and the clamped parametric t in [0, 1].
 */
export function closestPointOnSegment(
  point: Point2D,
  segStart: Point2D,
  segEnd: Point2D,
): { readonly distSq: number; readonly t: number } {
  const vx = segEnd.x - segStart.x;
  const vy = segEnd.y - segStart.y;
  const lenSq = vx * vx + vy * vy;

  if (lenSq === 0) {
    return { distSq: distanceSquared(point, segStart), t: 0 };
  }

  const rawT = ((point.x - segStart.x) * vx + (point.y - segStart.y) * vy) / lenSq;
  const t = Math.max(0, Math.min(1, rawT));
  const projX = segStart.x + t * vx;
  const projY = segStart.y + t * vy;

  const dx = point.x - projX;
  const dy = point.y - projY;
  return { distSq: dx * dx + dy * dy, t };
}

/**
 * Returns the index of the closest hit node under `pointer`, or -1 if none.
 * `hitScale` slightly adjusts effective touch target radius (default 1.08 for forgiving mobile touch).
 */
export function findHitNodeIndex(
  pointer: Point2D,
  nodes: readonly WheelNodeLayout[],
  hitScale = 1.08,
): number {
  let bestIndex = -1;
  let bestDistSq = Number.POSITIVE_INFINITY;

  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    const effectiveRadius = node.radius * hitScale;
    const distSq = distanceSquared(pointer, node);
    if (distSq <= effectiveRadius * effectiveRadius && distSq < bestDistSq) {
      bestDistSq = distSq;
      bestIndex = i;
    }
  }

  return bestIndex;
}

/**
 * Swept-segment hit detection: finds all nodes intersected by moving from
 * `prevPointer` to `currPointer`, ordered chronologically along the drag vector.
 * Prevents fast mobile swipes from skipping nodes between pointermove frames.
 */
export function findSweptHitNodeIndices(
  prevPointer: Point2D,
  currPointer: Point2D,
  nodes: readonly WheelNodeLayout[],
  hitScale = 1.04,
): readonly number[] {
  const hits: Array<{ index: number; t: number; distSq: number }> = [];

  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    const effectiveRadius = node.radius * hitScale;
    const { distSq, t } = closestPointOnSegment(node, prevPointer, currPointer);
    if (distSq <= effectiveRadius * effectiveRadius) {
      hits.push({ index: i, t, distSq });
    }
  }

  hits.sort((a, b) => (a.t !== b.t ? a.t - b.t : a.distSq - b.distSq));
  return hits.map((hit) => hit.index);
}

/**
 * Applies a single node hit to the current swipe path:
 * - Empty path: starts path with `[hitNodeIndex]`
 * - Same as current tail: no-op
 * - Same as immediate predecessor: backtracks (pops tail)
 * - Already visited earlier in path: ignored (each wheel instance usable once)
 * - Unvisited node: appends to path
 */
export function resolveSwipePathTransition(
  currentPath: readonly number[],
  hitNodeIndex: number,
): readonly number[] {
  if (hitNodeIndex < 0) {
    return currentPath;
  }

  const len = currentPath.length;
  if (len === 0) {
    return [hitNodeIndex];
  }

  const last = currentPath[len - 1];
  if (hitNodeIndex === last) {
    return currentPath;
  }

  if (len >= 2 && hitNodeIndex === currentPath[len - 2]) {
    return currentPath.slice(0, len - 1);
  }

  if (currentPath.includes(hitNodeIndex)) {
    return currentPath;
  }

  return [...currentPath, hitNodeIndex];
}

/**
 * Resolves a swept pointer motion across zero, one, or multiple nodes.
 */
export function resolveSweptSwipePath(
  currentPath: readonly number[],
  prevPointer: Point2D,
  currPointer: Point2D,
  nodes: readonly WheelNodeLayout[],
  hitScale = 1.04,
): readonly number[] {
  const sweptIndices = findSweptHitNodeIndices(
    prevPointer,
    currPointer,
    nodes,
    hitScale,
  );

  let nextPath = currentPath;
  for (const idx of sweptIndices) {
    nextPath = resolveSwipePathTransition(nextPath, idx);
  }
  return nextPath;
}

export function buildWordFromPath(
  path: readonly number[],
  letters: readonly WheelLetter[],
): string {
  let word = '';
  for (const idx of path) {
    const item = letters[idx];
    if (item) {
      word += item.char.toUpperCase();
    }
  }
  return word;
}
