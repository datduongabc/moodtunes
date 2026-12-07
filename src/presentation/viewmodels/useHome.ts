import { skipToken } from '@reduxjs/toolkit/query';
import { useMemo } from 'react';
import { Share } from 'react-native';
import { greetingFor } from '@/core/time';
import { moodInfo } from '@/domain/moods';
import { demoteRecentlyPlayed } from '@/domain/recommendations';
import { buildMoodSummaryMessage } from '@/domain/share';
import { moodShares, startOfLocalWeek, weekDayMoods } from '@/domain/stats';
import type { Mood, ViewState } from '@/domain/types';
import { useChartQuery, useProfileQuery, useRecommendationsQuery } from '@/data/remote/api';
import { useAppDispatch, useAppSelector } from '@/store';
import { playSongs, toggleTag } from '@/store/services';
import { uiActions } from '@/store/uiSlice';
import { useClock } from './useClock';
import { useDiaryEntries } from './useDiary';
import { usePomodoroStats } from './usePomodoroStats';

/** View model for SCR-05 Home (UC-03, FR-06) in the layout of the approved design. */
export function useHome() {
  const dispatch = useAppDispatch();
  const mood = useAppSelector((s) => s.mood.current);
  const context = useAppSelector((s) => s.mood.context);
  const playedAt = useAppSelector((s) => s.player.playedAt);
  const recent = useAppSelector((s) => s.player.recent);
  const online = useAppSelector((s) => s.network.online);
  const currentId = useAppSelector((s) => s.player.queue[s.player.index]?.id);
  const myTags = useAppSelector((s) => s.tags.bySong);
  const focusMin = useAppSelector((s) => s.pomodoro.focusMin);
  const breakMin = useAppSelector((s) => s.pomodoro.breakMin);
  const uid = useAppSelector((s) => s.session.userId);
  const { data: profile } = useProfileQuery(uid ?? '', { skip: !uid });
  const focus = usePomodoroStats();
  const now = useClock();
  const q = useRecommendationsQuery(mood ? { mood, context } : skipToken, { refetchOnMountOrArgChange: 30 * 60 });
  const chart = useChartQuery(mood ?? skipToken, { refetchOnMountOrArgChange: 15 * 60 });
  const { entries } = useDiaryEntries();

  const items = useMemo(
    () => (q.data ? demoteRecentlyPlayed(q.data.items, playedAt, now) : []),
    [q.data, playedAt, now],
  );
  const top = useMemo(() => (chart.data?.entries ?? []).slice(0, 10).map((e) => e.song), [chart.data]);

  // "Your week": most tagged mood of each day, and the share of each mood for "Share my week"
  const week = useMemo(() => weekDayMoods(entries, now), [entries, now]);
  const weekShares = useMemo(() => moodShares(entries, startOfLocalWeek(now).getTime()), [entries, now]);

  // FR-25 Quick question: a recently played song that the listener has not tagged yet
  const quick = useMemo(
    () => recent.find((s) => s.id !== currentId && Object.keys(myTags[s.id] ?? {}).length === 0) ?? null,
    [recent, currentId, myTags],
  );

  let state: ViewState;
  if (!mood) state = 'empty';
  else if (q.isLoading) state = 'loading';
  else if (q.isError) state = online ? 'error' : 'offline';
  else state = items.length === 0 ? 'empty' : 'success';

  const label = mood ? moodInfo(mood).label : null;

  return {
    greeting: `${greetingFor(new Date(now).getHours())}${profile?.displayName ? `, ${profile.displayName}` : ''}`,
    mood,
    label,
    context,
    state,
    items,
    top,
    currentId,
    isSample: q.data?.isSample ?? false,
    fromCache: q.data?.fromCache ?? false,
    retry: q.refetch,
    focus: { focusMin, breakMin, todayMin: focus.todayFocusMinutes },
    week,
    weekMoods: weekShares.map((s) => s.mood),
    shareWeek: async () => {
      try {
        await Share.share({ message: buildMoodSummaryMessage('week', weekShares) });
      } catch {
        dispatch(uiActions.snack("Couldn't open the share sheet. Try again"));
      }
    },
    quick,
    answerQuick: async (m: Mood) => {
      if (!quick) return;
      await toggleTag(quick.id, m, { forceOn: true }); // FR-25 uses the tagging use case (API-07)
      dispatch(uiActions.snack(`Tagged ${moodInfo(m).label}. Thanks, your answer helps tag songs`));
    },
    // CHANGELOG-spec entry 11: a song of the list shown as a visual "Sponsored" placeholder
    sponsored: items.length > 3 ? items.at(-1)!.song : null,
    play: (index: number) =>
      playSongs(
        items.map((i) => i.song),
        index,
        label ? `${label} mix` : 'Recommendations',
      ),
    playTop: (index: number) => playSongs(top, index, label ? `Top ${label}` : 'Top songs'),
    playSong: (songId: number) => {
      const index = items.findIndex((i) => i.song.id === songId);
      return index >= 0
        ? playSongs(
            items.map((i) => i.song),
            index,
            label ? `${label} mix` : 'Recommendations',
          )
        : null;
    },
  };
}
