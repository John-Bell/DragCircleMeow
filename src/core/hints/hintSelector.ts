import type { LevelDefinition } from '../types';
import { getExpectedCellMap, toCellKey } from '../puzzle/gridProjector';

export const HINT_COIN_COST = 25;
export const TARGET_HINT_COIN_COST = 40;
export const BONUS_WORD_COIN_REWARD = 5;

export function getUnsolvedCellKeys(
  level: LevelDefinition,
  solvedWords: readonly string[],
  revealedCells: readonly string[],
): readonly string[] {
  const expectedMap = getExpectedCellMap(level);
  const solvedSet = new Set(solvedWords.map((w) => w.trim().toUpperCase()));
  const revealedSet = new Set(revealedCells);

  for (const placement of level.placements) {
    const word = placement.word.trim().toUpperCase();
    if (!solvedSet.has(word)) continue;
    for (let i = 0; i < word.length; i += 1) {
      const row = placement.row + (placement.direction === 'down' ? i : 0);
      const col = placement.col + (placement.direction === 'across' ? i : 0);
      revealedSet.add(toCellKey(row, col));
    }
  }

  const unsolved: string[] = [];
  for (const key of expectedMap.keys()) {
    if (!revealedSet.has(key)) {
      unsolved.push(key);
    }
  }
  return unsolved;
}

export function selectRandomHintCell(
  level: LevelDefinition,
  solvedWords: readonly string[],
  revealedCells: readonly string[],
  rng: () => number = Math.random,
): string | null {
  const candidates = getUnsolvedCellKeys(level, solvedWords, revealedCells);
  if (candidates.length === 0) {
    return null;
  }
  const index = Math.min(
    candidates.length - 1,
    Math.floor(rng() * candidates.length),
  );
  return candidates[index];
}

export function canRevealTargetCell(
  row: number,
  col: number,
  level: LevelDefinition,
  solvedWords: readonly string[],
  revealedCells: readonly string[],
): boolean {
  const key = toCellKey(row, col);
  const unsolved = getUnsolvedCellKeys(level, solvedWords, revealedCells);
  return unsolved.includes(key);
}
