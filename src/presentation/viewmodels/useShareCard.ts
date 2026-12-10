import { useMemo, useState } from 'react';
import { Share } from 'react-native';
import { buildFocusSummaryMessage, buildMoodSummaryMessage } from '@/domain/share';
import { moodShares, startOfLocalWeek, weekDayMoods } from '@/domain/stats';
import { useAppDispatch } from '@/store';
import { uiActions } from '@/store/uiSlice';
import { useClock } from './useClock';
import { useDiaryEntries } from './useDiary';
import { usePomodoroStats } from './usePomodoroStats';

export type ShareKind = 'week' | 'focus';
export const SHARE_NOTE_MAX = 200;

/**
 * View model of the share screen of the approved design ("Share your week", "Share your focus"):
 * a preview card, an optional note of up to 200 characters, and the Android share sheet (FR-26).
 * The summary is sent as text; an image card is a possible upgrade (CHANGELOG-spec entry 14).
 */
export function useShareCard(kind: ShareKind) {
  const dispatch = useAppDispatch();
  const now = useClock();
  const { entries } = useDiaryEntries();
  const focus = usePomodoroStats();
  const [note, setNote] = useState('');
  const shares = useMemo(() => moodShares(entries, startOfLocalWeek(now).getTime()), [entries, now]);
  const days = useMemo(() => weekDayMoods(entries, now), [entries, now]);

  const summary =
    kind === 'week'
      ? buildMoodSummaryMessage('week', shares)
      : buildFocusSummaryMessage(focus.todayFocusMinutes, focus.totalSessions);

  return {
    kind,
    note,
    setNote: (t: string) => setNote(t.slice(0, SHARE_NOTE_MAX)),
    shares,
    days,
    focus,
    summary,
    share: async () => {
      const text = note.trim();
      try {
        await Share.share({ message: text ? `${text}\n${summary} #MoodTunes` : `${summary} #MoodTunes` });
      } catch {
        dispatch(uiActions.snack("Couldn't open the share sheet. Try again"));
      }
    },
  };
}
