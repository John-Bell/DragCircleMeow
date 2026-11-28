import type { LevelDefinition, WordValidationResult } from '../types';
import { toCellKey } from './gridProjector';

export const MIN_WORD_LENGTH = 3;

export function normalizeWord(raw: string): string {
  return raw.trim().toUpperCase();
}

export function countLetterFrequencies(
  letters: readonly string[],
): ReadonlyMap<string, number> {
  const counts = new Map<string, number>();
  for (const rawChar of letters) {
    const ch = rawChar.trim().toUpperCase();
    if (ch.length === 0) continue;
    counts.set(ch, (counts.get(ch) ?? 0) + 1);
  }
  return counts;
}

/**
 * Pure multiset anagram check: ensures `word` uses only characters available
 * on the wheel without exceeding any letter's multiplicity.
 */
export function canFormFromLetters(
  word: string,
  availableLetters: readonly string[],
): boolean {
  const normalized = normalizeWord(word);
  if (normalized.length === 0) {
    return false;
  }

  const budget = new Map(countLetterFrequencies(availableLetters));
  for (const ch of normalized) {
    const remaining = budget.get(ch) ?? 0;
    if (remaining <= 0) {
      return false;
    }
    budget.set(ch, remaining - 1);
  }
  return true;
}

export function validateWordSubmission(
  rawWord: string,
  level: LevelDefinition,
  solvedWords: readonly string[],
  bonusWords: readonly string[],
): WordValidationResult {
  const word = normalizeWord(rawWord);

  if (word.length < MIN_WORD_LENGTH) {
    return { word, outcome: 'too_short' };
  }

  if (!canFormFromLetters(word, level.letters)) {
    return { word, outcome: 'invalid_letters' };
  }

  const solvedSet = new Set(solvedWords.map(normalizeWord));
  if (solvedSet.has(word)) {
    return { word, outcome: 'already_solved' };
  }

  const targetWords = new Set(level.placements.map((p) => normalizeWord(p.word)));
  if (targetWords.has(word)) {
    return { word, outcome: 'solved' };
  }

  const bonusSet = new Set(bonusWords.map(normalizeWord));
  if (bonusSet.has(word)) {
    return { word, outcome: 'already_bonus' };
  }

  const allowedBonus = new Set(level.bonusWords.map(normalizeWord));
  if (allowedBonus.has(word)) {
    return { word, outcome: 'bonus' };
  }

  return { word, outcome: 'not_a_word' };
}

export function isLevelSolved(
  level: LevelDefinition,
  solvedWords: readonly string[],
): boolean {
  const solvedSet = new Set(solvedWords.map(normalizeWord));
  return level.placements.every((placement) =>
    solvedSet.has(normalizeWord(placement.word)),
  );
}

/**
 * Finds crossword words whose cells are all revealed (via intersections + hints)
 * even if the player has not explicitly swiped that word yet.
 */
export function findImplicitlyCompletedWords(
  level: LevelDefinition,
  solvedWords: readonly string[],
  revealedCells: readonly string[],
): readonly string[] {
  const solvedSet = new Set(solvedWords.map(normalizeWord));
  const revealedSet = new Set(revealedCells);

  // Add all cells belonging to already-solved words
  for (const placement of level.placements) {
    const word = normalizeWord(placement.word);
    if (!solvedSet.has(word)) continue;
    for (let i = 0; i < word.length; i += 1) {
      const r = placement.row + (placement.direction === 'down' ? i : 0);
      const c = placement.col + (placement.direction === 'across' ? i : 0);
      revealedSet.add(toCellKey(r, c));
    }
  }

  const newlyCompleted: string[] = [];
  for (const placement of level.placements) {
    const word = normalizeWord(placement.word);
    if (solvedSet.has(word)) continue;

    let allRevealed = true;
    for (let i = 0; i < word.length; i += 1) {
      const r = placement.row + (placement.direction === 'down' ? i : 0);
      const c = placement.col + (placement.direction === 'across' ? i : 0);
      if (!revealedSet.has(toCellKey(r, c))) {
        allRevealed = false;
        break;
      }
    }

    if (allRevealed) {
      newlyCompleted.push(word);
    }
  }

  return newlyCompleted;
}
