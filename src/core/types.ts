export interface Point2D {
  readonly x: number;
  readonly y: number;
}

export interface WheelLetter {
  readonly id: string;
  readonly char: string;
}

export interface WheelNodeLayout {
  readonly id: string;
  readonly char: string;
  readonly index: number;
  readonly angleRad: number;
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

export type WordDirection = 'across' | 'down';

export interface WordPlacement {
  readonly word: string;
  readonly row: number;
  readonly col: number;
  readonly direction: WordDirection;
}

export interface LevelDefinition {
  readonly id: number;
  readonly title: string;
  readonly letters: readonly string[];
  readonly rows: number;
  readonly cols: number;
  readonly placements: readonly WordPlacement[];
  readonly bonusWords: readonly string[];
  readonly rewardCoins: number;
}

export type GridCellKind = 'void' | 'unsolved' | 'solved' | 'hinted';

export interface GridCellViewModel {
  readonly row: number;
  readonly col: number;
  readonly key: string;
  readonly kind: GridCellKind;
  readonly letter: string | null;
}

export type WordValidationOutcome =
  | 'solved'
  | 'bonus'
  | 'already_solved'
  | 'already_bonus'
  | 'too_short'
  | 'invalid_letters'
  | 'not_a_word';

export interface WordValidationResult {
  readonly word: string;
  readonly outcome: WordValidationOutcome;
}
