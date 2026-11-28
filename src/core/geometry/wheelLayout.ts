import type { WheelLetter, WheelNodeLayout } from '../types';

export interface WheelMetrics {
  readonly centerX: number;
  readonly centerY: number;
  readonly orbitRadius: number;
  readonly nodeRadius: number;
}

/**
 * Computes responsive wheel geometry so letter nodes sit comfortably
 * inside the circular canvas without clipping on scale-105 + 4px bevel.
 */
export function computeWheelMetrics(
  canvasSize: number,
  letterCount: number,
): WheelMetrics {
  const safeSize = Math.max(0, canvasSize);
  const center = safeSize / 2;
  const count = Math.max(1, letterCount);

  // Base node diameter matches Stitch reference (~56px on a 288px wheel -> ~0.097 radius ratio)
  const baseRadiusRatio = count <= 5 ? 0.105 : count === 6 ? 0.096 : 0.086;
  const rawNodeRadius = safeSize * baseRadiusRatio;

  // Orbit radius leaves outer margin for node radius * 1.05 scale + bevel + shadow
  const outerMargin = rawNodeRadius * 1.28 + 6;
  const maxOrbit = Math.max(0, center - outerMargin);

  // Prevent adjacent nodes from overlapping when letterCount is high
  const chordLimitRadius =
    count > 1 ? maxOrbit * Math.sin(Math.PI / count) * 0.84 : rawNodeRadius;

  const nodeRadius = Math.max(0, Math.min(rawNodeRadius, chordLimitRadius));

  return {
    centerX: center,
    centerY: center,
    orbitRadius: count === 1 ? 0 : maxOrbit,
    nodeRadius,
  };
}

/**
 * Positions letters evenly around a circle starting at 12 o'clock (-PI / 2)
 * and advancing clockwise, matching designs/letter_wheel_selection_state/code.html.
 */
export function computeWheelLayout(
  letters: readonly WheelLetter[],
  canvasSize: number,
): readonly WheelNodeLayout[] {
  if (letters.length === 0) {
    return [];
  }

  const metrics = computeWheelMetrics(canvasSize, letters.length);
  const angleStep = (Math.PI * 2) / letters.length;
  const startAngle = -Math.PI / 2;

  return letters.map((letter, index) => {
    const angleRad = startAngle + index * angleStep;
    return {
      id: letter.id,
      char: letter.char.toUpperCase(),
      index,
      angleRad,
      x: metrics.centerX + Math.cos(angleRad) * metrics.orbitRadius,
      y: metrics.centerY + Math.sin(angleRad) * metrics.orbitRadius,
      radius: metrics.nodeRadius,
    };
  });
}
