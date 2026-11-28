import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/gameStore';

/**
 * Isolated leaf subscriber for the floating word preview pill above the wheel.
 * Receives ONLY discrete letter-selection transitions from WheelEngine, never
 * 60fps pointer coordinates, keeping React rendering near-zero during swipes.
 */
export function ActiveWordPill() {
  const previewWord = useGameStore((s) => s.ui.activePreviewWord);
  const lastFeedback = useGameStore((s) => s.puzzle.lastFeedback);
  const [visibleFeedbackId, setVisibleFeedbackId] = useState<number | null>(null);

  useEffect(() => {
    if (!lastFeedback || !lastFeedback.message) {
      setVisibleFeedbackId(null);
      return;
    }

    setVisibleFeedbackId(lastFeedback.id);
    const timer = window.setTimeout(() => {
      setVisibleFeedbackId((current) =>
        current === lastFeedback.id ? null : current,
      );
    }, 1600);

    return () => window.clearTimeout(timer);
  }, [lastFeedback]);

  if (previewWord.length > 0) {
    return (
      <div
        aria-live="polite"
        className="absolute -top-12 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-gold-accent text-on-gold-accent shadow-lg border border-white/40 pointer-events-none"
      >
        <span className="font-headline text-headline-md uppercase tracking-widest whitespace-nowrap">
          {previewWord}
        </span>
      </div>
    );
  }

  if (
    lastFeedback &&
    visibleFeedbackId === lastFeedback.id &&
    lastFeedback.message
  ) {
    const isPositive =
      lastFeedback.outcome === 'solved' ||
      lastFeedback.outcome === 'bonus' ||
      lastFeedback.outcome === 'hint_revealed';

    return (
      <div
        role="status"
        aria-live="polite"
        className={`absolute -top-12 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full shadow-lg border pointer-events-none animate-tile-reveal whitespace-nowrap ${
          isPositive
            ? 'bg-forest-tile/95 text-on-forest-tile border-gold-accent/60'
            : 'bg-unsolved-tile/85 text-on-unsolved-tile border-white/20'
        }`}
      >
        <span className="font-label text-label-sm uppercase tracking-wider">
          {lastFeedback.message}
        </span>
      </div>
    );
  }

  return null;
}
