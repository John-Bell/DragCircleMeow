import { describe, expect, it } from 'vitest';
import { computeWheelLayout, computeWheelMetrics } from './wheelLayout';
import { createWheelLetters } from '../puzzle/shuffle';

describe('wheelLayout', () => {
  it('returns an empty array when given zero letters', () => {
    expect(computeWheelLayout([], 288)).toEqual([]);
  });

  it('positions the first letter at 12 oclock (-PI/2) and advances clockwise', () => {
    const letters = createWheelLetters(['P', 'E', 'A', 'K', 'S']);
    const layout = computeWheelLayout(letters, 288);

    expect(layout).toHaveLength(5);
    // Index 0 sits directly at top center (x = center, y < center)
    expect(layout[0].x).toBeCloseTo(144, 5);
    expect(layout[0].y).toBeLessThan(144);
    expect(layout[0].angleRad).toBeCloseTo(-Math.PI / 2, 6);

    // Index 1 sits in the top-right quadrant (72 degrees clockwise from top)
    expect(layout[1].x).toBeGreaterThan(144);
    expect(layout[1].y).toBeLessThan(144);

    // Index 2 sits in the bottom-right quadrant (144 degrees clockwise from top)
    expect(layout[2].x).toBeGreaterThan(144);
    expect(layout[2].y).toBeGreaterThan(144);

    // Index 3 sits in the bottom-left quadrant (216 degrees) — symmetric with index 2
    expect(layout[3].x).toBeCloseTo(288 - layout[2].x, 5);
    expect(layout[3].y).toBeCloseTo(layout[2].y, 5);

    // Index 4 sits in the top-left quadrant (288 degrees) — symmetric with index 1
    expect(layout[4].x).toBeCloseTo(288 - layout[1].x, 5);
    expect(layout[4].y).toBeCloseTo(layout[1].y, 5);
  });

  it('keeps all nodes strictly inside the circular canvas bounds including bevel and scale', () => {
    for (const size of [256, 288, 320]) {
      for (const count of [3, 4, 5, 6, 7, 8]) {
        const chars = Array.from({ length: count }, (_, i) =>
          String.fromCharCode(65 + i),
        );
        const layout = computeWheelLayout(createWheelLetters(chars), size);

        for (const node of layout) {
          const distFromCenter = Math.hypot(node.x - size / 2, node.y - size / 2);
          expect(distFromCenter + node.radius * 1.05).toBeLessThanOrEqual(size / 2);
        }

        // Verify adjacent nodes never overlap
        for (let i = 0; i < layout.length; i += 1) {
          const next = layout[(i + 1) % layout.length];
          const centerDist = Math.hypot(next.x - layout[i].x, next.y - layout[i].y);
          expect(centerDist).toBeGreaterThan(layout[i].radius * 2);
        }
      }
    }
  });

  it('handles zero or negative canvas sizes safely without NaN', () => {
    const metrics = computeWheelMetrics(0, 5);
    expect(metrics.centerX).toBe(0);
    expect(metrics.orbitRadius).toBe(0);
    expect(metrics.nodeRadius).toBe(0);
  });
});
