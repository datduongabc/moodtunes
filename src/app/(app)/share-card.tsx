import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { IconButton, TextInput } from 'react-native-paper';
import { moodInfo } from '@/domain/moods';
import { MoodIcon } from '@/presentation/components/MoodChip';
import { PillButton } from '@/presentation/components/PillButton';
import { Screen } from '@/presentation/components/Screen';
import { Txt } from '@/presentation/components/Txt';
import { color, radius, space, tint } from '@/presentation/theme/tokens';
import { SHARE_NOTE_MAX, useShareCard, type ShareKind } from '@/presentation/viewmodels/useShareCard';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** "Share your week" and "Share your focus" of the approved design (Figure 7.4, FR-26). */
export default function ShareCard() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const kind: ShareKind = params.kind === 'focus' ? 'focus' : 'week';
  const vm = useShareCard(kind);
  const week = kind === 'week';

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.top}>
        <IconButton icon="close" onPress={() => router.back()} accessibilityLabel="Close" />
        <Txt variant="titleLarge" accessibilityRole="header">
          {week ? 'Share your week' : 'Share your focus'}
        </Txt>
      </View>
      <KeyboardAvoidingView behavior="height" style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View
            style={[styles.card, { backgroundImage: `linear-gradient(160deg, ${color.primaryContainer}, #1E1048)` }]}
          >
            <View style={styles.brand}>
              <MaterialCommunityIcons name="music-note" size={18} color={color.onPrimaryContainer} />
              <Txt variant="titleSmall">MoodTunes</Txt>
            </View>
            <Txt variant="headlineSmall">{week ? 'My week in moods' : "Today's focus"}</Txt>
            {week ? (
              <View style={styles.days}>
                {vm.days.map((d) => {
                  const m = d.mood ? moodInfo(d.mood) : null;
                  return (
                    <View key={d.day} style={styles.day}>
                      <View
                        style={[styles.dot, m ? { backgroundColor: tint(m.color, 0.35), borderColor: m.color } : null]}
                      >
                        {d.mood ? <MoodIcon mood={d.mood} size={18} /> : null}
                      </View>
                      <Txt variant="labelSmall">{DAYS.at(d.day)}</Txt>
                    </View>
                  );
                })}
              </View>
            ) : (
              <View style={styles.focusRow}>
                <Txt style={styles.big}>{vm.focus.todayFocusMinutes}</Txt>
                <Txt variant="titleMedium">min focused today</Txt>
              </View>
            )}
            <Txt variant="bodyMedium">
              {week
                ? vm.shares.length > 0
                  ? vm.shares
                      .slice(0, 3)
                      .map((s) => `${moodInfo(s.mood).label} ${Math.round(s.share * 100)}%`)
                      .join(' · ')
                  : 'No moods tagged yet this week'
                : `${vm.focus.totalSessions} focus sessions in total`}
            </Txt>
            <Txt variant="labelMedium" muted>
              moodtunes.app
            </Txt>
          </View>

          <View>
            <TextInput
              mode="outlined"
              placeholder={week ? 'Write something about your week...' : 'Write something about your session...'}
              value={vm.note}
              onChangeText={vm.setNote}
              multiline
              maxLength={SHARE_NOTE_MAX}
              outlineStyle={{ borderRadius: radius.medium }}
              accessibilityLabel="Note to share"
            />
            <Txt variant="labelMedium" muted style={styles.counter}>
              {`${vm.note.length}/${SHARE_NOTE_MAX}`}
            </Txt>
          </View>

          <Txt variant="bodySmall" muted>
            The share sheet lets you pick Facebook, Messenger, Instagram or any other app.
          </Txt>
          <PillButton icon="share-variant" onPress={() => void vm.share()} testID="share-summary">
            Share
          </PillButton>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.text, paddingRight: space.margin },
  content: { padding: space.margin, gap: space.group },
  card: { gap: space.grid, padding: space.area, borderRadius: radius.xl, overflow: 'hidden' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.tight },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: space.text },
  dot: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  focusRow: { flexDirection: 'row', alignItems: 'baseline', gap: space.tight },
  big: { fontSize: 56, lineHeight: 64, fontWeight: '700', color: color.onSurface },
  counter: { textAlign: 'right', marginTop: space.text },
});
