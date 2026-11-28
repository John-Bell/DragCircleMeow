import { useEffect, useRef } from 'react';
import { WheelEngine } from '../../engine/wheelEngine';
import { useGameStore } from '../../store/gameStore';
import { ActiveWordPill } from './ActiveWordPill';

/**
 * STRICT UI-TO-ENGINE BOUNDARY.
 *
 * Mounts the native HTML5 <canvas> inside #engine-canvas-placeholder and hands
 * its DOM reference via useRef to WheelEngine. All pointer tracking, hit-testing,
 * and 60fps swipe trail rendering execute outside React's lifecycle.
 */
export function WheelCanvasHost() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<WheelEngine | null>(null);

  const wheelLetters = useGameStore((s) => s.puzzle.wheelLetters);
  const isLevelComplete = useGameStore((s) => s.puzzle.isLevelComplete);
  const isTargetMode = useGameStore((s) => s.puzzle.isTargetMode);
  const activeModal = useGameStore((s) => s.ui.activeModal);

  // Mount WheelEngine once and clean up strictly on unmount
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const initialLetters = useGameStore.getState().puzzle.wheelLetters;
    const engine = new WheelEngine(canvas, initialLetters, {
      onSelectionChange: (word) => {
        useGameStore.getState().setActivePreviewWord(word);
      },
      onWordCommit: (word) => {
        useGameStore.getState().submitWord(word);
      },
    });

    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // Imperatively push letter order changes (level load or shuffle) to the engine
  useEffect(() => {
    engineRef.current?.setLetters(wheelLetters, { animate: true });
  }, [wheelLetters]);

  // Disable wheel input while modals, completion state, or target mode are active
  useEffect(() => {
    const shouldDisable =
      isLevelComplete || isTargetMode || activeModal !== 'none';
    engineRef.current?.setDisabled(shouldDisable);
  }, [isLevelComplete, isTargetMode, activeModal]);

  return (
    <section
      aria-label="Letter wheel area"
      className="relative w-full flex-1 flex items-center justify-center min-h-0 pb-6 sm:pb-10"
    >
      {/* Subtle Circular Radial Glow behind the Wheel */}
      <div
        aria-hidden="true"
        className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-radial from-gold-accent/20 via-forest-tile/35 to-transparent blur-2xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-forest-tile/35 border border-white/15 shadow-2xl backdrop-blur-sm pointer-events-none"
      />

      {/* Dedicated Canvas Engine Mount Container (No HTML letter buttons) */}
      <div
        id="engine-canvas-placeholder"
        className="relative z-10 w-64 h-64 sm:w-80 sm:h-80 rounded-full flex items-center justify-center touch-none"
        aria-label="Interactive letter wheel canvas"
      >
        <ActiveWordPill />
        <canvas
          ref={canvasRef}
          className="w-full h-full block rounded-full touch-none cursor-pointer"
        />
      </div>
    </section>
  );
}
