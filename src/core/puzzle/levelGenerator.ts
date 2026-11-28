import type { LevelDefinition, WordDirection, WordPlacement } from '../types';
import { canFormFromLetters } from './anagramValidator';
import { toCellKey } from './gridProjector';
import { createSeededRng, seededShuffle } from './prng';

export interface UkLexicon {
  readonly words: readonly string[];
  readonly roots6: readonly string[];
  readonly roots7: readonly string[];
  readonly roots8: readonly string[];
}

export interface DifficultyConfig {
  readonly wheelSize: 6 | 7 | 8;
  readonly minWords: number;
  readonly targetWords: number;
  readonly maxGridDim: number;
  readonly rewardCoins: number;
}

const REGION_PREFIXES = [
  'Alpine', 'Birch', 'Bracken', 'Cairn', 'Cedar', 'Cloud', 'Crag', 'Dawn',
  'Fern', 'Frost', 'Glacier', 'Granite', 'Heather', 'Highland', 'Juniper',
  'Larch', 'Lichen', 'Loch', 'Meadow', 'Mist', 'Moorland', 'Moss', 'Ochre',
  'Pine', 'Quartz', 'Rowan', 'Shale', 'Silver', 'Slate', 'Snow', 'Spruce',
  'Stone', 'Summit', 'Tarn', 'Thistle', 'Timber', 'Torrent', 'Valley', 'Willow',
] as const;

const REGION_SUFFIXES = [
  'Beck', 'Bend', 'Cairn', 'Col', 'Cove', 'Crag', 'Crest', 'Dale', 'Fell',
  'Ford', 'Glade', 'Glen', 'Hollow', 'Ledge', 'Moor', 'Pass', 'Peak', 'Pines',
  'Reach', 'Ridge', 'Rise', 'Saddle', 'Scree', 'Shore', 'Slope', 'Spire',
  'Tarn', 'Tor', 'Trail', 'Vale',
] as const;

/**
 * Computes progressive difficulty parameters for endless levels (13+).
 */
export function getDifficultyForLevel(levelId: number): DifficultyConfig {
  if (levelId <= 24) {
    return {
      wheelSize: 6,
      minWords: 6,
      targetWords: 7,
      maxGridDim: 7,
      rewardCoins: 60,
    };
  }
  if (levelId <= 59) {
    return {
      wheelSize: 7,
      minWords: 7,
      targetWords: 8,
      maxGridDim: 8,
      rewardCoins: 80,
    };
  }
  // Level 60+: alternating 7- and 8-letter summit challenges with 8–10 interlocking words
  const useEightLetters = levelId % 3 === 0;
  return {
    wheelSize: useEightLetters ? 8 : 7,
    minWords: 7,
    targetWords: useEightLetters ? 9 : 8,
    maxGridDim: useEightLetters ? 9 : 8,
    rewardCoins: useEightLetters ? 110 : 95,
  };
}

export function generateRegionTitle(levelId: number): string {
  const rng = createSeededRng((levelId * 7919) ^ 0x9e3779b9);
  const prefix = REGION_PREFIXES[Math.floor(rng() * REGION_PREFIXES.length)];
  const suffix = REGION_SUFFIXES[Math.floor(rng() * REGION_SUFFIXES.length)];
  return prefix === suffix ? `${prefix} Pass` : `${prefix} ${suffix}`;
}

interface PlacedBoard {
  cells: Map<string, string>;
  placements: WordPlacement[];
  minRow: number;
  maxRow: number;
  minCol: number;
  maxCol: number;
}

interface PlacementCandidate {
  readonly row: number;
  readonly col: number;
  readonly direction: WordDirection;
  readonly score: number;
}

function evaluateCandidatePlacement(
  board: PlacedBoard,
  word: string,
  row: number,
  col: number,
  direction: WordDirection,
  maxGridDim: number,
  jitter: number,
): PlacementCandidate | null {
  const dr = direction === 'down' ? 1 : 0;
  const dc = direction === 'across' ? 1 : 0;

  // 1. Bounds check against maxGridDim
  const endRow = row + dr * (word.length - 1);
  const endCol = col + dc * (word.length - 1);
  const nextMinRow = Math.min(board.minRow, row);
  const nextMaxRow = Math.max(board.maxRow, endRow);
  const nextMinCol = Math.min(board.minCol, col);
  const nextMaxCol = Math.max(board.maxCol, endCol);

  const nextHeight = nextMaxRow - nextMinRow + 1;
  const nextWidth = nextMaxCol - nextMinCol + 1;
  if (nextHeight > maxGridDim || nextWidth > maxGridDim) {
    return null;
  }

  // 2. Cells immediately before start and after end MUST be empty (no run-on words)
  if (board.cells.has(toCellKey(row - dr, col - dc))) {
    return null;
  }
  if (board.cells.has(toCellKey(endRow + dr, endCol + dc))) {
    return null;
  }

  // 3. Walk every letter: must match on intersections & have empty side-neighbors on new cells
  let intersections = 0;
  for (let i = 0; i < word.length; i += 1) {
    const r = row + dr * i;
    const c = col + dc * i;
    const existing = board.cells.get(toCellKey(r, c));

    if (existing !== undefined) {
      if (existing !== word[i]) {
        return null;
      }
      intersections += 1;
    } else {
      // Orthogonal side neighbours must be empty so no unintended 2-letter runs form
      const sideA = board.cells.has(toCellKey(r + dc, c + dr));
      const sideB = board.cells.has(toCellKey(r - dc, c - dr));
      if (sideA || sideB) {
        return null;
      }
    }
  }

  // Must cross at least one existing word and not be completely overwritten
  if (intersections === 0 || intersections === word.length) {
    return null;
  }

  // Prefer higher intersections, compact area, and balanced aspect ratio
  const area = nextHeight * nextWidth;
  const aspectPenalty = Math.abs(nextHeight - nextWidth) * 1.5;
  const score = intersections * 18 - area * 0.45 - aspectPenalty + jitter;

  return { row, col, direction, score };
}

function commitPlacement(
  board: PlacedBoard,
  word: string,
  row: number,
  col: number,
  direction: WordDirection,
): void {
  const dr = direction === 'down' ? 1 : 0;
  const dc = direction === 'across' ? 1 : 0;

  for (let i = 0; i < word.length; i += 1) {
    const r = row + dr * i;
    const c = col + dc * i;
    board.cells.set(toCellKey(r, c), word[i]);
    if (r < board.minRow) board.minRow = r;
    if (r > board.maxRow) board.maxRow = r;
    if (c < board.minCol) board.minCol = c;
    if (c > board.maxCol) board.maxCol = c;
  }

  board.placements.push({ word, row, col, direction });
}

function findBestPlacementForWord(
  board: PlacedBoard,
  word: string,
  maxGridDim: number,
  rng: () => number,
): PlacementCandidate | null {
  let best: PlacementCandidate | null = null;

  for (const placed of board.placements) {
    const candidateDir: WordDirection =
      placed.direction === 'across' ? 'down' : 'across';
    const pDr = placed.direction === 'down' ? 1 : 0;
    const pDc = placed.direction === 'across' ? 1 : 0;
    const cDr = candidateDir === 'down' ? 1 : 0;
    const cDc = candidateDir === 'across' ? 1 : 0;

    for (let pi = 0; pi < placed.word.length; pi += 1) {
      const targetChar = placed.word[pi];
      const anchorRow = placed.row + pDr * pi;
      const anchorCol = placed.col + pDc * pi;

      for (let wi = 0; wi < word.length; wi += 1) {
        if (word[wi] !== targetChar) continue;
        const startRow = anchorRow - cDr * wi;
        const startCol = anchorCol - cDc * wi;

        const candidate = evaluateCandidatePlacement(
          board,
          word,
          startRow,
          startCol,
          candidateDir,
          maxGridDim,
          rng() * 2,
        );

        if (candidate && (!best || candidate.score > best.score)) {
          best = candidate;
        }
      }
    }
  }

  return best;
}

function buildCrosswordForRoot(
  rootWord: string,
  subWords: readonly string[],
  config: DifficultyConfig,
  rng: () => number,
): PlacedBoard {
  const board: PlacedBoard = {
    cells: new Map(),
    placements: [],
    minRow: 0,
    maxRow: 0,
    minCol: 0,
    maxCol: rootWord.length - 1,
  };

  commitPlacement(board, rootWord, 0, 0, 'across');

  // Prefer longer words (4+ letters) with slight seeded shuffle per length bucket
  const others = subWords.filter((w) => w !== rootWord);
  const longWords = seededShuffle(
    others.filter((w) => w.length >= 5),
    rng,
  );
  const mediumWords = seededShuffle(
    others.filter((w) => w.length === 4),
    rng,
  );
  const shortWords = seededShuffle(
    others.filter((w) => w.length === 3),
    rng,
  );
  const orderedCandidates = [...longWords, ...mediumWords, ...shortWords];

  for (const word of orderedCandidates) {
    if (board.placements.length >= config.targetWords) {
      break;
    }
    const placement = findBestPlacementForWord(
      board,
      word,
      config.maxGridDim,
      rng,
    );
    if (placement) {
      commitPlacement(
        board,
        word,
        placement.row,
        placement.col,
        placement.direction,
      );
    }
  }

  return board;
}

/**
 * Deterministically generates a valid, interlocking UK-English anagram
 * crossword level for any `levelId` using the supplied offline lexicon.
 */
export function generateProceduralLevel(
  levelId: number,
  lexicon: UkLexicon,
): LevelDefinition {
  const config = getDifficultyForLevel(levelId);
  const rootPool =
    config.wheelSize === 8
      ? lexicon.roots8
      : config.wheelSize === 7
        ? lexicon.roots7
        : lexicon.roots6;

  if (rootPool.length === 0) {
    throw new Error(`No UK root words available for wheel size ${config.wheelSize}`);
  }

  // Deterministic non-repeating cycle through the root pool per epoch
  const epoch = Math.floor(levelId / rootPool.length);
  const indexInEpoch = levelId % rootPool.length;
  const epochOrder = seededShuffle(rootPool, createSeededRng((epoch + 1) * 0x45d9f3b));

  const levelRng = createSeededRng(Math.imul(levelId, 2654435761) ^ 0x85ebca6b);

  let chosenRoot = epochOrder[indexInEpoch];
  let bestBoard: PlacedBoard | null = null;
  let bestSubWords: string[] = [];

  // Probe up to 12 roots if needed to guarantee rich word count
  const maxAttempts = Math.min(12, epochOrder.length);
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const root = epochOrder[(indexInEpoch + attempt) % epochOrder.length];
    const letters = root.split('');
    const subWords = lexicon.words.filter(
      (w) => w.length >= 3 && w.length <= root.length && canFormFromLetters(w, letters),
    );

    if (subWords.length < config.minWords) {
      continue;
    }

    const board = buildCrosswordForRoot(root, subWords, config, levelRng);
    if (
      !bestBoard ||
      board.placements.length > bestBoard.placements.length
    ) {
      bestBoard = board;
      chosenRoot = root;
      bestSubWords = subWords;
    }

    if (board.placements.length >= config.minWords) {
      break;
    }
  }

  if (!bestBoard) {
    throw new Error(`Unable to generate procedural level ${levelId}`);
  }

  const normalizedPlacements: WordPlacement[] = bestBoard.placements.map((p) => ({
    word: p.word,
    row: p.row - bestBoard.minRow,
    col: p.col - bestBoard.minCol,
    direction: p.direction,
  }));

  const rows = bestBoard.maxRow - bestBoard.minRow + 1;
  const cols = bestBoard.maxCol - bestBoard.minCol + 1;
  const placedSet = new Set(normalizedPlacements.map((p) => p.word));
  const bonusWords = bestSubWords.filter((w) => !placedSet.has(w));
  const wheelLetters = seededShuffle(chosenRoot.split(''), levelRng);

  return {
    id: levelId,
    title: generateRegionTitle(levelId),
    letters: wheelLetters,
    rows,
    cols,
    placements: normalizedPlacements,
    bonusWords,
    rewardCoins: config.rewardCoins,
  };
}
