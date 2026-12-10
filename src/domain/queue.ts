/**
 * Shuffle for Now Playing: the current song stays first and the other songs of the queue follow in
 * a random order (Fisher-Yates). `random` is injectable so the order can be tested.
 */
export function shuffleUpNext<T>(queue: readonly T[], index: number, random: () => number = Math.random): T[] {
  if (index < 0 || index >= queue.length) return [...queue];
  const rest = queue.filter((_, i) => i !== index);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const t = rest[i]!;
    rest[i] = rest[j]!;
    rest[j] = t;
  }
  return [queue[index]!, ...rest];
}

export type RepeatMode = 'none' | 'all' | 'single';

/** Repeat button order of common music players: off, whole queue, this song. */
export const nextRepeatMode = (m: RepeatMode): RepeatMode => (m === 'none' ? 'all' : m === 'all' ? 'single' : 'none');
