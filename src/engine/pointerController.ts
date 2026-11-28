import type { Point2D } from '../core/types';

export interface PointerHandlers {
  onPointerStart: (point: Point2D) => void;
  onPointerMove: (point: Point2D) => void;
  onPointerEnd: () => void;
  onPointerCancel: () => void;
}

/**
 * Native Pointer Events bridge for the HTML5 <canvas>.
 * Uses pointer capture so fast mobile/iPad thumb drags remain smooth and
 * never trigger accidental page scrolling.
 */
export class CanvasPointerController {
  private readonly canvas: HTMLCanvasElement;
  private readonly handlers: PointerHandlers;
  private activePointerId: number | null = null;

  constructor(canvas: HTMLCanvasElement, handlers: PointerHandlers) {
    this.canvas = canvas;
    this.handlers = handlers;

    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerup', this.handlePointerUp);
    this.canvas.addEventListener('pointercancel', this.handlePointerCancel);
  }

  private toCanvasPoint(event: PointerEvent): Point2D {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (this.activePointerId !== null) return;
    if (event.button !== 0 && event.pointerType === 'mouse') return;

    event.preventDefault();
    this.activePointerId = event.pointerId;
    try {
      this.canvas.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events where pointerId is not registered
    }
    this.handlers.onPointerStart(this.toCanvasPoint(event));
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (this.activePointerId !== event.pointerId) return;
    event.preventDefault();
    this.handlers.onPointerMove(this.toCanvasPoint(event));
  };

  private readonly handlePointerUp = (event: PointerEvent): void => {
    if (this.activePointerId !== event.pointerId) return;
    event.preventDefault();
    this.releasePointer(event.pointerId);
    this.handlers.onPointerEnd();
  };

  private readonly handlePointerCancel = (event: PointerEvent): void => {
    if (this.activePointerId !== event.pointerId) return;
    this.releasePointer(event.pointerId);
    this.handlers.onPointerCancel();
  };

  private releasePointer(pointerId: number): void {
    this.activePointerId = null;
    try {
      if (this.canvas.hasPointerCapture(pointerId)) {
        this.canvas.releasePointerCapture(pointerId);
      }
    } catch {
      // Ignore synthetic event cleanup errors
    }
  }

  public destroy(): void {
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
    this.canvas.removeEventListener('pointercancel', this.handlePointerCancel);
    this.activePointerId = null;
  }
}
