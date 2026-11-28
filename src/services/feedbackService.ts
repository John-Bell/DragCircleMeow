export type TactileCue = 'select' | 'solved' | 'bonus' | 'invalid' | 'complete';

/**
 * Lightweight, dependency-free haptic & Web Audio cue helper.
 * Fails silently when unavailable (e.g., SSR, Vitest, or unsupported browsers).
 */
export function triggerTactileCue(
  cue: TactileCue,
  options: { readonly soundEnabled: boolean; readonly hapticsEnabled: boolean },
): void {
  if (
    options.hapticsEnabled &&
    typeof navigator !== 'undefined' &&
    typeof navigator.vibrate === 'function'
  ) {
    const patterns: Record<TactileCue, number | number[]> = {
      select: 8,
      solved: [12, 24, 18],
      bonus: [10, 20, 10],
      invalid: 25,
      complete: [16, 32, 24, 32, 40],
    };
    try {
      navigator.vibrate(patterns[cue]);
    } catch {
      // Ignore browser permission restrictions
    }
  }

  if (
    !options.soundEnabled ||
    typeof window === 'undefined' ||
    typeof AudioContext === 'undefined'
  ) {
    return;
  }

  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const freqMap: Record<TactileCue, { start: number; end: number; dur: number }> = {
      select: { start: 440, end: 495, dur: 0.045 },
      solved: { start: 523.25, end: 659.25, dur: 0.14 },
      bonus: { start: 587.33, end: 783.99, dur: 0.14 },
      invalid: { start: 220, end: 185, dur: 0.09 },
      complete: { start: 523.25, end: 1046.5, dur: 0.24 },
    };

    const { start, end, dur } = freqMap[cue];
    osc.type = 'sine';
    osc.frequency.setValueAtTime(start, now);
    osc.frequency.exponentialRampToValueAtTime(end, now + dur);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.start(now);
    osc.stop(now + dur);
  } catch {
    // Ignore audio context autoplay errors
  }
}

let sharedAudioContext: AudioContext | null = null;

function getSharedAudioContext(): AudioContext | null {
  if (sharedAudioContext) {
    return sharedAudioContext;
  }
  try {
    sharedAudioContext = new AudioContext();
    return sharedAudioContext;
  } catch {
    return null;
  }
}
