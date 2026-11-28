import {
  buildWordFromPath,
  findHitNodeIndex,
  resolveSweptSwipePath,
} from '../core/geometry/hitDetection';
import { computeWheelLayout } from '../core/geometry/wheelLayout';
import type { Point2D, WheelLetter, WheelNodeLayout } from '../core/types';
import { ALPINE_WHEEL_STYLE } from '../theme/tokens';
import { CanvasPointerController } from './pointerController';
import {
  renderWheelFrame,
  type AnimatedWheelNode,
} from './wheelRenderer2D';

export interface WheelEngineCallbacks {
  /** Fired ONLY on discrete path changes (node added/backtracked/cleared). */
  onSelectionChange: (word: string) => void;
  /** Fired once on pointerup when the player finishes a swipe gesture. */
  onWordCommit: (word: string) => void;
}

interface NodeAnimState {
  currentX: number;
  currentY: number;
  selectProgress: number;
}

/**
 * Native HTML5 <canvas> Letter Wheel Game Engine.
 *
 * Operates completely outside React's render lifecycle via a
 * requestAnimationFrame loop, HiDPI ResizeObserver, and native Pointer Events.
 */
export class WheelEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly callbacks: WheelEngineCallbacks;
  private readonly pointerController: CanvasPointerController;
  private readonly resizeObserver: ResizeObserver;

  private logicalSize = 256;
  private letters: readonly WheelLetter[] = [];
  private targetLayout: readonly WheelNodeLayout[] = [];
  private animStates = new Map<string, NodeAnimState>();

  private selectedIndices: readonly number[] = [];
  private activePointer: Point2D | null = null;
  private lastPointer: Point2D | null = null;
  private isDragging = false;
  private disabled = false;

  private rafId: number | null = null;
  private lastFrameTime = 0;
  private lastEmittedWord = '';
  private destroyed = false;

  constructor(
    canvas: HTMLCanvasElement,
    initialLetters: readonly WheelLetter[],
    callbacks: WheelEngineCallbacks,
  ) {
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Failed to acquire 2D rendering context for WheelEngine');
    }

    this.canvas = canvas;
    this.ctx = context;
    this.callbacks = callbacks;

    this.syncCanvasDimensions();
    this.setLetters(initialLetters, { animate: false });

    this.pointerController = new CanvasPointerController(canvas, {
      onPointerStart: (point) => this.handlePointerStart(point),
      onPointerMove: (point) => this.handlePointerMove(point),
      onPointerEnd: () => this.handlePointerEnd(),
      onPointerCancel: () => this.handlePointerCancel(),
    });

    this.resizeObserver = new ResizeObserver(() => {
      if (this.destroyed) return;
      this.syncCanvasDimensions();
      this.recomputeTargetLayout(false);
      this.scheduleFrame();
    });
    this.resizeObserver.observe(canvas);

    // Re-render once self-hosted Hubot Sans finishes loading
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!this.destroyed) {
          this.scheduleFrame();
        }
      });
    }

    this.scheduleFrame();
  }

  public setLetters(
    letters: readonly WheelLetter[],
    options: { animate?: boolean } = { animate: true },
  ): void {
    this.letters = [...letters];
    this.clearSelection(true);
    this.recomputeTargetLayout(options.animate ?? true);
    this.scheduleFrame();
  }

  public setDisabled(disabled: boolean): void {
    this.disabled = disabled;
    if (disabled) {
      this.clearSelection(true);
      this.scheduleFrame();
    }
  }

  private prefersReducedMotion(): boolean {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private syncCanvasDimensions(): void {
    const rect = this.canvas.getBoundingClientRect();
    const cssSize = Math.max(120, Math.round(Math.min(rect.width, rect.height) || 256));
    const dpr = Math.min(window.devicePixelRatio || 1, 3);

    this.logicalSize = cssSize;
    const backingSize = Math.round(cssSize * dpr);

    if (this.canvas.width !== backingSize || this.canvas.height !== backingSize) {
      this.canvas.width = backingSize;
      this.canvas.height = backingSize;
    }

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private recomputeTargetLayout(animate: boolean): void {
    this.targetLayout = computeWheelLayout(this.letters, this.logicalSize);
    const shouldAnimate = animate && !this.prefersReducedMotion();
    const nextMap = new Map<string, NodeAnimState>();

    for (const node of this.targetLayout) {
      const existing = this.animStates.get(node.id);
      if (existing && shouldAnimate) {
        nextMap.set(node.id, {
          currentX: existing.currentX,
          currentY: existing.currentY,
          selectProgress: existing.selectProgress,
        });
      } else {
        nextMap.set(node.id, {
          currentX: node.x,
          currentY: node.y,
          selectProgress: 0,
        });
      }
    }

    this.animStates = nextMap;
  }

  private handlePointerStart(point: Point2D): void {
    if (this.disabled || this.targetLayout.length === 0) return;

    const hitIndex = findHitNodeIndex(point, this.targetLayout);
    if (hitIndex === -1) return;

    this.isDragging = true;
    this.activePointer = point;
    this.lastPointer = point;
    this.selectedIndices = [hitIndex];
    this.emitSelectionIfChanged();
    this.scheduleFrame();
  }

  private handlePointerMove(point: Point2D): void {
    if (!this.isDragging || this.disabled) return;

    const prev = this.lastPointer ?? point;
    this.activePointer = point;
    this.lastPointer = point;

    const nextPath = resolveSweptSwipePath(
      this.selectedIndices,
      prev,
      point,
      this.targetLayout,
    );

    if (nextPath !== this.selectedIndices) {
      this.selectedIndices = nextPath;
      this.emitSelectionIfChanged();
    }

    this.scheduleFrame();
  }

  private handlePointerEnd(): void {
    if (!this.isDragging) return;

    const committedWord = buildWordFromPath(this.selectedIndices, this.letters);
    this.clearSelection(true);
    this.scheduleFrame();

    if (committedWord.length > 0) {
      this.callbacks.onWordCommit(committedWord);
    }
  }

  private handlePointerCancel(): void {
    if (!this.isDragging) return;
    this.clearSelection(true);
    this.scheduleFrame();
  }

  private clearSelection(notify: boolean): void {
    this.isDragging = false;
    this.activePointer = null;
    this.lastPointer = null;
    this.selectedIndices = [];
    if (notify) {
      this.emitSelectionIfChanged();
    }
  }

  private emitSelectionIfChanged(): void {
    const word = buildWordFromPath(this.selectedIndices, this.letters);
    if (word !== this.lastEmittedWord) {
      this.lastEmittedWord = word;
      this.callbacks.onSelectionChange(word);
    }
  }

  private scheduleFrame(): void {
    if (this.destroyed || this.rafId !== null) return;
    this.lastFrameTime = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  private readonly tick = (timestamp: number): void => {
    this.rafId = null;
    if (this.destroyed) return;

    const dtMs = Math.min(50, Math.max(0, timestamp - this.lastFrameTime));
    this.lastFrameTime = timestamp;

    const reducedMotion = this.prefersReducedMotion();
    const posFactor = reducedMotion
      ? 1
      : 1 - Math.exp(-dtMs / (ALPINE_WHEEL_STYLE.shuffleDurationMs * 0.35));
    const selectFactor = reducedMotion
      ? 1
      : 1 - Math.exp(-dtMs / (ALPINE_WHEEL_STYLE.transitionDurationMs * 0.45));

    const selectedSet = new Set(this.selectedIndices);
    let stillAnimating = false;
    const renderNodes: AnimatedWheelNode[] = [];

    for (const node of this.targetLayout) {
      const state = this.animStates.get(node.id) ?? {
        currentX: node.x,
        currentY: node.y,
        selectProgress: 0,
      };
      const isSelected = selectedSet.has(node.index);
      const targetSelect = isSelected ? 1 : 0;

      const dx = node.x - state.currentX;
      const dy = node.y - state.currentY;
      const ds = targetSelect - state.selectProgress;

      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
        state.currentX += dx * posFactor;
        state.currentY += dy * posFactor;
        stillAnimating = true;
      } else {
        state.currentX = node.x;
        state.currentY = node.y;
      }

      if (Math.abs(ds) > 0.01) {
        state.selectProgress += ds * selectFactor;
        stillAnimating = true;
      } else {
        state.selectProgress = targetSelect;
      }

      this.animStates.set(node.id, state);
      renderNodes.push({
        id: node.id,
        char: node.char,
        x: state.currentX,
        y: state.currentY,
        radius: node.radius,
        selected: isSelected,
        selectProgress: state.selectProgress,
      });
    }

    renderWheelFrame(this.ctx, {
      width: this.logicalSize,
      height: this.logicalSize,
      nodes: renderNodes,
      selectedIndices: this.selectedIndices,
      activePointer: this.activePointer,
      isDragging: this.isDragging,
    });

    if (stillAnimating || this.isDragging) {
      this.rafId = requestAnimationFrame(this.tick);
    }
  };

  public destroy(): void {
    this.destroyed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.pointerController.destroy();
    this.resizeObserver.disconnect();
  }
}
