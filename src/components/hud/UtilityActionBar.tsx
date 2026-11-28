import {
  HINT_COIN_COST,
  TARGET_HINT_COIN_COST,
} from '../../core/hints/hintSelector';
import { useGameStore } from '../../store/gameStore';
import {
  LightbulbIcon,
  ShuffleIcon,
  StarBookIcon,
  TargetIcon,
} from '../icons/AlpineIcons';

export function UtilityActionBar() {
  const shuffleWheel = useGameStore((s) => s.shuffleWheel);
  const useRandomHint = useGameStore((s) => s.useRandomHint);
  const toggleTargetMode = useGameStore((s) => s.toggleTargetMode);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const isTargetMode = useGameStore((s) => s.puzzle.isTargetMode);
  const bonusCount = useGameStore((s) => s.puzzle.bonusWords.length);

  return (
    <>
      {/* Bottom-Left: Bonus Words Counter Button */}
      <div className="fixed bottom-6 left-5 sm:bottom-10 sm:left-8 z-20">
        <button
          type="button"
          onClick={() => setActiveModal('bonusWords')}
          aria-label={`Bonus words found: ${bonusCount}`}
          className="relative inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-forest-tile/90 text-on-forest-tile border border-white/20 shadow-lg backdrop-blur-sm transition-transform duration-tile-press ease-tile-press hover:bg-forest-tile active:scale-95 focus-visible:outline-2 focus-visible:outline-gold-accent cursor-pointer"
        >
          <StarBookIcon className="w-5 h-5 text-gold-accent" />
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-gold-accent text-on-gold-accent font-mono-num text-[11px] font-bold flex items-center justify-center border border-white/40 tabular-nums">
            {bonusCount}
          </span>
        </button>
      </div>

      {/* Bottom-Right: Floating Circular Utility Buttons (Shuffle, Hint, Target) */}
      <nav
        aria-label="Puzzle utilities"
        className="fixed bottom-6 right-5 sm:bottom-10 sm:right-8 z-20 flex flex-col sm:flex-row items-center gap-gutter-md"
      >
        {/* Shuffle */}
        <button
          type="button"
          onClick={() => shuffleWheel()}
          aria-label="Shuffle letters"
          title="Shuffle letters"
          className="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-forest-tile/90 text-on-forest-tile border border-white/20 shadow-lg backdrop-blur-sm transition-transform duration-tile-press ease-tile-press hover:bg-forest-tile active:scale-95 focus-visible:outline-2 focus-visible:outline-gold-accent cursor-pointer"
        >
          <ShuffleIcon className="w-5 h-5" />
        </button>

        {/* Random Hint (25 Coins) */}
        <button
          type="button"
          onClick={() => useRandomHint()}
          aria-label={`Reveal letter hint (${HINT_COIN_COST} coins)`}
          title={`Reveal letter hint (${HINT_COIN_COST} coins)`}
          className="relative inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gold-accent text-on-gold-accent border-b-2 border-wood-tile-edge shadow-lg transition-transform duration-tile-press ease-tile-press hover:brightness-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
        >
          <LightbulbIcon className="w-5 h-5" />
          <span className="absolute -bottom-1.5 px-1.5 py-0.5 rounded-full bg-gold-container text-on-gold-container font-mono-num text-[10px] leading-none font-bold tabular-nums border border-white/20">
            {HINT_COIN_COST}
          </span>
        </button>

        {/* Target Specific Tile Hint (40 Coins) */}
        <button
          type="button"
          onClick={() => toggleTargetMode()}
          aria-pressed={isTargetMode}
          aria-label={`Target specific tile (${TARGET_HINT_COIN_COST} coins)`}
          title={`Target specific tile (${TARGET_HINT_COIN_COST} coins)`}
          className={`relative inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full shadow-lg backdrop-blur-sm transition-transform duration-tile-press ease-tile-press active:scale-95 focus-visible:outline-2 focus-visible:outline-gold-accent cursor-pointer ${
            isTargetMode
              ? 'bg-gold-accent text-on-gold-accent border-2 border-white ring-2 ring-gold-accent/60'
              : 'bg-forest-tile/90 text-on-forest-tile border border-white/20 hover:bg-forest-tile'
          }`}
        >
          <TargetIcon className="w-5 h-5" />
          <span className="absolute -bottom-1.5 px-1.5 py-0.5 rounded-full bg-unsolved-tile text-on-unsolved-tile font-mono-num text-[10px] leading-none font-bold tabular-nums border border-white/20">
            {TARGET_HINT_COIN_COST}
          </span>
        </button>
      </nav>
    </>
  );
}
