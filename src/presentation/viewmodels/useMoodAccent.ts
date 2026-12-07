import { moodInfo } from '@/domain/moods';
import { useAppSelector } from '@/store';
import { color } from '../theme/tokens';

/**
 * Accent of the listener's current mood, so the app takes the colour of how they feel (Home,
 * tab bar). Without a mood the brand violet is used. Mood accents are light tones: text and icons
 * on them are black.
 */
export function useMoodAccent() {
  const mood = useAppSelector((s) => s.mood.current);
  if (!mood) {
    return { mood, accent: color.primary, base: color.primaryContainer, onAccent: '#000000' };
  }
  const m = moodInfo(mood);
  return { mood, accent: m.color, base: m.base, onAccent: '#000000' };
}
