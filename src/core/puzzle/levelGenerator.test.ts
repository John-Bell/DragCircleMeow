import { describe, expect, it } from 'vitest';
import { computeWheelLayout } from '../geometry/wheelLayout';
import { canFormFromLetters } from './anagramValidator';
import { getExpectedCellMap, toCellKey } from './gridProjector';
import {
  generateProceduralLevel,
  getDifficultyForLevel,
} from './levelGenerator';
import { createWheelLetters } from './shuffle';
import { getLevelById, getNextLevelId } from '../../data/levels';
import { UK_LEXICON } from '../../data/ukLexicon';

const US_ONLY_SPELLINGS = new Set([
  'COLOR',
  'COLORS',
  'CENTER',
  'CENTERS',
  'HARBOR',
  'HARBORS',
  'ARBOR',
  'FLAVOR',
  'HONOR',
  'FAVOR',
  'GRAY',
  'THEATER',
  'METER',
  'LITER',
  'FIBER',
  'DEFENSE',
  'OFFENSE',
  'TRAVELER',
  'JEWELRY',
  'WOOLEN',
  'COZY',
  'PAJAMA',
  'PLOW',
  'MOLD',
  'SULFUR',
  'AIRPLANE',
]);

describe('deterministic procedural UK crossword generator', () => {
  it('generates identical puzzles for the same levelId (100% deterministic)', () => {
    const a = generateProceduralLevel(1752, UK_LEXICON);
    const b = generateProceduralLevel(1752, UK_LEXICON);
    expect(a).toEqual(b);
    expect(a.id).toBe(1752);
  });

  it('progressively scales wheel size from 6 -> 7 -> 8 letters across endless tiers', () => {
    expect(getDifficultyForLevel(13).wheelSize).toBe(6);
    expect(getDifficultyForLevel(30).wheelSize).toBe(7);
    expect(getDifficultyForLevel(60).wheelSize).toBe(8);

    const lvl13 = getLevelById(13);
    const lvl30 = getLevelById(30);
    const lvl60 = getLevelById(60);
    const lvl1752 = getLevelById(1752);

    expect(lvl13.letters).toHaveLength(6);
    expect(lvl30.letters).toHaveLength(7);
    expect(lvl60.letters).toHaveLength(8);
    expect(lvl1752.letters).toHaveLength(8);
    expect(getNextLevelId(12)).toBe(13);
    expect(getNextLevelId(1752)).toBe(1753);
  });

  it('produces valid, non-touching UK-English crosswords across 200+ endless levels', () => {
    const sampleIds: number[] = [];
    for (let id = 13; id <= 120; id += 1) sampleIds.push(id);
    for (let id = 200; id <= 300; id += 1) sampleIds.push(id);
    sampleIds.push(500, 999, 1000, 1752, 2500, 5000);

    for (const id of sampleIds) {
      const level = generateProceduralLevel(id, UK_LEXICON);
      const cellMap = getExpectedCellMap(level);
      expect(level.placements.length).toBeGreaterThanOrEqual(5);

      const placedSet = new Set(level.placements.map((p) => p.word.toUpperCase()));

      // 1. Every target word and bonus word is strictly formable and UK English
      for (const p of level.placements) {
        expect(canFormFromLetters(p.word, level.letters)).toBe(true);
        expect(US_ONLY_SPELLINGS.has(p.word.toUpperCase())).toBe(false);
      }
      for (const bonus of level.bonusWords) {
        expect(canFormFromLetters(bonus, level.letters)).toBe(true);
        expect(US_ONLY_SPELLINGS.has(bonus.toUpperCase())).toBe(false);
      }

      // 2. Zero accidental touching horizontal runs
      for (let r = 0; r < level.rows; r += 1) {
        let run = '';
        for (let c = 0; c <= level.cols; c += 1) {
          const ch = cellMap.get(toCellKey(r, c));
          if (ch) {
            run += ch;
          } else {
            if (run.length >= 2) {
              expect(
                placedSet.has(run),
                `Accidental horizontal run "${run}" in generated level ${id}`,
              ).toBe(true);
            }
            run = '';
          }
        }
      }

      // 3. Zero accidental touching vertical runs
      for (let c = 0; c < level.cols; c += 1) {
        let run = '';
        for (let r = 0; r <= level.rows; r += 1) {
          const ch = cellMap.get(toCellKey(r, c));
          if (ch) {
            run += ch;
          } else {
            if (run.length >= 2) {
              expect(
                placedSet.has(run),
                `Accidental vertical run "${run}" in generated level ${id}`,
              ).toBe(true);
            }
            run = '';
          }
        }
      }

      // 4. Wheel letters fit cleanly without overlap on mobile (256px)
      const wheelNodes = computeWheelLayout(createWheelLetters(level.letters), 256);
      expect(wheelNodes).toHaveLength(level.letters.length);
      for (let i = 0; i < wheelNodes.length; i += 1) {
        const next = wheelNodes[(i + 1) % wheelNodes.length];
        const dist = Math.hypot(next.x - wheelNodes[i].x, next.y - wheelNodes[i].y);
        expect(dist).toBeGreaterThan(wheelNodes[i].radius * 2);
      }
    }
  });
});
