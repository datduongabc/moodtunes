import { MaterialCommunityIcons } from '@expo/vector-icons';
import { skipToken } from '@reduxjs/toolkit/query';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { TextInput } from 'react-native-paper';
import { MOODS } from '@/domain/moods';
import type { Song } from '@/domain/types';
import { useSongTagsQuery } from '@/data/remote/api';
import { MoodCard } from '@/presentation/components/MoodChip';
import { PillButton } from '@/presentation/components/PillButton';
import { Txt } from '@/presentation/components/Txt';
import { color, space } from '@/presentation/theme/tokens';
import { useAppSelector } from '@/store';
import { toggleTag } from '@/store/services';

const NOTE_MAX = 140;

/** SCR-09 Tag sheet (FR-04): two taps from Now Playing (AC-04.1.1), note up to 140 characters (AC-04.1.4). */
export default function TagSheet() {
  const song = useAppSelector((s) => s.player.queue[s.player.index]);
  // a tag or note not loaded yet would be overwritten by the first tap or by Done
  const { isLoading } = useSongTagsQuery(song?.id ?? skipToken);
  if (!song) return null;
  if (isLoading) {
    return (
      <View style={[styles.sheet, styles.loading]}>
        <ActivityIndicator color={color.primary} accessibilityLabel="Loading your tags" />
      </View>
    );
  }
  return <TagSheetBody key={song.id} song={song} />;
}

function TagSheetBody({ song }: { song: Song }) {
  const tags = useAppSelector((s) => s.tags.bySong[song.id]);
  const online = useAppSelector((s) => s.network.online);
  const firstNote = tags ? (Object.values(tags).find((t) => t?.note)?.note ?? '') : '';
  const [note, setNote] = useState(firstNote);
  const selected = MOODS.filter((m) => tags?.[m.code]);
  const anyPending = selected.some((m) => tags?.[m.code]?.pending);

  const done = () => {
    const trimmed = note.trim() || null;
    for (const m of selected) {
      if ((tags?.[m.code]?.note ?? null) !== trimmed) void toggleTag(song.id, m.code, { note: trimmed, forceOn: true });
    }
    router.back();
  };

  return (
    <ScrollView style={styles.sheet} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.head}>
        <Txt variant="titleLarge" accessibilityRole="header">
          How does this song feel?
        </Txt>
        <Txt muted numberOfLines={1}>
          {song.title}, {song.artistName}
        </Txt>
      </View>
      <View style={styles.grid}>
        {[0, 2, 4, 6].map((r) => (
          <View key={r} style={styles.row}>
            {MOODS.slice(r, r + 2).map((m) => (
              <MoodCard
                key={m.code}
                mood={m.code}
                compact
                role="checkbox"
                selected={!!tags?.[m.code]}
                pending={tags?.[m.code]?.pending}
                onPress={() => void toggleTag(song.id, m.code, { note: note.trim() || null })}
              />
            ))}
          </View>
        ))}
      </View>
      <View style={styles.note}>
        <TextInput
          mode="outlined"
          label="Note (optional)"
          placeholder="Deadline night, third coffee"
          value={note}
          onChangeText={(t) => setNote([...t].slice(0, NOTE_MAX).join(''))}
          maxLength={NOTE_MAX}
          disabled={selected.length === 0}
          testID="tag-note"
        />
        <View style={styles.counter}>
          <Txt variant="bodySmall" muted>
            Only you can see this note
          </Txt>
          <Txt variant="bodySmall" muted accessibilityLabel={`${NOTE_MAX - [...note].length} characters left`}>
            {[...note].length}/{NOTE_MAX}
          </Txt>
        </View>
      </View>
      {!online && anyPending ? (
        <View style={styles.pending}>
          <MaterialCommunityIcons name="clock-outline" size={18} color={color.warning} />
          <Txt variant="bodySmall" style={{ color: color.warning, flex: 1 }}>
            {"You're offline. Your tags will sync when you reconnect"}
          </Txt>
        </View>
      ) : null}
      <PillButton onPress={done} testID="tag-done">
        Done
      </PillButton>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sheet: { backgroundColor: color.container },
  loading: { padding: space.area, alignItems: 'center' },
  content: { padding: space.margin, paddingBottom: space.area, gap: space.group },
  head: { gap: space.text },
  grid: { gap: space.grid },
  row: { flexDirection: 'row', gap: space.grid },
  note: { gap: space.text },
  counter: { flexDirection: 'row', justifyContent: 'space-between' },
  pending: { flexDirection: 'row', gap: space.tight, alignItems: 'center' },
});
