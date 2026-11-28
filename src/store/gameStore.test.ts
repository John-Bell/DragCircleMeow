import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { createDatabase } from '../db/database';
import {
  createDexiePersistenceService,
  DEFAULT_STARTING_COINS,
} from '../services/persistenceService';
import { createGameStore } from './gameStore';
import {
  BONUS_WORD_COIN_REWARD,
  HINT_COIN_COST,
  TARGET_HINT_COIN_COST,
} from '../core/hints/hintSelector';

describe('Dexie persistence + Zustand GameStore integration', () => {
  let dbName: string;

  beforeEach(() => {
    dbName = `alpine-wordcraft-test-${Date.now()}-${Math.random()}`;
  });

  it('hydrates defaults, solves words, awards bonus coins, and persists across store reload', async () => {
    const db = createDatabase(dbName);
    const repo = createDexiePersistenceService(db);
    const store = createGameStore(repo);

    await store.getState().hydrateFromDb();
    expect(store.getState().ui.isHydrated).toBe(true);
    expect(store.getState().player.coins).toBe(DEFAULT_STARTING_COINS);
    expect(store.getState().puzzle.currentLevel?.id).toBe(1);

    // Solve a target word and a bonus word
    expect(store.getState().submitWord('PEAKS')).toBe('solved');
    expect(store.getState().submitWord('SAKE')).toBe('bonus');
    expect(store.getState().player.coins).toBe(
      DEFAULT_STARTING_COINS + BONUS_WORD_COIN_REWARD,
    );

    // Allow microtask Dexie writes to flush
    await new Promise((r) => setTimeout(r, 30));

    // Re-hydrate a brand-new store against the same IndexedDB database
    const reloadedStore = createGameStore(repo);
    await reloadedStore.getState().hydrateFromDb();

    expect(reloadedStore.getState().puzzle.solvedWords).toContain('PEAKS');
    expect(reloadedStore.getState().puzzle.bonusWords).toContain('SAKE');
    expect(reloadedStore.getState().player.coins).toBe(
      DEFAULT_STARTING_COINS + BONUS_WORD_COIN_REWARD,
    );

    await db.delete();
  });

  it('spends coins on random hints and target hints and completes a level', async () => {
    const db = createDatabase(dbName);
    const repo = createDexiePersistenceService(db);
    const store = createGameStore(repo);
    await store.getState().hydrateFromDb();

    const startCoins = store.getState().player.coins;
    expect(store.getState().useRandomHint(() => 0)).toBe(true);
    expect(store.getState().player.coins).toBe(startCoins - HINT_COIN_COST);
    expect(store.getState().puzzle.revealedCells).toHaveLength(1);

    // Activate target mode and reveal an unsolved tile at (1, 0)
    store.getState().toggleTargetMode();
    expect(store.getState().puzzle.isTargetMode).toBe(true);
    expect(store.getState().revealTargetCell(1, 0)).toBe(true);
    expect(store.getState().puzzle.isTargetMode).toBe(false);
    expect(store.getState().player.coins).toBe(
      startCoins - HINT_COIN_COST - TARGET_HINT_COIN_COST,
    );

    // Solve remaining words in Level 1
    const level1 = store.getState().puzzle.currentLevel!;
    for (const p of level1.placements) {
      store.getState().submitWord(p.word);
    }
    expect(store.getState().puzzle.isLevelComplete).toBe(true);
    expect(store.getState().ui.activeModal).toBe('levelComplete');

    await store.getState().advanceLevel();
    expect(store.getState().puzzle.currentLevel?.id).toBe(2);

    await db.delete();
  });
});
