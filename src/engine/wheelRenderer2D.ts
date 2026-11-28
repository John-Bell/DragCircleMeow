import type { Point2D } from '../core/types';
import { ALPINE_TYPOGRAPHY, ALPINE_WHEEL_STYLE } from '../theme/tokens';

export interface AnimatedWheelNode {
  readonly id: string;
  readonly char: string;
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly selected: boolean;
  /** Smooth 0..1 interpolation of selection highlight/scale */
  readonly selectProgress: number;
}

export interface WheelRenderFrame {
  readonly width: number;
  readonly height: number;
  readonly nodes: readonly AnimatedWheelNode[];
  readonly selectedIndices: readonly number[];
  readonly activePointer: Point2D | null;
  readonly isDragging: boolean;
}

/**
 * Pure Canvas 2D renderer for the Alpine Wordcraft letter wheel.
 * Strictly consumes immutable tokens from src/theme/tokens.ts.
 */
export function renderWheelFrame(
  ctx: CanvasRenderingContext2D,
  frame: WheelRenderFrame,
): void {
  ctx.clearRect(0, 0, frame.width, frame.height);

  drawConnectorPath(ctx, frame);

  for (let i = 0; i < frame.nodes.length; i += 1) {
    drawLetterNode(ctx, frame.nodes[i], frame.width);
  }
}

function drawConnectorPath(
  ctx: CanvasRenderingContext2D,
  frame: WheelRenderFrame,
): void {
  const { selectedIndices, nodes, activePointer, isDragging } = frame;
  if (selectedIndices.length === 0) {
    return;
  }

  const first = nodes[selectedIndices[0]];
  if (!first) return;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(first.x, first.y);

  for (let i = 1; i < selectedIndices.length; i += 1) {
    const node = nodes[selectedIndices[i]];
    if (node) {
      ctx.lineTo(node.x, node.y);
    }
  }

  if (isDragging && activePointer) {
    ctx.lineTo(activePointer.x, activePointer.y);
  }

  ctx.strokeStyle = ALPINE_WHEEL_STYLE.connectorStrokeColor;
  ctx.lineWidth = ALPINE_WHEEL_STYLE.connectorStrokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = ALPINE_WHEEL_STYLE.connectorOpacity;
  ctx.stroke();
  ctx.restore();
}

function drawLetterNode(
  ctx: CanvasRenderingContext2D,
  node: AnimatedWheelNode,
  canvasSize: number,
): void {
  const scale =
    1 + (ALPINE_WHEEL_STYLE.selectedScale - 1) * node.selectProgress;
  const r = node.radius * scale;
  const bevel = ALPINE_WHEEL_STYLE.bevelDepthPx;

  ctx.save();

  // Ambient drop shadow + 4px tactile bottom bevel (#4C2700)
  ctx.save();
  ctx.shadowColor = ALPINE_WHEEL_STYLE.nodeShadowColor;
  ctx.shadowBlur = ALPINE_WHEEL_STYLE.nodeShadowBlur;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = ALPINE_WHEEL_STYLE.nodeShadowOffsetY;
  ctx.beginPath();
  ctx.arc(node.x, node.y + bevel * 0.85, r, 0, Math.PI * 2);
  ctx.fillStyle = ALPINE_WHEEL_STYLE.bevelColor;
  ctx.fill();
  ctx.restore();

  // Main tactile wood (#835425) or selected gold (#F6BE39) circle
  ctx.beginPath();
  ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
  ctx.fillStyle = node.selected
    ? ALPINE_WHEEL_STYLE.selectedFill
    : ALPINE_WHEEL_STYLE.restingFill;
  ctx.fill();

  // Crisp 1px top highlight bevel simulating border-t border-white/25
  ctx.beginPath();
  ctx.arc(node.x, node.y, r - 0.75, Math.PI * 1.15, Math.PI * 1.85);
  ctx.strokeStyle = node.selected
    ? ALPINE_WHEEL_STYLE.selectedTopHighlight
    : ALPINE_WHEEL_STYLE.restingTopHighlight;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Bold uppercase Hubot Sans letter
  const fontSize = Math.round(
    canvasSize >= 300
      ? Math.min(ALPINE_TYPOGRAPHY.tileLgPx, r * 0.92)
      : Math.min(ALPINE_TYPOGRAPHY.tileMdPx, r * 0.88),
  );
  ctx.font = `${ALPINE_TYPOGRAPHY.tileFontWeight} ${fontSize}px ${ALPINE_TYPOGRAPHY.tileFontFamily}`;
  ctx.fillStyle = node.selected
    ? ALPINE_WHEEL_STYLE.selectedText
    : ALPINE_WHEEL_STYLE.restingText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(node.char, node.x, node.y + 1);

  ctx.restore();
}
