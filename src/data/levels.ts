import { generateProceduralLevel } from '../core/puzzle/levelGenerator';
import type { LevelDefinition } from '../core/types';
import { UK_LEXICON } from './ukLexicon';

/**
 * Curated offline-first Alpine Wordcraft level catalog (English UK / en-GB).
 *
 * Progressive complexity curve across 12 levels:
 *  - Levels 1–4  (Foothills):      5 letters, 5×5 grids, 5 words
 *  - Levels 5–6  (Pine Ridge):     6 letters, 5×6–6×6 grids, 5 words
 *  - Levels 7–9  (High Pass):      6 letters, 6×6–7×7 grids, 6–7 interlocking words (incl. UK 'CENTRE')
 *  - Levels 10–12 (Summit Mastery): 7 letters, 6×7–7×7 grids, 7–8 interlocking words (incl. UK 'HARBOUR', 'ARBOUR')
 *
 * Every level is mathematically verified by Vitest to guarantee:
 *  - Zero out-of-bounds cells, conflicting intersections, or accidental adjacent runs
 *  - Every target word and bonus word is formable from `letters`
 *  - Strict English (UK) spelling throughout
 */
export const LEVELS: readonly LevelDefinition[] = [
  {
    id: 1,
    title: 'Timberline',
    letters: ['P', 'E', 'A', 'K', 'S'],
    rows: 5,
    cols: 5,
    placements: [
      { word: 'PEAKS', row: 0, col: 0, direction: 'across' },
      { word: 'PEA', row: 0, col: 0, direction: 'down' },
      { word: 'APE', row: 0, col: 2, direction: 'down' },
      { word: 'SPEAK', row: 0, col: 4, direction: 'down' },
      { word: 'PEAK', row: 4, col: 1, direction: 'across' },
    ],
    bonusWords: ['ASK', 'SAKE', 'SEA', 'SPA', 'SAP', 'APES', 'PEAS', 'SPAKE'],
    rewardCoins: 25,
  },
  {
    id: 2,
    title: 'Pine Ridge',
    letters: ['P', 'I', 'N', 'E', 'S'],
    rows: 5,
    cols: 5,
    placements: [
      { word: 'PINES', row: 0, col: 0, direction: 'across' },
      { word: 'PIN', row: 0, col: 0, direction: 'down' },
      { word: 'NIP', row: 0, col: 2, direction: 'down' },
      { word: 'SPINE', row: 0, col: 4, direction: 'down' },
      { word: 'PINE', row: 4, col: 1, direction: 'across' },
    ],
    bonusWords: ['SNIPE', 'SPIN', 'SNIP', 'SINE', 'NIPS', 'PINS', 'PIES', 'PEN', 'PIE', 'SIP', 'SIN'],
    rewardCoins: 25,
  },
  {
    id: 3,
    title: 'Cedar Trail',
    letters: ['T', 'R', 'A', 'I', 'L'],
    rows: 5,
    cols: 5,
    placements: [
      { word: 'TRAIL', row: 0, col: 0, direction: 'across' },
      { word: 'TRIAL', row: 0, col: 0, direction: 'down' },
      { word: 'AIR', row: 0, col: 2, direction: 'down' },
      { word: 'LIT', row: 0, col: 4, direction: 'down' },
      { word: 'LAIR', row: 4, col: 0, direction: 'across' },
    ],
    bonusWords: ['RAIL', 'TAIL', 'LIAR', 'ART', 'RAT', 'TAR', 'AIL', 'ALT'],
    rewardCoins: 30,
  },
  {
    id: 4,
    title: 'Stone Tarn',
    letters: ['S', 'T', 'O', 'N', 'E'],
    rows: 5,
    cols: 5,
    placements: [
      { word: 'NOTES', row: 0, col: 0, direction: 'across' },
      { word: 'NEST', row: 0, col: 0, direction: 'down' },
      { word: 'TON', row: 0, col: 2, direction: 'down' },
      { word: 'STONE', row: 0, col: 4, direction: 'down' },
      { word: 'TONE', row: 4, col: 1, direction: 'across' },
    ],
    bonusWords: ['TONES', 'ONSET', 'NOTE', 'SENT', 'TENS', 'NOSE', 'ONES', 'TEN', 'NET', 'SET', 'SON', 'NOT', 'ONE', 'TOE', 'EON'],
    rewardCoins: 30,
  },
  {
    id: 5,
    title: 'Glacier Crest',
    letters: ['C', 'R', 'E', 'S', 'T', 'A'],
    rows: 6,
    cols: 6,
    placements: [
      { word: 'CASTER', row: 0, col: 0, direction: 'across' },
      { word: 'CRATES', row: 0, col: 0, direction: 'down' },
      { word: 'SEAT', row: 0, col: 2, direction: 'down' },
      { word: 'RATES', row: 0, col: 5, direction: 'down' },
      { word: 'STARE', row: 5, col: 0, direction: 'across' },
    ],
    bonusWords: [
      'RECAST', 'TRACES', 'CARES', 'CREST', 'TEARS', 'TRACE', 'CRATE', 'REACT',
      'SCARE', 'ACRES', 'CAST', 'CARE', 'CART', 'RACE', 'RATE', 'STAR', 'REST',
      'EAST', 'TEAR', 'ARTS', 'CARS', 'CATS', 'EARS', 'SCAR', 'ACE', 'ACT',
      'ARC', 'ARE', 'ART', 'ATE', 'CAR', 'CAT', 'EAR', 'EAT', 'ERA', 'RAT',
      'SAT', 'SEA', 'SET', 'TAR', 'TEA',
    ],
    rewardCoins: 40,
  },
  {
    id: 6,
    title: 'Alpine Meadow',
    letters: ['A', 'L', 'P', 'I', 'N', 'E'],
    rows: 5,
    cols: 6,
    placements: [
      { word: 'ALPINE', row: 0, col: 0, direction: 'across' },
      { word: 'ALP', row: 0, col: 0, direction: 'down' },
      { word: 'PLAIN', row: 0, col: 2, direction: 'down' },
      { word: 'ELAN', row: 0, col: 5, direction: 'down' },
      { word: 'PINE', row: 4, col: 0, direction: 'across' },
    ],
    bonusWords: [
      'PINEAL', 'PLANE', 'PANEL', 'PENAL', 'ALIEN', 'LANE', 'LEAN', 'LINE',
      'NAIL', 'PALE', 'PANE', 'PEAL', 'PILE', 'PLAN', 'PLEA', 'PAIN', 'PAIL',
      'LEAP', 'ALE', 'APE', 'AIL', 'LAP', 'LEA', 'LIE', 'LIP', 'NAP', 'NIL',
      'NIP', 'PAL', 'PAN', 'PEA', 'PEN', 'PIE', 'PIN',
    ],
    rewardCoins: 45,
  },
  {
    id: 7,
    title: 'Valley Centre',
    letters: ['C', 'E', 'N', 'T', 'R', 'E'],
    rows: 7,
    cols: 7,
    placements: [
      { word: 'CENTRE', row: 0, col: 0, direction: 'across' },
      { word: 'CENT', row: 0, col: 0, direction: 'down' },
      { word: 'RECENT', row: 0, col: 4, direction: 'down' },
      { word: 'NET', row: 2, col: 0, direction: 'across' },
      { word: 'TREE', row: 2, col: 2, direction: 'down' },
      { word: 'ENTER', row: 5, col: 2, direction: 'across' },
      { word: 'TERN', row: 3, col: 6, direction: 'down' },
    ],
    bonusWords: ['ERECT', 'RENT', 'TEEN', 'TEN', 'TEE', 'ERE', 'TENREC'],
    rewardCoins: 50,
  },
  {
    id: 8,
    title: 'Highland Glen',
    letters: ['G', 'A', 'R', 'D', 'E', 'N'],
    rows: 6,
    cols: 6,
    placements: [
      { word: 'DANGER', row: 0, col: 0, direction: 'across' },
      { word: 'DEAN', row: 0, col: 0, direction: 'down' },
      { word: 'NEAR', row: 0, col: 2, direction: 'down' },
      { word: 'RANGED', row: 0, col: 5, direction: 'down' },
      { word: 'RANG', row: 3, col: 2, direction: 'across' },
      { word: 'GRAND', row: 5, col: 1, direction: 'across' },
    ],
    bonusWords: [
      'GARDEN', 'GANDER', 'GRADE', 'RANGE', 'ANGER', 'DRAG', 'DARE', 'DEAR',
      'EARN', 'GEAR', 'RAGE', 'READ', 'REND', 'AGED', 'GRAD', 'AND', 'ARE',
      'DEN', 'EAR', 'END', 'ERA', 'NAG', 'RAG', 'RAN', 'RED',
    ],
    rewardCoins: 55,
  },
  {
    id: 9,
    title: 'Mountain Stream',
    letters: ['S', 'T', 'R', 'E', 'A', 'M'],
    rows: 6,
    cols: 7,
    placements: [
      { word: 'STREAM', row: 0, col: 0, direction: 'across' },
      { word: 'STEAM', row: 0, col: 0, direction: 'down' },
      { word: 'RATE', row: 0, col: 2, direction: 'down' },
      { word: 'ARE', row: 3, col: 0, direction: 'across' },
      { word: 'MASTER', row: 0, col: 5, direction: 'down' },
      { word: 'TAMER', row: 5, col: 1, direction: 'across' },
      { word: 'ATE', row: 3, col: 4, direction: 'across' },
    ],
    bonusWords: [
      'TAMERS', 'MATES', 'SMART', 'TEAMS', 'TEARS', 'STARE', 'RATES', 'MEATS',
      'MARE', 'MATE', 'MEAT', 'TEAM', 'SEAM', 'SAME', 'SEAT', 'EAST', 'REST',
      'STAR', 'RATS', 'ARTS', 'TEAR', 'TRAM', 'MAST', 'STEM', 'ARM', 'ART',
      'EAR', 'EAT', 'ERA', 'MAR', 'MAT', 'MET', 'RAM', 'RAT', 'SAT', 'SEA',
      'SET', 'TAR', 'TEA',
    ],
    rewardCoins: 60,
  },
  {
    id: 10,
    title: 'Heather Fell',
    letters: ['H', 'E', 'A', 'T', 'H', 'E', 'R'],
    rows: 7,
    cols: 7,
    placements: [
      { word: 'HEATHER', row: 0, col: 0, direction: 'across' },
      { word: 'HEART', row: 0, col: 0, direction: 'down' },
      { word: 'ARE', row: 0, col: 2, direction: 'down' },
      { word: 'ATE', row: 2, col: 0, direction: 'across' },
      { word: 'HEATER', row: 0, col: 4, direction: 'down' },
      { word: 'RAT', row: 0, col: 6, direction: 'down' },
      { word: 'EARTH', row: 5, col: 2, direction: 'across' },
      { word: 'THE', row: 4, col: 6, direction: 'down' },
    ],
    bonusWords: [
      'REHEAT', 'THERE', 'THREE', 'EATER', 'ETHER', 'HATER', 'HEAR', 'HEAT',
      'HARE', 'HATE', 'HERE', 'TREE', 'RATE', 'TEAR', 'HART', 'THEE', 'HER',
      'ART', 'EAR', 'EAT', 'ERA', 'HAT', 'TAR', 'TEA', 'TEE', 'ERE',
    ],
    rewardCoins: 75,
  },
  {
    id: 11,
    title: 'Harbour Mist',
    letters: ['H', 'A', 'R', 'B', 'O', 'U', 'R'],
    rows: 6,
    cols: 7,
    placements: [
      { word: 'ORB', row: 0, col: 0, direction: 'across' },
      { word: 'BAR', row: 0, col: 2, direction: 'down' },
      { word: 'HARBOUR', row: 2, col: 0, direction: 'across' },
      { word: 'HUB', row: 2, col: 0, direction: 'down' },
      { word: 'ROB', row: 1, col: 4, direction: 'down' },
      { word: 'ROAR', row: 2, col: 6, direction: 'down' },
      { word: 'ARBOUR', row: 5, col: 1, direction: 'across' },
    ],
    bonusWords: [
      'ABHOR', 'BOAR', 'HOUR', 'BURR', 'BRA', 'BUR', 'HOB', 'OAR', 'OUR',
      'RUB', 'BOA',
    ],
    rewardCoins: 85,
  },
  {
    id: 12,
    title: 'Granite Summit',
    letters: ['G', 'R', 'A', 'N', 'I', 'T', 'E'],
    rows: 7,
    cols: 7,
    placements: [
      { word: 'GRANITE', row: 0, col: 0, direction: 'across' },
      { word: 'GRAIN', row: 0, col: 0, direction: 'down' },
      { word: 'AIR', row: 0, col: 2, direction: 'down' },
      { word: 'IRE', row: 0, col: 4, direction: 'down' },
      { word: 'NEAT', row: 4, col: 0, direction: 'across' },
      { word: 'TAR', row: 4, col: 3, direction: 'down' },
      { word: 'GRANT', row: 6, col: 2, direction: 'across' },
      { word: 'GREAT', row: 2, col: 6, direction: 'down' },
    ],
    bonusWords: [
      'TEARING', 'INGRATE', 'RATING', 'EATING', 'REGAIN', 'TRAIN', 'TIGER',
      'GRATE', 'RANGE', 'ANGER', 'GIANT', 'INERT', 'INTER', 'IRATE', 'REIGN',
      'GAIT', 'GATE', 'GEAR', 'GNAT', 'GRIN', 'GRIT', 'NEAR', 'RAGE', 'RAIN',
      'RANG', 'RATE', 'REIN', 'RENT', 'RING', 'TANG', 'TARE', 'TEAR', 'TERN',
      'TIER', 'TINE', 'TIRE', 'AGE', 'ANT', 'ARE', 'ART', 'ATE', 'EAR', 'EAT',
      'ERA', 'GET', 'GIN', 'NAG', 'NET', 'NIT', 'RAG', 'RAN', 'RAT', 'RIG',
      'TAG', 'TAN', 'TEA', 'TEN', 'TIE', 'TIN',
    ],
    rewardCoins: 100,
  },
];

const proceduralCache = new Map<number, LevelDefinition>();

export const HANDCRAFTED_LEVEL_COUNT = LEVELS.length;

/**
 * Returns a handcrafted opening level for IDs 1–12, or deterministically
 * generates an interlocking English (UK) level for any levelId >= 13
 * (supporting endless progression to Level 1752 and beyond, 100% offline).
 */
export function getLevelById(levelId: number): LevelDefinition {
  const safeId = Math.max(1, Math.floor(levelId));
  const handcrafted = LEVELS.find((lvl) => lvl.id === safeId);
  if (handcrafted) {
    return handcrafted;
  }

  const cached = proceduralCache.get(safeId);
  if (cached) {
    return cached;
  }

  const generated = generateProceduralLevel(safeId, UK_LEXICON);
  // Cap cache size gently so jumping across thousands of levels uses minimal RAM
  if (proceduralCache.size >= 64) {
    const oldestKey = proceduralCache.keys().next().value;
    if (oldestKey !== undefined) {
      proceduralCache.delete(oldestKey);
    }
  }
  proceduralCache.set(safeId, generated);
  return generated;
}

export function getNextLevelId(currentLevelId: number): number {
  return Math.max(1, Math.floor(currentLevelId)) + 1;
}
