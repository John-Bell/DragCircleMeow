import { create } from 'zustand';
import {
  findImplicitlyCompletedWords,
  isLevelSolved,
  validateWordSubmission,
} from '../core/puzzle/anagramValidator';
import {
  BONUS_WORD_COIN_REWARD,
  canRevealTargetCell,
  HINT_COIN_COST,
  selectRandomHintCell,
  TARGET_HINT_COIN_COST,
} from '../core/hints/hintSelector';
import { toCellKey } from '../core/puzzle/gridProjector';
import { createWheelLetters, shuffleWheelLetters } from '../core/puzzle/shuffle';
import type {
  LevelDefinition,
  WheelLetter,
  WordValidationOutcome,
} from '../core/types';
import { getLevelById, getNextLevelId } from '../data/levels';
import type { LevelProgressRecord, UserSettings } from '../db/database';
import { triggerTactileCue } from '../services/feedbackService';
import {
  createDefaultSettings,
  DEFAULT_STARTING_COINS,
  defaultPersistenceService,
  type PersistenceRepository,
} from '../services/persistenceService';

export type ModalType = 'none' | 'settings' | 'levelComplete' | 'bonusWords';

export interface WordFeedback {
  readonly id: number;
  readonly word: string;
  readonly outcome: WordValidationOutcome | 'insufficient_coins' | 'hint_revealed';
  readonly message: string;
}

export interface PuzzleSlice {
  readonly currentLevel: LevelDefinition | null;
  readonly wheelLetters: readonly WheelLetter[];
  readonly solvedWords: readonly string[];
  readonly bonusWords: readonly string[];
  readonly revealedCells: readonly string[];
  readonly isTargetMode: boolean;
  readonly isLevelComplete: boolean;
  readonly lastFeedback: WordFeedback | null;
}

export interface PlayerSlice {
  readonly coins: number;
  readonly currentLevelId: number;
  readonly highestUnlockedLevel: number;
  readonly totalWordsFound: number;
}

export interface UiSlice {
  readonly isHydrated: boolean;
  readonly activePreviewWord: string;
  readonly activeModal: ModalType;
  readonly settings: UserSettings;
}

export interface GameStoreState {
  readonly puzzle: PuzzleSlice;
  readonly player: PlayerSlice;
  readonly ui: UiSlice;

  hydrateFromDb: () => Promise<void>;
  loadLevel: (levelId: number) => Promise<void>;
  submitWord: (rawWord: string) => WordValidationOutcome;
  shuffleWheel: (rng?: () => number) => void;
  useRandomHint: (rng?: () => number) => boolean;
  toggleTargetMode: () => void;
  revealTargetCell: (row: number, col: number) => boolean;
  advanceLevel: () => Promise<void>;
  setActivePreviewWord: (word: string) => void;
  setActiveModal: (modal: ModalType) => void;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  resetProgress: () => Promise<void>;
}

let feedbackSeq = 0;

function restoreWheelOrder(
  level: LevelDefinition,
  savedOrder?: readonly string[],
): readonly WheelLetter[] {
  const base = createWheelLetters(level.letters);
  if (!savedOrder || savedOrder.length !== base.length) {
    return base;
  }

  const remaining = [...base];
  const ordered: WheelLetter[] = [];
  for (const ch of savedOrder) {
    const idx = remaining.findIndex((item) => item.char === ch.toUpperCase());
    if (idx === -1) {
      return base;
    }
    ordered.push(remaining[idx]);
    remaining.splice(idx, 1);
  }
  return ordered;
}

export function createGameStore(
  persistence: PersistenceRepository = defaultPersistenceService,
) {
  const persistSnapshot = (state: GameStoreState): void => {
    const now = Date.now();
    const { player, puzzle } = state;

    void persistence.saveProfile({
      id: 'local',
      coins: player.coins,
      currentLevelId: player.currentLevelId,
      highestUnlockedLevel: player.highestUnlockedLevel,
      totalWordsFound: player.totalWordsFound,
      updatedAt: now,
    });

    if (puzzle.currentLevel) {
      const record: LevelProgressRecord = {
        levelId: puzzle.currentLevel.id,
        status: puzzle.isLevelComplete ? 'completed' : 'in_progress',
        solvedWords: [...puzzle.solvedWords],
        bonusWords: [...puzzle.bonusWords],
        revealedCells: [...puzzle.revealedCells],
        wheelOrder: puzzle.wheelLetters.map((l) => l.char),
        completedAt: puzzle.isLevelComplete ? now : undefined,
        updatedAt: now,
      };
      void persistence.saveLevelProgress(record);
    }
  };

  return create<GameStoreState>((set, get) => ({
    puzzle: {
      currentLevel: null,
      wheelLetters: [],
      solvedWords: [],
      bonusWords: [],
      revealedCells: [],
      isTargetMode: false,
      isLevelComplete: false,
      lastFeedback: null,
    },
    player: {
      coins: DEFAULT_STARTING_COINS,
      currentLevelId: 1,
      highestUnlockedLevel: 1,
      totalWordsFound: 0,
    },
    ui: {
      isHydrated: false,
      activePreviewWord: '',
      activeModal: 'none',
      settings: createDefaultSettings(),
    },

    async hydrateFromDb(): Promise<void> {
      const [profile, settings] = await Promise.all([
        persistence.loadProfile(),
        persistence.loadSettings(),
      ]);

      const level = getLevelById(profile.currentLevelId);
      const savedProgress = await persistence.loadLevelProgress(level.id);

      const solvedWords = savedProgress ? [...savedProgress.solvedWords] : [];
      const bonusWords = savedProgress ? [...savedProgress.bonusWords] : [];
      const revealedCells = savedProgress ? [...savedProgress.revealedCells] : [];
      const wheelLetters = restoreWheelOrder(level, savedProgress?.wheelOrder);
      const completed = isLevelSolved(level, solvedWords);

      set({
        player: {
          coins: profile.coins,
          currentLevelId: level.id,
          highestUnlockedLevel: profile.highestUnlockedLevel,
          totalWordsFound: profile.totalWordsFound,
        },
        puzzle: {
          currentLevel: level,
          wheelLetters,
          solvedWords,
          bonusWords,
          revealedCells,
          isTargetMode: false,
          isLevelComplete: completed,
          lastFeedback: null,
        },
        ui: {
          isHydrated: true,
          activePreviewWord: '',
          activeModal: completed ? 'levelComplete' : 'none',
          settings: {
            soundEnabled: settings.soundEnabled,
            hapticsEnabled: settings.hapticsEnabled,
            themeMode: settings.themeMode,
          },
        },
      });
    },

    async loadLevel(levelId: number): Promise<void> {
      const level = getLevelById(levelId);
      const savedProgress = await persistence.loadLevelProgress(level.id);

      const solvedWords = savedProgress ? [...savedProgress.solvedWords] : [];
      const bonusWords = savedProgress ? [...savedProgress.bonusWords] : [];
      const revealedCells = savedProgress ? [...savedProgress.revealedCells] : [];
      const wheelLetters = restoreWheelOrder(level, savedProgress?.wheelOrder);
      const completed = isLevelSolved(level, solvedWords);

      set((state) => ({
        player: {
          ...state.player,
          currentLevelId: level.id,
          highestUnlockedLevel: Math.max(
            state.player.highestUnlockedLevel,
            level.id,
          ),
        },
        puzzle: {
          currentLevel: level,
          wheelLetters,
          solvedWords,
          bonusWords,
          revealedCells,
          isTargetMode: false,
          isLevelComplete: completed,
          lastFeedback: null,
        },
        ui: {
          ...state.ui,
          activePreviewWord: '',
          activeModal: 'none',
        },
      }));

      persistSnapshot(get());
    },

    submitWord(rawWord: string): WordValidationOutcome {
      const state = get();
      const level = state.puzzle.currentLevel;
      if (!level) {
        return 'not_a_word';
      }

      const validation = validateWordSubmission(
        rawWord,
        level,
        state.puzzle.solvedWords,
        state.puzzle.bonusWords,
      );

      feedbackSeq += 1;
      const cueOpts = state.ui.settings;

      if (validation.outcome === 'solved') {
        const mergedSolved = [...state.puzzle.solvedWords, validation.word];
        const implicit = findImplicitlyCompletedWords(
          level,
          mergedSolved,
          state.puzzle.revealedCells,
        );
        const nextSolved = [...mergedSolved, ...implicit];
        const completed = isLevelSolved(level, nextSolved);
        const reward = completed ? level.rewardCoins : 0;
        const nextLevelId = getNextLevelId(level.id);

        triggerTactileCue(completed ? 'complete' : 'solved', cueOpts);

        set((prev) => ({
          player: {
            ...prev.player,
            coins: prev.player.coins + reward,
            totalWordsFound: prev.player.totalWordsFound + 1 + implicit.length,
            highestUnlockedLevel: completed
              ? Math.max(prev.player.highestUnlockedLevel, nextLevelId)
              : prev.player.highestUnlockedLevel,
          },
          puzzle: {
            ...prev.puzzle,
            solvedWords: nextSolved,
            isTargetMode: false,
            isLevelComplete: completed,
            lastFeedback: {
              id: feedbackSeq,
              word: validation.word,
              outcome: 'solved',
              message: completed
                ? `Level Complete! +${reward} Coins`
                : validation.word,
            },
          },
          ui: {
            ...prev.ui,
            activePreviewWord: '',
            activeModal: completed ? 'levelComplete' : prev.ui.activeModal,
          },
        }));

        persistSnapshot(get());
        return 'solved';
      }

      if (validation.outcome === 'bonus') {
        triggerTactileCue('bonus', cueOpts);
        set((prev) => ({
          player: {
            ...prev.player,
            coins: prev.player.coins + BONUS_WORD_COIN_REWARD,
            totalWordsFound: prev.player.totalWordsFound + 1,
          },
          puzzle: {
            ...prev.puzzle,
            bonusWords: [...prev.puzzle.bonusWords, validation.word],
            lastFeedback: {
              id: feedbackSeq,
              word: validation.word,
              outcome: 'bonus',
              message: `Bonus Word! +${BONUS_WORD_COIN_REWARD} Coins`,
            },
          },
          ui: {
            ...prev.ui,
            activePreviewWord: '',
          },
        }));

        persistSnapshot(get());
        return 'bonus';
      }

      if (validation.outcome !== 'too_short') {
        triggerTactileCue('invalid', cueOpts);
      }

      const messageMap: Record<
        Exclude<WordValidationOutcome, 'solved' | 'bonus'>,
        string
      > = {
        already_solved: 'Already Found',
        already_bonus: 'Bonus Already Found',
        too_short: '',
        invalid_letters: 'Invalid Letters',
        not_a_word: 'Not in Puzzle',
      };
      const rejectedOutcome = validation.outcome;
      const rejectedMessage = messageMap[rejectedOutcome];

      set((prev) => ({
        puzzle: {
          ...prev.puzzle,
          lastFeedback:
            rejectedOutcome === 'too_short'
              ? prev.puzzle.lastFeedback
              : {
                  id: feedbackSeq,
                  word: validation.word,
                  outcome: rejectedOutcome,
                  message: rejectedMessage,
                },
        },
        ui: {
          ...prev.ui,
          activePreviewWord: '',
        },
      }));

      return rejectedOutcome;
    },

    shuffleWheel(rng?: () => number): void {
      set((prev) => ({
        puzzle: {
          ...prev.puzzle,
          wheelLetters: shuffleWheelLetters(prev.puzzle.wheelLetters, rng),
        },
      }));
      persistSnapshot(get());
    },

    useRandomHint(rng?: () => number): boolean {
      const state = get();
      const level = state.puzzle.currentLevel;
      if (!level || state.puzzle.isLevelComplete) {
        return false;
      }

      if (state.player.coins < HINT_COIN_COST) {
        feedbackSeq += 1;
        triggerTactileCue('invalid', state.ui.settings);
        set((prev) => ({
          puzzle: {
            ...prev.puzzle,
            lastFeedback: {
              id: feedbackSeq,
              word: '',
              outcome: 'insufficient_coins',
              message: `Need ${HINT_COIN_COST} Coins for a Hint`,
            },
          },
        }));
        return false;
      }

      const cellKey = selectRandomHintCell(
        level,
        state.puzzle.solvedWords,
        state.puzzle.revealedCells,
        rng,
      );
      if (!cellKey) {
        return false;
      }

      const nextRevealed = [...state.puzzle.revealedCells, cellKey];
      const implicit = findImplicitlyCompletedWords(
        level,
        state.puzzle.solvedWords,
        nextRevealed,
      );
      const nextSolved = [...state.puzzle.solvedWords, ...implicit];
      const completed = isLevelSolved(level, nextSolved);
      const completionReward = completed ? level.rewardCoins : 0;

      feedbackSeq += 1;
      triggerTactileCue(completed ? 'complete' : 'solved', state.ui.settings);

      set((prev) => ({
        player: {
          ...prev.player,
          coins: prev.player.coins - HINT_COIN_COST + completionReward,
          totalWordsFound: prev.player.totalWordsFound + implicit.length,
        },
        puzzle: {
          ...prev.puzzle,
          solvedWords: nextSolved,
          revealedCells: nextRevealed,
          isTargetMode: false,
          isLevelComplete: completed,
          lastFeedback: {
            id: feedbackSeq,
            word: '',
            outcome: 'hint_revealed',
            message: completed
              ? `Level Complete! +${completionReward} Coins`
              : 'Letter Revealed',
          },
        },
        ui: {
          ...prev.ui,
          activeModal: completed ? 'levelComplete' : prev.ui.activeModal,
        },
      }));

      persistSnapshot(get());
      return true;
    },

    toggleTargetMode(): void {
      const state = get();
      if (!state.puzzle.currentLevel || state.puzzle.isLevelComplete) {
        return;
      }

      if (!state.puzzle.isTargetMode && state.player.coins < TARGET_HINT_COIN_COST) {
        feedbackSeq += 1;
        triggerTactileCue('invalid', state.ui.settings);
        set((prev) => ({
          puzzle: {
            ...prev.puzzle,
            lastFeedback: {
              id: feedbackSeq,
              word: '',
              outcome: 'insufficient_coins',
              message: `Need ${TARGET_HINT_COIN_COST} Coins for Target Hint`,
            },
          },
        }));
        return;
      }

      set((prev) => ({
        puzzle: {
          ...prev.puzzle,
          isTargetMode: !prev.puzzle.isTargetMode,
        },
      }));
    },

    revealTargetCell(row: number, col: number): boolean {
      const state = get();
      const level = state.puzzle.currentLevel;
      if (!level || !state.puzzle.isTargetMode || state.puzzle.isLevelComplete) {
        return false;
      }

      if (state.player.coins < TARGET_HINT_COIN_COST) {
        return false;
      }

      if (
        !canRevealTargetCell(
          row,
          col,
          level,
          state.puzzle.solvedWords,
          state.puzzle.revealedCells,
        )
      ) {
        return false;
      }

      const cellKey = toCellKey(row, col);
      const nextRevealed = [...state.puzzle.revealedCells, cellKey];
      const implicit = findImplicitlyCompletedWords(
        level,
        state.puzzle.solvedWords,
        nextRevealed,
      );
      const nextSolved = [...state.puzzle.solvedWords, ...implicit];
      const completed = isLevelSolved(level, nextSolved);
      const completionReward = completed ? level.rewardCoins : 0;

      feedbackSeq += 1;
      triggerTactileCue(completed ? 'complete' : 'solved', state.ui.settings);

      set((prev) => ({
        player: {
          ...prev.player,
          coins: prev.player.coins - TARGET_HINT_COIN_COST + completionReward,
          totalWordsFound: prev.player.totalWordsFound + implicit.length,
        },
        puzzle: {
          ...prev.puzzle,
          solvedWords: nextSolved,
          revealedCells: nextRevealed,
          isTargetMode: false,
          isLevelComplete: completed,
          lastFeedback: {
            id: feedbackSeq,
            word: '',
            outcome: 'hint_revealed',
            message: completed
              ? `Level Complete! +${completionReward} Coins`
              : 'Target Tile Revealed',
          },
        },
        ui: {
          ...prev.ui,
          activeModal: completed ? 'levelComplete' : prev.ui.activeModal,
        },
      }));

      persistSnapshot(get());
      return true;
    },

    async advanceLevel(): Promise<void> {
      const currentId = get().player.currentLevelId;
      const nextId = getNextLevelId(currentId);
      await get().loadLevel(nextId);
    },

    setActivePreviewWord(word: string): void {
      const current = get().ui.activePreviewWord;
      if (current === word) return;
      if (word.length > current.length) {
        triggerTactileCue('select', get().ui.settings);
      }
      set((prev) => ({
        ui: {
          ...prev.ui,
          activePreviewWord: word,
        },
      }));
    },

    setActiveModal(modal: ModalType): void {
      set((prev) => ({
        ui: {
          ...prev.ui,
          activeModal: modal,
        },
      }));
    },

    async updateSettings(patch: Partial<UserSettings>): Promise<void> {
      const nextSettings: UserSettings = {
        ...get().ui.settings,
        ...patch,
      };
      set((prev) => ({
        ui: {
          ...prev.ui,
          settings: nextSettings,
        },
      }));
      await persistence.saveSettings({
        id: 'preferences',
        ...nextSettings,
        updatedAt: Date.now(),
      });
    },

    async resetProgress(): Promise<void> {
      await persistence.resetAllProgress();
      await get().hydrateFromDb();
    },
  }));
}

export const useGameStore = createGameStore(defaultPersistenceService);
