import type { Mood } from './types';

/** Monday 00:00 local time of the week containing `nowMs` (ISO 8601 weeks, as used in Vietnam). */
export function startOfLocalWeek(nowMs: number): Date {
  const d = new Date(nowMs);
  d.setHours(0, 0, 0, 0);
  const sinceMonday = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - sinceMonday);
  return d;
}

export function startOfLocalMonth(nowMs: number): Date {
  const d = new Date(nowMs);
  d.setHours(0, 0, 0, 0);
  d.setDate(1);
  return d;
}

export type MoodShare = { mood: Mood; count: number; share: number };

/** Share of each mood among the listener's own tags since `sinceMs`, largest first (FR-14). */
export function moodShares(tags: readonly { mood: Mood; createdAt: string }[], sinceMs: number): MoodShare[] {
  const counts = new Map<Mood, number>();
  for (const t of tags) {
    if (Date.parse(t.createdAt) >= sinceMs) counts.set(t.mood, (counts.get(t.mood) ?? 0) + 1);
  }
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  return [...counts.entries()]
    .map(([mood, count]) => ({ mood, count, share: count / total }))
    .sort((a, b) => b.count - a.count || a.mood.localeCompare(b.mood));
}

export type DayMood = { day: number; mood: Mood | null };

/**
 * The most tagged mood of each day of the week that contains `nowMs`, Monday first (Home "Your week").
 * Ties go to the most recent tag of that day; a day without tags has `mood: null`.
 */
export function weekDayMoods(tags: readonly { mood: Mood; createdAt: string }[], nowMs: number): DayMood[] {
  const startDate = startOfLocalWeek(nowMs);
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 7);
  const start = startDate.getTime();
  const end = endDate.getTime();
  const days = Array.from({ length: 7 }, () => new Map<Mood, { count: number; last: number }>());
  for (const t of tags) {
    const at = Date.parse(t.createdAt);
    if (at < start || at >= end) continue;
    const m = days.at((new Date(at).getDay() + 6) % 7)!;
    const prev = m.get(t.mood);
    m.set(t.mood, { count: (prev?.count ?? 0) + 1, last: Math.max(prev?.last ?? 0, at) });
  }
  return days.map((m, day) => {
    let best: Mood | null = null;
    let bestCount = 0;
    let bestLast = 0;
    for (const [mood, v] of m) {
      if (v.count > bestCount || (v.count === bestCount && v.last > bestLast)) {
        best = mood;
        bestCount = v.count;
        bestLast = v.last;
      }
    }
    return { day, mood: best };
  });
}
