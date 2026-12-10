import { skipToken } from '@reduxjs/toolkit/query';
import { useMemo } from 'react';
import { greetingFor } from '@/core/time';
import { moodInfo } from '@/domain/moods';
import { moodShares, startOfLocalWeek } from '@/domain/stats';
import type { Mood } from '@/domain/types';
import { useProfileQuery, useRecommendationsQuery } from '@/data/remote/api';
import { useAppDispatch, useAppSelector } from '@/store';
import { playSongs, toggleTag } from '@/store/services';
import { uiActions } from '@/store/uiSlice';
import { useClock } from './useClock';
import { useDiaryEntries } from './useDiary';
import { usePomodoroStats } from './usePomodoroStats';

const FALLBACK_ROWS: Mood[] = ['happy', 'sad', 'relaxed', 'focused'];

/** View model for SCR-05 Home in the layout of the approved design (Figure 7.1). */
export function useHome() {
  const dispatch = useAppDispatch();
  const mood = useAppSelector((s) => s.mood.current);
  const recent = useAppSelector((s) => s.player.recent);
  const online = useAppSelector((s) => s.network.online);
  const currentId = useAppSelector((s) => s.player.queue[s.player.index]?.id);
  const myTags = useAppSelector((s) => s.tags.bySong);
  const focusMin = useAppSelector((s) => s.pomodoro.focusMin);
  const breakMin = useAppSelector((s) => s.pomodoro.breakMin);
  const focusMood = useAppSelector((s) => s.pomodoro.mood);
  const uid = useAppSelector((s) => s.session.userId);
  const { data: profile } = useProfileQuery(uid ?? '', { skip: !uid });
  const focus = usePomodoroStats();
  const now = useClock();
  const { entries } = useDiaryEntries();
  // same cache entry as the first picks row, so no extra request
  const recs = useRecommendationsQuery(mood ? { mood, context: null } : skipToken);

  // "Your week": share of each mood in the week's tags, largest first (ring and legend)
  const weekShares = useMemo(() => moodShares(entries, startOfLocalWeek(now).getTime()), [entries, now]);

  // rows of picks: the current mood first, then the moods of the week, then common moods
  const rowMoods = useMemo(() => {
    const out: Mood[] = [];
    for (const m of [mood, ...weekShares.map((s) => s.mood), ...FALLBACK_ROWS]) {
      if (m && !out.includes(m)) out.push(m);
    }
    return out.slice(0, 3);
  }, [mood, weekShares]);

  // FR-25 Quick question: a recently played song that the listener has not tagged yet
  const quick = useMemo(
    () => recent.find((s) => s.id !== currentId && Object.keys(myTags[s.id] ?? {}).length === 0) ?? null,
    [recent, currentId, myTags],
  );

  // CHANGELOG-spec entry 11: a recommended song shown as a visual "Sponsored" placeholder
  const recSongs = recs.data?.items.map((i) => i.song) ?? [];
  const sponsored = recSongs.length > 3 ? recSongs.at(-1)! : null;

  return {
    greeting: `${greetingFor(new Date(now).getHours())}${profile?.displayName ? `, ${profile.displayName}` : ''}`,
    mood,
    label: mood ? moodInfo(mood).label : null,
    offline: !online,
    focus: {
      focusMin,
      breakMin,
      mixLabel: `${moodInfo(focusMood).label} focus mix`,
      todayMin: focus.todayFocusMinutes,
    },
    weekShares,
    rowMoods,
    quick,
    answerQuick: async (m: Mood) => {
      if (!quick) return;
      await toggleTag(quick.id, m, { forceOn: true }); // FR-25 uses the tagging use case (API-07)
      dispatch(uiActions.snack(`Tagged ${moodInfo(m).label}. Thanks, your answer helps tag songs`));
    },
    sponsored,
    playSponsored: () =>
      sponsored && mood ? playSongs(recSongs, recSongs.length - 1, `${moodInfo(mood).label} mix`) : Promise.resolve(),
  };
}
