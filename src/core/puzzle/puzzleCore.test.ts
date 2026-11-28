import { describe, expect, it } from 'vitest';
import {
  canFormFromLetters,
  findImplicitlyCompletedWords,
  isLevelSolved,
  validateWordSubmission,
} from './anagramValidator';
import { getExpectedCellMap, projectCrosswordGrid, toCellKey } from './gridProjector';
import { createWheelLetters, shuffleWheelLetters } from './shuffle';
import {
  canRevealTargetCell,
  getUnsolvedCellKeys,
  selectRandomHintCell,
} from '../hints/hintSelector';
import { LEVELS } from '../../data/levels';

const US_ONLY_SPELLINGS = new Set([
  'CENTER',
  'CENTERS',
  'COLOR',
  'COLORS',
  'HARBOR',
  'HARBORS',
  'ARBOR',
  'ARBORS',
  'FLAVOR',
  'FLAVORS',
  'HONOR',
  'HONORS',
  'FAVOR',
  'FAVORS',
  'GRAY',
  'GRAYS',
  'THEATER',
  'THEATERS',
  'FIBER',
  'FIBERS',
  'TRAVELER',
  'TRAVELERS',
  'DEFENSE',
]);

describe('anagramValidator & puzzle math', () => {
  const level1 = LEVELS[0]; // PEAKS

  it('enforces strict letter multiplicity in canFormFromLetters', () => {
    expect(canFormFromLetters('PEAKS', ['P', 'E', 'A', 'K', 'S'])).toBe(true);
    expect(canFormFromLetters('peeks', ['P', 'E', 'A', 'K', 'S'])).toBe(false);
    expect(canFormFromLetters('peeks', ['P', 'E', 'E', 'K', 'S'])).toBe(true);
    expect(canFormFromLetters('', ['P', 'E', 'A'])).toBe(false);
  });

  it('classifies solved, bonus, duplicate, too_short, invalid_letters, and not_a_word', () => {
    expect(validateWordSubmission('PE', level1, [], []).outcome).toBe('too_short');
    expect(validateWordSubmission('ZAP', level1, [], []).outcome).toBe('invalid_letters');
    expect(validateWordSubmission('PEAK', level1, [], []).outcome).toBe('solved');
    expect(validateWordSubmission('peak', level1, ['PEAK'], []).outcome).toBe('already_solved');
    expect(validateWordSubmission('SAKE', level1, [], []).outcome).toBe('bonus');
    expect(validateWordSubmission('SAKE', level1, [], ['SAKE']).outcome).toBe('already_bonus');
    expect(validateWordSubmission('KPA', level1, [], []).outcome).toBe('not_a_word');
  });

  it('detects level completion only when every placement word is solved', () => {
    expect(isLevelSolved(level1, ['PEAKS', 'PEAK'])).toBe(false);
    const allWords = level1.placements.map((p) => p.word);
    expect(isLevelSolved(level1, allWords)).toBe(true);
  });

  it('detects words implicitly completed via hints and intersections', () => {
    // PEA is at (0,0)P, (1,0)E, (2,0)A. Solving PEAKS reveals (0,0)P.
    // Revealing (1,0) and (2,0) via hints should implicitly complete PEA.
    const implicit = findImplicitlyCompletedWords(
      level1,
      ['PEAKS'],
      [toCellKey(1, 0), toCellKey(2, 0)],
    );
    expect(implicit).toEqual(['PEA']);
  });
});

describe('gridProjector, progressive complexity & UK English catalog integrity', () => {
  it('validates every bundled offline level for zero conflicts, zero accidental touching runs, and valid anagrams', () => {
    for (const level of LEVELS) {
      const cellMap = getExpectedCellMap(level);
      expect(cellMap.size).toBeGreaterThan(0);

      const expectedPlacementWords = new Set(
        level.placements.map((p) => p.word.toUpperCase()),
      );

      for (const placement of level.placements) {
        expect(canFormFromLetters(placement.word, level.letters)).toBe(true);
      }
      for (const bonus of level.bonusWords) {
        expect(canFormFromLetters(bonus, level.letters)).toBe(true);
      }

      // Verify every contiguous horizontal run of length >= 2 is an intended across word
      for (let r = 0; r < level.rows; r += 1) {
        let run = '';
        for (let c = 0; c <= level.cols; c += 1) {
          const ch = cellMap.get(toCellKey(r, c));
          if (ch) {
            run += ch;
          } else {
            if (run.length >= 2) {
              expect(
                expectedPlacementWords.has(run),
                `Unexpected horizontal run "${run}" in level ${level.id}`,
              ).toBe(true);
            }
            run = '';
          }
        }
      }

      // Verify every contiguous vertical run of length >= 2 is an intended down word
      for (let c = 0; c < level.cols; c += 1) {
        let run = '';
        for (let r = 0; r <= level.rows; r += 1) {
          const ch = cellMap.get(toCellKey(r, c));
          if (ch) {
            run += ch;
          } else {
            if (run.length >= 2) {
              expect(
                expectedPlacementWords.has(run),
                `Unexpected vertical run "${run}" in level ${level.id}`,
              ).toBe(true);
            }
            run = '';
          }
        }
      }
    }
  });

  it('progressively scales complexity from 5-letter 5-word levels up to 7-letter 8-word grids', () => {
    const first = LEVELS[0];
    const mid = LEVELS[6]; // Level 7 (6 letters, 7 words, 7x7)
    const final = LEVELS[LEVELS.length - 1]; // Level 12 (7 letters, 8 words, 7x7)

    expect(first.letters).toHaveLength(5);
    expect(first.placements).toHaveLength(5);

    expect(mid.letters).toHaveLength(6);
    expect(mid.placements.length).toBeGreaterThanOrEqual(7);

    expect(final.letters).toHaveLength(7);
    expect(final.placements).toHaveLength(8);
    expect(final.rows).toBeGreaterThan(first.rows);
    expect(final.rewardCoins).toBeGreaterThan(first.rewardCoins);
  });

  it('uses strict English (UK) spelling and rejects US-only spellings across all levels', () => {
    for (const level of LEVELS) {
      for (const placement of level.placements) {
        expect(US_ONLY_SPELLINGS.has(placement.word.toUpperCase())).toBe(false);
      }
      for (const bonus of level.bonusWords) {
        expect(US_ONLY_SPELLINGS.has(bonus.toUpperCase())).toBe(false);
      }
    }

    const level7 = LEVELS.find((l) => l.id === 7)!; // Valley Centre
    expect(validateWordSubmission('CENTRE', level7, [], []).outcome).toBe('solved');
    expect(validateWordSubmission('CENTER', level7, [], []).outcome).toBe('not_a_word');

    const level11 = LEVELS.find((l) => l.id === 11)!; // Harbour Mist
    expect(validateWordSubmission('HARBOUR', level11, [], []).outcome).toBe('solved');
    expect(validateWordSubmission('ARBOUR', level11, [], []).outcome).toBe('solved');
  });

  it('projects void, unsolved, solved, and hinted cells accurately', () => {
    const level1 = LEVELS[0];
    const grid = projectCrosswordGrid(level1, ['PEAKS'], [toCellKey(1, 0)]);

    expect(grid[0][0]).toMatchObject({ kind: 'solved', letter: 'P' });
    expect(grid[1][0]).toMatchObject({ kind: 'hinted', letter: 'E' });
    expect(grid[2][0]).toMatchObject({ kind: 'unsolved', letter: null });
    expect(grid[1][1]).toMatchObject({ kind: 'void', letter: null });
  });

  it('throws on conflicting intersecting letters', () => {
    const broken = {
      ...LEVELS[0],
      placements: [
        { word: 'PEAKS', row: 0, col: 0, direction: 'across' as const },
        { word: 'APE', row: 0, col: 0, direction: 'down' as const },
      ],
    };
    expect(() => getExpectedCellMap(broken)).toThrow(/intersection mismatch/i);
  });
});

describe('shuffle & hintSelector', () => {
  it('always produces a visibly different permutation when distinct letters exist', () => {
    const letters = createWheelLetters(['P', 'E', 'A', 'K', 'S']);
    // Even with a constant RNG that would normally produce identity order
    const shuffled = shuffleWheelLetters(letters, () => 0.999999);
    const originalStr = letters.map((l) => l.char).join('');
    const shuffledStr = shuffled.map((l) => l.char).join('');

    expect(shuffled).toHaveLength(letters.length);
    expect(shuffledStr).not.toBe(originalStr);
    expect([...shuffledStr].sort()).toEqual([...originalStr].sort());
  });

  it('selects random hints strictly from unrevealed cells and validates target cells', () => {
    const level1 = LEVELS[0];
    const unsolvedBefore = getUnsolvedCellKeys(level1, ['PEAKS'], []);
    expect(unsolvedBefore).not.toContain(toCellKey(0, 0));
    expect(unsolvedBefore).toContain(toCellKey(1, 0));

    const picked = selectRandomHintCell(level1, ['PEAKS'], [], () => 0);
    expect(picked).toBe(unsolvedBefore[0]);
    expect(canRevealTargetCell(1, 0, level1, ['PEAKS'], [])).toBe(true);
    expect(canRevealTargetCell(0, 0, level1, ['PEAKS'], [])).toBe(false);
    expect(canRevealTargetCell(1, 1, level1, ['PEAKS'], [])).toBe(false);
  });
});
