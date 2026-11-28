import { useGameStore } from '../../store/gameStore';
import { CoinIcon, TuneIcon } from '../icons/AlpineIcons';

export function TopHudBar() {
  const levelId = useGameStore((s) => s.player.currentLevelId);
  const levelTitle = useGameStore((s) => s.puzzle.currentLevel?.title ?? '');
  const coins = useGameStore((s) => s.player.coins);
  const isTargetMode = useGameStore((s) => s.puzzle.isTargetMode);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  return (
    <header className="relative z-10 w-full max-w-2xl mx-auto px-page-margin sm:px-section pt-4 sm:pt-6 pb-2 flex items-center justify-between gap-gutter-sm">
      {/* Left: Settings Icon Button */}
      <div className="flex items-center gap-gutter-sm shrink-0">
        <button
          type="button"
          onClick={() => setActiveModal('settings')}
          aria-label="Settings and pause menu"
          className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-forest-tile/90 text-on-forest-tile border border-white/20 shadow-lg backdrop-blur-sm transition-transform duration-tile-press ease-tile-press hover:bg-forest-tile active:scale-95 focus-visible:outline-2 focus-visible:outline-gold-accent cursor-pointer"
        >
          <TuneIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Center: Level Indicator */}
      <div className="flex flex-col items-center min-w-0">
        <h1 className="font-headline text-headline-md sm:text-display-lg-mobile text-on-forest-tile uppercase drop-shadow-md tabular-nums">
          LEVEL {levelId}
        </h1>
        {isTargetMode ? (
          <span className="font-label text-label-sm text-gold-accent drop-shadow-sm">
            Tap any hidden tile
          </span>
        ) : levelTitle ? (
          <span className="font-label text-label-sm text-on-unsolved-tile/80 drop-shadow-sm">
            {levelTitle}
          </span>
        ) : null}
      </div>

      {/* Right: Gold Coins Badge */}
      <div className="flex items-center justify-end shrink-0">
        <span
          role="status"
          aria-label={`Coins: ${coins}`}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-gold-accent text-on-gold-accent shadow-lg border border-white/40 tabular-nums"
        >
          <CoinIcon className="w-4 h-4 shrink-0" />
          <span className="font-mono-num text-label-lg whitespace-nowrap">
            Coins: {coins}
          </span>
        </span>
      </div>
    </header>
  );
}
