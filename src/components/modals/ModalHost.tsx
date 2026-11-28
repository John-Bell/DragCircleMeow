import { useState } from 'react';
import { BONUS_WORD_COIN_REWARD } from '../../core/hints/hintSelector';
import { LEVELS } from '../../data/levels';
import { useGameStore } from '../../store/gameStore';
import { CloseIcon, CoinIcon } from '../icons/AlpineIcons';

export function ModalHost() {
  const activeModal = useGameStore((s) => s.ui.activeModal);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  if (activeModal === 'none') {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-40 bg-scrim-dark/70 backdrop-blur-sm flex items-center justify-center p-page-margin"
      onClick={(e) => {
        if (e.target === e.currentTarget && activeModal !== 'levelComplete') {
          setActiveModal('none');
        }
      }}
    >
      <div className="w-full max-w-sm rounded-xl bg-dark-surface-container-low/95 border border-white/15 shadow-2xl p-gutter-xl text-dark-on-surface animate-overlay-enter">
        {activeModal === 'settings' && <SettingsModalContent />}
        {activeModal === 'levelComplete' && <LevelCompleteModalContent />}
        {activeModal === 'bonusWords' && <BonusWordsModalContent />}
      </div>
    </div>
  );
}

function SettingsModalContent() {
  const settings = useGameStore((s) => s.ui.settings);
  const currentLevelId = useGameStore((s) => s.player.currentLevelId);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const loadLevel = useGameStore((s) => s.loadLevel);
  const resetProgress = useGameStore((s) => s.resetProgress);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  const [jumpInput, setJumpInput] = useState(String(currentLevelId));

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseInt(jumpInput, 10);
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 99999) {
      void loadLevel(parsed);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between">
        <h2 className="font-headline text-headline-md uppercase text-on-forest-tile">
          Settings
        </h2>
        <button
          type="button"
          onClick={() => setActiveModal('none')}
          aria-label="Close settings"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface-container-high text-dark-on-surface hover:bg-forest-tile transition-transform duration-tile-press active:scale-95 cursor-pointer"
        >
          <CloseIcon className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-col gap-gutter-sm">
        <label className="flex items-center justify-between px-gutter-lg py-gutter-md rounded-lg bg-dark-surface-container border border-white/10 cursor-pointer">
          <span className="font-title text-title-md">Sound cues</span>
          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={(e) => void updateSettings({ soundEnabled: e.target.checked })}
            className="w-5 h-5 accent-gold-accent cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between px-gutter-lg py-gutter-md rounded-lg bg-dark-surface-container border border-white/10 cursor-pointer">
          <span className="font-title text-title-md">Haptic feedback</span>
          <input
            type="checkbox"
            checked={settings.hapticsEnabled}
            onChange={(e) => void updateSettings({ hapticsEnabled: e.target.checked })}
            className="w-5 h-5 accent-gold-accent cursor-pointer"
          />
        </label>
      </div>

      <div className="flex flex-col gap-gutter-sm">
        <span className="font-label text-label-sm uppercase text-dark-on-surface-variant">
          Opening campaign (1–12)
        </span>
        <div className="grid grid-cols-4 gap-gutter-sm">
          {LEVELS.map((lvl) => {
            const isActive = lvl.id === currentLevelId;
            return (
              <button
                key={lvl.id}
                type="button"
                title={`Level ${lvl.id}: ${lvl.title} (${lvl.letters.length} letters)`}
                onClick={() => void loadLevel(lvl.id)}
                className={`py-2 px-2 rounded-lg font-mono-num text-label-lg tabular-nums transition-transform duration-tile-press active:scale-95 cursor-pointer ${
                  isActive
                    ? 'bg-gold-accent text-on-gold-accent border-b-2 border-wood-tile-edge'
                    : 'bg-dark-surface-container-high text-dark-on-surface border border-white/10 hover:bg-forest-tile'
                }`}
              >
                {lvl.id}
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleJumpSubmit} className="flex flex-col gap-gutter-xs">
        <label
          htmlFor="level-jump-input"
          className="font-label text-label-sm uppercase text-dark-on-surface-variant"
        >
          Endless UK levels (13 – 99999)
        </label>
        <div className="flex items-center gap-gutter-sm">
          <input
            id="level-jump-input"
            type="number"
            min={1}
            max={99999}
            value={jumpInput}
            onChange={(e) => setJumpInput(e.target.value)}
            className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-dark-surface-container border border-white/15 text-dark-on-surface font-mono-num text-label-lg tabular-nums focus:outline-2 focus:outline-gold-accent"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-forest-tile text-on-forest-tile font-label text-label-lg uppercase border border-white/20 hover:brightness-110 transition-transform duration-tile-press active:scale-95 cursor-pointer"
          >
            Go
          </button>
        </div>
      </form>

      <button
        type="button"
        onClick={() => void resetProgress()}
        className="mt-1 py-2.5 px-4 rounded-lg bg-dark-surface-container border border-dark-error/40 text-dark-error font-body text-body-md hover:bg-dark-error-container/30 transition-transform duration-tile-press active:scale-95 cursor-pointer"
      >
        Reset local progress
      </button>
    </div>
  );
}

function LevelCompleteModalContent() {
  const currentLevel = useGameStore((s) => s.puzzle.currentLevel);
  const solvedCount = useGameStore((s) => s.puzzle.solvedWords.length);
  const bonusCount = useGameStore((s) => s.puzzle.bonusWords.length);
  const advanceLevel = useGameStore((s) => s.advanceLevel);

  if (!currentLevel) return null;

  return (
    <div className="flex flex-col items-center text-center gap-gutter-lg">
      <span className="px-3 py-1 rounded-full bg-gold-container text-on-gold-container font-label text-label-sm uppercase">
        Level {currentLevel.id} Complete
      </span>

      <h2 className="font-display text-display-lg-mobile uppercase text-on-forest-tile">
        {currentLevel.title}
      </h2>

      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold-accent text-on-gold-accent border border-white/40 shadow-lg tabular-nums">
        <CoinIcon className="w-5 h-5" />
        <span className="font-mono-num text-label-lg">
          +{currentLevel.rewardCoins} Coins
        </span>
      </div>

      <p className="font-body text-body-md text-dark-on-surface-variant">
        {solvedCount} crossword words solved
        {bonusCount > 0 ? ` • ${bonusCount} bonus words found` : ''}
      </p>

      <button
        type="button"
        onClick={() => void advanceLevel()}
        className="w-full py-3 px-6 rounded-full bg-forest-tile text-on-forest-tile font-headline text-headline-md uppercase border border-white/20 shadow-lg transition-transform duration-tile-press ease-tile-press hover:brightness-110 active:scale-95 cursor-pointer"
      >
        Next Level
      </button>
    </div>
  );
}

function BonusWordsModalContent() {
  const bonusWords = useGameStore((s) => s.puzzle.bonusWords);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between">
        <h2 className="font-headline text-headline-md uppercase text-on-forest-tile">
          Bonus Words
        </h2>
        <button
          type="button"
          onClick={() => setActiveModal('none')}
          aria-label="Close bonus words"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface-container-high text-dark-on-surface hover:bg-forest-tile transition-transform duration-tile-press active:scale-95 cursor-pointer"
        >
          <CloseIcon className="w-5 h-5" />
        </button>
      </div>

      <p className="font-body text-body-md text-dark-on-surface-variant">
        Extra valid UK words earn +{BONUS_WORD_COIN_REWARD} coins each.
      </p>

      {bonusWords.length === 0 ? (
        <div className="py-6 text-center rounded-lg bg-dark-surface-container border border-white/10 font-body text-body-md text-dark-on-surface-variant">
          No bonus words discovered on this level yet.
        </div>
      ) : (
        <div className="flex flex-wrap gap-gutter-sm max-h-48 overflow-y-auto">
          {bonusWords.map((word) => (
            <span
              key={word}
              className="px-3 py-1 rounded-full bg-wood-tile text-on-wood-tile border-b-2 border-wood-tile-edge font-tile text-label-lg uppercase"
            >
              {word}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
