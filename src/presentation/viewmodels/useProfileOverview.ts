import { useMemo } from 'react';
import { moodShares, startOfLocalWeek } from '@/domain/stats';
import { useAppSelector } from '@/store';
import { playSongs } from '@/store/services';
import { useClock } from './useClock';
import { useDiaryEntries } from './useDiary';
import { useMoodStats } from './useMoodStats';
import { usePomodoroStats } from './usePomodoroStats';

/**
 * View model of the Overview section of Profile: the week in moods, mood statistics (FR-14),
 * today's focus (FR-12) and the recently played songs kept on the device (AC-10.1.5).
 */
export function useProfileOverview() {
  const now = useClock();
  const { entries } = useDiaryEntries();
  const stats = useMoodStats();
  const focus = usePomodoroStats();
  const recent = useAppSelector((s) => s.player.recent);
  const currentId = useAppSelector((s) => s.player.queue[s.player.index]?.id);
  const weekShares = useMemo(() => moodShares(entries, startOfLocalWeek(now).getTime()), [entries, now]);
  const recentSongs = recent.slice(0, 5);
  return {
    weekShares,
    stats,
    focus,
    recentSongs,
    currentId,
    playRecent: (index: number) => playSongs(recentSongs, index, 'Recently played'),
  };
}
