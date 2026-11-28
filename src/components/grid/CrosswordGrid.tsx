import { useMemo } from 'react';
import { projectCrosswordGrid } from '../../core/puzzle/gridProjector';
import { useGameStore } from '../../store/gameStore';
import { CrosswordTile, type GridDensity } from './CrosswordTile';

export function CrosswordGrid() {
  const currentLevel = useGameStore((s) => s.puzzle.currentLevel);
  const solvedWords = useGameStore((s) => s.puzzle.solvedWords);
  const revealedCells = useGameStore((s) => s.puzzle.revealedCells);
  const isTargetMode = useGameStore((s) => s.puzzle.isTargetMode);
  const revealTargetCell = useGameStore((s) => s.revealTargetCell);

  const cells = useMemo(() => {
    if (!currentLevel) return [];
    return projectCrosswordGrid(currentLevel, solvedWords, revealedCells).flat();
  }, [currentLevel, solvedWords, revealedCells]);

  if (!currentLevel) {
    return null;
  }

  const maxDim = Math.max(currentLevel.rows, currentLevel.cols);
  const density: GridDensity =
    maxDim >= 8 ? 'dense' : maxDim === 7 ? 'compact' : 'standard';

  const gapClass =
    density === 'dense'
      ? 'gap-[3px] sm:gap-gutter-xs p-gutter-xs'
      : density === 'compact'
        ? 'gap-gutter-xs sm:gap-gutter-sm p-gutter-xs sm:p-gutter-sm'
        : 'gap-gutter-sm sm:gap-gutter-md p-gutter-sm sm:p-gutter-md';

  return (
    <section
      aria-label="Crossword puzzle grid"
      className="w-full flex-1 flex items-center justify-center min-h-0 py-2 sm:py-3"
    >
      <div
        className={`grid w-full max-w-xs sm:max-w-md ${gapClass}`}
        style={{
          gridTemplateColumns: `repeat(${currentLevel.cols}, minmax(0, 1fr))`,
        }}
      >
        {cells.map((cell) => (
          <CrosswordTile
            key={cell.key}
            cell={cell}
            density={density}
            isTargetMode={isTargetMode}
            onSelectTarget={revealTargetCell}
          />
        ))}
      </div>
    </section>
  );
}
