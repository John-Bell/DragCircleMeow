import type { WheelLetter } from '../types';

/**
 * Produces a Fisher-Yates shuffled copy of the wheel letters.
 * Guarantees the visible letter sequence actually changes whenever at least
 * two distinct characters exist, keeping shuffle tactile and responsive.
 */
export function shuffleWheelLetters(
  letters: readonly WheelLetter[],
  rng: () => number = Math.random,
): readonly WheelLetter[] {
  if (letters.length <= 1) {
    return [...letters];
  }

  const distinctChars = new Set(letters.map((l) => l.char.toUpperCase()));
  const originalSignature = letters.map((l) => l.char.toUpperCase()).join('');

  const result = [...letters];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }

  if (distinctChars.size > 1) {
    const nextSignature = result.map((l) => l.char.toUpperCase()).join('');
    if (nextSignature === originalSignature) {
      // Deterministic cyclic shift to the first index with a different character
      const swapIdx = result.findIndex(
        (l) => l.char.toUpperCase() !== result[0].char.toUpperCase(),
      );
      if (swapIdx > 0) {
        const tmp = result[0];
        result[0] = result[swapIdx];
        result[swapIdx] = tmp;
      }
    }
  }

  return result;
}

export function createWheelLetters(chars: readonly string[]): readonly WheelLetter[] {
  return chars.map((char, index) => ({
    id: `tile-${index}-${char.toUpperCase()}`,
    char: char.toUpperCase(),
  }));
}
