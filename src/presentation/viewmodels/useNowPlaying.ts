import { skipToken } from '@reduxjs/toolkit/query';
import { PlayerService } from '@/data/player/PlayerService';
import { useSongMoodsQuery, useSongTagsQuery } from '@/data/remote/api';
import { MOOD_CODES, type Mood } from '@/domain/types';
import { useAppSelector } from '@/store';
import { cycleRepeat, shuffleQueue } from '@/store/services';

/** View model for SCR-07 (UC-04). */
export function useNowPlaying() {
  const p = useAppSelector((s) => s.player);
  const song = p.queue[p.index] ?? null;
  useSongTagsQuery(song?.id ?? skipToken); // own tags older than the diary's 90 days too
  const myTags = useAppSelector((s) => (song ? s.tags.bySong[song.id] : undefined));
  const moods = MOOD_CODES.filter((m) => myTags?.[m]) as Mood[];
  // community mood of the song (aggregates of song_mood_stats, refreshed every 15 minutes)
  const { data: community } = useSongMoodsQuery(song?.id ?? skipToken);
  const top = community?.[0] ?? null;
  return {
    song,
    source: p.source,
    isPlaying: p.isPlaying,
    isBuffering: p.isBuffering,
    position: p.positionSec,
    duration: p.durationSec || song?.durationSec || 0,
    hasNext: p.index < p.queue.length - 1,
    hasPrevious: p.index > 0,
    myMoods: moods,
    community: top,
    // the screen takes the colour of the community mood, or of the listener's own first tag
    toneMood: top?.mood ?? moods[0] ?? null,
    repeat: p.repeat,
    canShuffle: p.queue.length > 1,
    shuffle: () => void shuffleQueue(),
    cycleRepeat,
    pending: (m: Mood) => !!myTags?.[m]?.pending,
    toggle: () => (p.isPlaying ? PlayerService.pause() : PlayerService.play()),
    next: () => PlayerService.next(),
    previous: () => PlayerService.previous(),
    seek: (sec: number) => PlayerService.seekTo(sec),
  };
}
