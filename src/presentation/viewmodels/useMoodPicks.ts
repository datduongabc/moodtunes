import { moodInfo } from '@/domain/moods';
import { demoteRecentlyPlayed } from '@/domain/recommendations';
import type { Mood, ViewState } from '@/domain/types';
import { useRecommendationsQuery } from '@/data/remote/api';
import { useAppSelector } from '@/store';
import { playSongs } from '@/store/services';
import { useClock } from './useClock';

/** View model of one "<Mood> picks" row on Home (FR-06): up to 20 recommended songs for a mood. */
export function useMoodPicks(mood: Mood) {
  const playedAt = useAppSelector((s) => s.player.playedAt);
  const online = useAppSelector((s) => s.network.online);
  const currentId = useAppSelector((s) => s.player.queue[s.player.index]?.id);
  const now = useClock();
  const q = useRecommendationsQuery({ mood, context: null }, { refetchOnMountOrArgChange: 30 * 60 });
  const items = q.data ? demoteRecentlyPlayed(q.data.items, playedAt, now) : [];

  let state: ViewState;
  if (q.isLoading) state = 'loading';
  else if (q.isError) state = online ? 'error' : 'offline';
  else state = items.length === 0 ? 'empty' : 'success';

  const label = moodInfo(mood).label;
  return {
    label,
    state,
    songs: items.map((i) => i.song),
    isSample: q.data?.isSample ?? false,
    currentId,
    retry: () => void q.refetch(),
    play: (index: number) =>
      playSongs(
        items.map((i) => i.song),
        index,
        `${label} mix`,
      ),
  };
}
