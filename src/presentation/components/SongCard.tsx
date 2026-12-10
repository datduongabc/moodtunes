import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Song } from '@/domain/types';
import { color, radius, space } from '../theme/tokens';
import { Txt } from './Txt';

export const SONG_CARD_SIZE = 140;

/** Square song card for the horizontal rows on Home (approved design). */
export function SongCard({ song, onPress, active }: { song: Song; onPress: () => void; active?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${song.title} by ${song.artistName}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }]}
    >
      <Image
        source={song.imageUrl ? { uri: song.imageUrl } : null}
        style={styles.cover}
        contentFit="cover"
        cachePolicy="disk"
        accessible={false}
      />
      <Txt variant="titleMedium" numberOfLines={2} style={active ? { color: color.primary } : null}>
        {song.title}
      </Txt>
      <Txt variant="bodySmall" muted numberOfLines={1}>
        {song.artistName}
      </Txt>
    </Pressable>
  );
}

export function SongCardSkeleton() {
  return (
    <View style={styles.card} accessibilityLabel="Loading">
      <View style={styles.cover} />
      <View style={[styles.block, { width: '80%' }]} />
      <View style={[styles.block, { width: '50%' }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: SONG_CARD_SIZE, gap: space.text },
  cover: {
    width: SONG_CARD_SIZE,
    height: SONG_CARD_SIZE,
    borderRadius: radius.medium,
    backgroundColor: color.containerHigh,
    marginBottom: space.text,
  },
  block: { height: 10, borderRadius: radius.small, backgroundColor: color.container },
});
