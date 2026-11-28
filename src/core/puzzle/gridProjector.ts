import type { GridCellViewModel, LevelDefinition } from '../types';

export function toCellKey(row: number, col: number): string {
  return `${row}:${col}`;
}

/**
 * Extracts every active crossword coordinate -> expected uppercase letter.
 * Throws if a malformed level definition has conflicting intersecting letters.
 */
export function getExpectedCellMap(
  level: LevelDefinition,
): ReadonlyMap<string, string> {
  const cellMap = new Map<string, string>();

  for (const placement of level.placements) {
    const word = placement.word.trim().toUpperCase();
    for (let i = 0; i < word.length; i += 1) {
      const row = placement.row + (placement.direction === 'down' ? i : 0);
      const col = placement.col + (placement.direction === 'across' ? i : 0);

      if (row < 0 || row >= level.rows || col < 0 || col >= level.cols) {
        throw new Error(
          `Word "${word}" in level ${level.id} overflows grid bounds at (${row}, ${col})`,
        );
      }

      const key = toCellKey(row, col);
      const existing = cellMap.get(key);
      const char = word[i];
      if (existing !== undefined && existing !== char) {
        throw new Error(
          `Crossword intersection mismatch in level ${level.id} at (${row}, ${col}): "${existing}" vs "${char}"`,
        );
      }
      cellMap.set(key, char);
    }
  }

  return cellMap;
}

/**
 * Pure projection from level state -> 2D matrix of cell view models for React.
 */
export function projectCrosswordGrid(
  level: LevelDefinition,
  solvedWords: readonly string[],
  revealedCells: readonly string[],
): readonly (readonly GridCellViewModel[])[] {
  const expectedMap = getExpectedCellMap(level);
  const solvedSet = new Set(solvedWords.map((w) => w.trim().toUpperCase()));
  const solvedCellKeys = new Set<string>();
  const hintedCellKeys = new Set(revealedCells);

  for (const placement of level.placements) {
    const word = placement.word.trim().toUpperCase();
    if (!solvedSet.has(word)) continue;
    for (let i = 0; i < word.length; i += 1) {
      const row = placement.row + (placement.direction === 'down' ? i : 0);
      const col = placement.col + (placement.direction === 'across' ? i : 0);
      solvedCellKeys.add(toCellKey(row, col));
    }
  }

  const grid: GridCellViewModel[][] = [];
  for (let row = 0; row < level.rows; row += 1) {
    const rowCells: GridCellViewModel[] = [];
    for (let col = 0; col < level.cols; col += 1) {
      const key = toCellKey(row, col);
      const expectedLetter = expectedMap.get(key);

      if (expectedLetter === undefined) {
        rowCells.push({ row, col, key, kind: 'void', letter: null });
      } else if (solvedCellKeys.has(key)) {
        rowCells.push({ row, col, key, kind: 'solved', letter: expectedLetter });
      } else if (hintedCellKeys.has(key)) {
        rowCells.push({ row, col, key, kind: 'hinted', letter: expectedLetter });
      } else {
        rowCells.push({ row, col, key, kind: 'unsolved', letter: null });
      }
    }
    grid.push(rowCells);
  }

  return grid;
}
