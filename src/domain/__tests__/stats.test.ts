import { moodShares, startOfLocalMonth, startOfLocalWeek, weekDayMoods } from '../stats';
import type { Mood } from '../types';

const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h).toISOString();
const e = (mood: Mood, createdAt: string) => ({ mood, createdAt });

describe('period boundaries', () => {
  it('starts the week on Monday at local midnight', () => {
    // Sunday 15 November 2026 belongs to the week starting Monday 9 November
    const sunday = new Date(2026, 10, 15, 18).getTime();
    const start = startOfLocalWeek(sunday);
    expect([start.getFullYear(), start.getMonth(), start.getDate(), start.getHours()]).toEqual([2026, 10, 9, 0]);
    const monday = new Date(2026, 10, 16, 0, 1).getTime();
    expect(startOfLocalWeek(monday).getDate()).toBe(16);
  });

  it('starts the month on the 1st at local midnight', () => {
    const start = startOfLocalMonth(new Date(2026, 10, 15, 18).getTime());
    expect([start.getMonth(), start.getDate(), start.getHours()]).toEqual([10, 1, 0]);
  });
});

describe('moodShares (AC-14.1.1)', () => {
  const since = new Date(2026, 10, 9).getTime();

  it('counts tags since the start of the period and sorts by share', () => {
    const out = moodShares(
      [
        e('happy', at(2026, 11, 10)),
        e('focused', at(2026, 11, 11)),
        e('focused', at(2026, 11, 12)),
        e('sad', at(2026, 11, 1)), // before the period
      ],
      since,
    );
    expect(out).toEqual([
      { mood: 'focused', count: 2, share: 2 / 3 },
      { mood: 'happy', count: 1, share: 1 / 3 },
    ]);
  });

  it('returns an empty list when there are no tags in the period', () => {
    expect(moodShares([e('sad', at(2026, 11, 1))], since)).toEqual([]);
  });
});

describe('weekDayMoods (Home "Your week")', () => {
  // Thursday 10 December 2026, local time; the week starts on Monday 7 December
  const now = new Date(2026, 11, 10, 15, 0).getTime();
  const at = (day: number, hour: number) => new Date(2026, 11, day, hour).toISOString();

  it('returns seven days, Monday first, with the most tagged mood of each day', () => {
    const days = weekDayMoods(
      [
        { mood: 'happy', createdAt: at(7, 9) },
        { mood: 'sad', createdAt: at(7, 10) },
        { mood: 'happy', createdAt: at(7, 11) },
        { mood: 'focused', createdAt: at(9, 8) },
      ],
      now,
    );
    expect(days).toHaveLength(7);
    expect(days.at(0)).toEqual({ day: 0, mood: 'happy' });
    expect(days.at(1)).toEqual({ day: 1, mood: null });
    expect(days.at(2)).toEqual({ day: 2, mood: 'focused' });
  });

  it('breaks a tie with the most recent tag and ignores other weeks', () => {
    const days = weekDayMoods(
      [
        { mood: 'happy', createdAt: at(8, 9) },
        { mood: 'relaxed', createdAt: at(8, 20) },
        { mood: 'sad', createdAt: at(6, 12) }, // Sunday of the previous week
      ],
      now,
    );
    expect(days.at(1)?.mood).toBe('relaxed');
    expect(days.every((d) => d.mood !== 'sad')).toBe(true);
  });
});
