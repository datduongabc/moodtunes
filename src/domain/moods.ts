import type { ListeningContext, Mood } from './types';

export type MoodInfo = { code: Mood; label: string; icon: string; color: string; base: string };

/** Accent tones meet 4.5:1 on the black background; base tones end the cover gradients (A01 table 7.2). */
export const MOODS: readonly MoodInfo[] = [
  { code: 'happy', label: 'Happy', icon: 'weather-sunny', color: '#FED639', base: '#FEA21F' },
  { code: 'sad', label: 'Sad', icon: 'weather-rainy', color: '#4FBEF5', base: '#5B70BF' },
  { code: 'motivated', label: 'Motivated', icon: 'fire', color: '#FE873F', base: '#FD506A' },
  { code: 'relaxed', label: 'Relaxed', icon: 'leaf', color: '#47DB82', base: '#18B9A3' },
  { code: 'focused', label: 'Focused', icon: 'target', color: '#A38AF8', base: '#6568EE' },
  { code: 'romantic', label: 'Romantic', icon: 'heart', color: '#FB7EB7', base: '#C285F4' },
  { code: 'nostalgic', label: 'Nostalgic', icon: 'history', color: '#ECB67A', base: '#E57E9D' },
  { code: 'angry', label: 'Angry', icon: 'lightning-bolt', color: '#F87171', base: '#DC2626' },
];

export const moodInfo = (code: Mood): MoodInfo => MOODS.find((m) => m.code === code) ?? MOODS[0];

export const CONTEXTS: readonly { code: ListeningContext; label: string; icon: string }[] = [
  { code: 'study', label: 'Studying', icon: 'book-open-variant' },
  { code: 'work', label: 'Working', icon: 'briefcase-outline' },
  { code: 'commute', label: 'Commuting', icon: 'bus' },
  { code: 'workout', label: 'Working out', icon: 'dumbbell' },
];
