import { useEffect } from 'react';
import { CrosswordGrid } from './components/grid/CrosswordGrid';
import { TopHudBar } from './components/hud/TopHudBar';
import { UtilityActionBar } from './components/hud/UtilityActionBar';
import { ModalHost } from './components/modals/ModalHost';
import { WheelCanvasHost } from './components/wheel/WheelCanvasHost';
import { useGameStore } from './store/gameStore';

export function App() {
  const isHydrated = useGameStore((s) => s.ui.isHydrated);
  const hydrateFromDb = useGameStore((s) => s.hydrateFromDb);

  useEffect(() => {
    void hydrateFromDb();
  }, [hydrateFromDb]);

  return (
    <div className="relative w-full h-dvh min-h-dvh overflow-hidden flex flex-col justify-between bg-scrim-dark">
      {/* Full-bleed Local Offline Alpine Lake Backdrop + Contrast Scrim */}
      <img
        src={`${import.meta.env.BASE_URL}alpine-backdrop.jpg`}
        alt="Serene alpine lake and pine-covered mountain peaks"
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-scrim-dark/30 via-scrim-dark/15 to-scrim-dark/80 pointer-events-none"
      />

      {isHydrated ? (
        <>
          <TopHudBar />

          <main className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-page-margin sm:px-section flex flex-col items-center justify-between py-2 sm:py-6 min-h-0">
            <CrosswordGrid />
            <WheelCanvasHost />
          </main>

          <UtilityActionBar />
          <ModalHost />
        </>
      ) : (
        <div className="relative z-10 flex-1 flex items-center justify-center">
          <span className="font-headline text-headline-md uppercase text-on-forest-tile tracking-widest">
            ALPINE WORDCRAFT
          </span>
        </div>
      )}
    </div>
  );
}
