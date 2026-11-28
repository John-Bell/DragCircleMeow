import type { GridCellViewModel } from '../../core/types';

export type GridDensity = 'standard' | 'compact' | 'dense';

interface CrosswordTileProps {
  readonly cell: GridCellViewModel;
  readonly density: GridDensity;
  readonly isTargetMode: boolean;
  readonly onSelectTarget: (row: number, col: number) => void;
}

export function CrosswordTile({
  cell,
  density,
  isTargetMode,
  onSelectTarget,
}: CrosswordTileProps) {
  if (cell.kind === 'void') {
    return <div aria-hidden="true" />;
  }

  const radiusClass =
    density === 'dense'
      ? 'rounded-sm'
      : density === 'compact'
        ? 'rounded-sm sm:rounded-lg'
        : 'rounded-lg sm:rounded-xl';

  const textClass =
    density === 'dense'
      ? 'font-tile text-body-md sm:text-title-md text-on-wood-tile uppercase'
      : density === 'compact'
        ? 'font-tile text-title-md sm:text-tile-md text-on-wood-tile uppercase'
        : 'font-tile text-tile-md sm:text-tile-lg text-on-wood-tile uppercase';

  const bevelClass =
    density === 'dense'
      ? 'border-b-2'
      : density === 'compact'
        ? 'border-b-[3px]'
        : 'border-b-4';

  if (cell.kind === 'solved' || cell.kind === 'hinted') {
    return (
      <div
        className={`aspect-square ${radiusClass} bg-wood-tile border-t border-white/25 ${bevelClass} border-wood-tile-edge shadow-lg flex items-center justify-center animate-tile-reveal`}
        aria-label={`Revealed letter ${cell.letter}`}
      >
        <span className={textClass}>{cell.letter}</span>
      </div>
    );
  }

  if (isTargetMode) {
    return (
      <button
        type="button"
        onClick={() => onSelectTarget(cell.row, cell.col)}
        aria-label={`Reveal tile at row ${cell.row + 1}, column ${cell.col + 1}`}
        className={`aspect-square ${radiusClass} bg-unsolved-tile/75 border-2 border-gold-accent ring-2 ring-gold-accent/40 backdrop-blur-sm shadow-lg flex items-center justify-center transition-transform duration-tile-press ease-tile-press active:scale-95 cursor-pointer`}
      >
        <span className="w-2 h-2 rounded-full bg-gold-accent/90" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div
      className={`aspect-square ${radiusClass} bg-unsolved-tile/60 border border-white/20 backdrop-blur-sm shadow-inner flex items-center justify-center`}
      aria-label="Empty letter tile"
    />
  );
}
