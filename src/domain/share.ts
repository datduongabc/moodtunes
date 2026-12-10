import { moodInfo } from './moods';
import type { Mood, Song } from './types';

export type SongSharePayload = {
  title: string;
  message: string;
  url: string;
};

const JAMENDO_HOME = 'https://www.jamendo.com';

/**
 * The public track page, not `audioUrl`: the stream URL would make Facebook post a bare MP3 file
 * without title or artwork, while the track page renders a preview card and credits the artist
 * as the Creative Commons licence requires.
 */
const trackPageUrl = (song: Song) =>
  song.jamendoId ? `${JAMENDO_HOME}/track/${encodeURIComponent(song.jamendoId)}` : JAMENDO_HOME;

/** Builds the text and link passed to the native Share Sheet (Facebook, etc.). */
export function buildSongSharePayload(song: Song, moods: Mood[]): SongSharePayload {
  const url = trackPageUrl(song);
  const labels = moods.map((m) => moodInfo(m).label);
  const moodPart = labels.length > 0 ? ` (${labels.join(', ')})` : '';
  const message = `Listening to "${song.title}" by ${song.artistName}${moodPart} on MoodTunes\n${url}`;
  return {
    title: `${song.title} - ${song.artistName}`,
    message,
    url,
  };
}

export type MoodSummaryShare = { mood: Mood; share: number };

/**
 * Text for sharing the listener's mood summary from Profile (FR-26), for example
 * "My week on MoodTunes: Relaxed 45%, Happy 30%, Focused 25%". At most three moods are named.
 */
export function buildMoodSummaryMessage(period: 'week' | 'month', shares: readonly MoodSummaryShare[]): string {
  const head = `My ${period} on MoodTunes`;
  if (shares.length === 0) return `${head}: no moods tagged yet`;
  const parts = shares.slice(0, 3).map((s) => `${moodInfo(s.mood).label} ${Math.round(s.share * 100)}%`);
  return `${head}: ${parts.join(', ')}`;
}

/** Text for sharing today's focus (approved design "Share your focus"), e.g. "Today's focus on MoodTunes: 75 min, 12 sessions in total". */
export function buildFocusSummaryMessage(todayMinutes: number, totalSessions: number): string {
  const sessions = `${totalSessions} ${totalSessions === 1 ? 'session' : 'sessions'} in total`;
  return `Today's focus on MoodTunes: ${todayMinutes} min, ${sessions}`;
}
