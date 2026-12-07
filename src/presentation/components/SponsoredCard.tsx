import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { moodInfo } from '@/domain/moods';
import type { Mood, Song } from '@/domain/types';
import { radius, space } from '../theme/tokens';
import { moodGradient } from './MoodChip';
import { Txt } from './Txt';

/**
 * "Sponsored" card of the approved design: a visual placeholder only (CHANGELOG-spec entry 11). It
 * shows a song from the catalogue; no advertiser, payment, audio ad, ad SDK or tracking is involved.
 */
export function SponsoredCard({ song, mood, onPress }: { song: Song; mood: Mood; onPress: () => void }) {
  const label = moodInfo(mood).label;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Sponsored, ${label}: ${song.title} by ${song.artistName}`}
      style={({ pressed }) => [styles.card, { backgroundImage: moodGradient(mood, 90) }, pressed && { opacity: 0.85 }]}
    >
      <Image
        source={song.imageUrl ? { uri: song.imageUrl } : null}
        style={styles.cover}
        contentFit="cover"
        cachePolicy="disk"
        accessible={false}
      />
      <View style={styles.text}>
        <Txt variant="labelSmall" style={styles.dark}>
          {`SPONSORED · ${label.toUpperCase()}`}
        </Txt>
        <Txt variant="titleMedium" numberOfLines={1} style={styles.dark}>
          {song.title}
        </Txt>
        <Txt variant="bodySmall" numberOfLines={1} style={styles.dark}>
          {song.artistName}
        </Txt>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.grid,
    padding: space.grid,
    borderRadius: radius.large,
    overflow: 'hidden',
  },
  cover: { width: 64, height: 64, borderRadius: radius.small },
  text: { flex: 1, minWidth: 0, gap: 2 },
  dark: { color: '#000000' },
});
