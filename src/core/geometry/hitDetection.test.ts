import { describe, expect, it } from 'vitest';
import {
  buildWordFromPath,
  closestPointOnSegment,
  findHitNodeIndex,
  findSweptHitNodeIndices,
  resolveSweptSwipePath,
  resolveSwipePathTransition,
} from './hitDetection';
import { computeWheelLayout } from './wheelLayout';
import { createWheelLetters } from '../puzzle/shuffle';

describe('hitDetection', () => {
  const letters = createWheelLetters(['P', 'E', 'A', 'K', 'S']);
  const nodes = computeWheelLayout(letters, 288);

  it('detects direct hits on each letter node and misses in the dead center', () => {
    nodes.forEach((node, idx) => {
      expect(findHitNodeIndex({ x: node.x, y: node.y }, nodes)).toBe(idx);
    });
    expect(findHitNodeIndex({ x: 144, y: 144 }, nodes)).toBe(-1);
  });

  it('computes segment projection accurately for endpoints and midpoint', () => {
    const mid = closestPointOnSegment({ x: 50, y: 10 }, { x: 0, y: 0 }, { x: 100, y: 0 });
    expect(mid.t).toBeCloseTo(0.5, 6);
    expect(mid.distSq).toBeCloseTo(100, 6);

    const zeroLen = closestPointOnSegment({ x: 3, y: 4 }, { x: 0, y: 0 }, { x: 0, y: 0 });
    expect(zeroLen.t).toBe(0);
    expect(zeroLen.distSq).toBe(25);
  });

  it('sweeps fast pointer movements across multiple nodes in chronological order', () => {
    // Fast swipe from node 0 (P) straight across toward node 2 (A)
    const swept = findSweptHitNodeIndices(
      { x: nodes[0].x, y: nodes[0].y },
      { x: nodes[2].x, y: nodes[2].y },
      nodes,
    );
    expect(swept[0]).toBe(0);
    expect(swept[swept.length - 1]).toBe(2);
  });

  it('appends new nodes, ignores duplicates, and backtracks when revisiting predecessor', () => {
    let path: readonly number[] = [];
    path = resolveSwipePathTransition(path, 0); // P
    expect(path).toEqual([0]);

    path = resolveSwipePathTransition(path, 0); // staying on P -> no-op
    expect(path).toEqual([0]);

    path = resolveSwipePathTransition(path, 1); // E
    path = resolveSwipePathTransition(path, 2); // A
    expect(path).toEqual([0, 1, 2]);

    // Revisiting non-adjacent node 0 is ignored
    path = resolveSwipePathTransition(path, 0);
    expect(path).toEqual([0, 1, 2]);

    // Revisiting immediate predecessor 1 backtracks (pops 2)
    path = resolveSwipePathTransition(path, 1);
    expect(path).toEqual([0, 1]);

    // Revisiting 0 backtracks again (pops 1)
    path = resolveSwipePathTransition(path, 0);
    expect(path).toEqual([0]);
  });

  it('resolves swept swipe paths end-to-end and builds the selected word', () => {
    let path: readonly number[] = [0]; // P
    path = resolveSweptSwipePath(
      path,
      { x: nodes[0].x, y: nodes[0].y },
      { x: nodes[1].x, y: nodes[1].y },
      nodes,
    );
    path = resolveSweptSwipePath(
      path,
      { x: nodes[1].x, y: nodes[1].y },
      { x: nodes[2].x, y: nodes[2].y },
      nodes,
    );
    path = resolveSweptSwipePath(
      path,
      { x: nodes[2].x, y: nodes[2].y },
      { x: nodes[3].x, y: nodes[3].y },
      nodes,
    );

    expect(path).toEqual([0, 1, 2, 3]);
    expect(buildWordFromPath(path, letters)).toBe('PEAK');
  });
});
