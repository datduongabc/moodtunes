import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { MOODS, moodInfo } from '@/domain/moods';
import { BatteryBanner } from '@/presentation/components/BatteryBanner';
import { BatteryCard } from '@/presentation/components/BatteryCard';
import { MoodIcon } from '@/presentation/components/MoodChip';
import { MoodPicksRow } from '@/presentation/components/MoodPicksRow';
import { PillButton } from '@/presentation/components/PillButton';
import { Screen } from '@/presentation/components/Screen';
import { Cover } from '@/presentation/components/SongRow';
import { SponsoredCard } from '@/presentation/components/SponsoredCard';
import { StatePanel } from '@/presentation/components/StatePanel';
import { Txt } from '@/presentation/components/Txt';
import { WeekRing } from '@/presentation/components/WeekRing';
import { color, MINI_PLAYER_SPACE, radius, space } from '@/presentation/theme/tokens';
import { useHome } from '@/presentation/viewmodels/useHome';
import { useMoodAccent } from '@/presentation/viewmodels/useMoodAccent';

/** SCR-05 Home in the layout of the approved design (Figure 7.1). */
export default function Home() {
  const vm = useHome();
  const tone = useMoodAccent();

  return (
    <Screen offlineText={vm.offline ? "You're offline. Showing saved picks" : null}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* the top of Home takes the colour of the current mood */}
        <View
          pointerEvents="none"
          style={[styles.glow, { backgroundImage: `linear-gradient(180deg, ${tone.base}66, ${color.background}00)` }]}
        />
        {/* Brand */}
        <View style={styles.brand} accessible accessibilityRole="image" accessibilityLabel="MoodTunes">
          <View style={styles.mark}>
            <MaterialCommunityIcons name="music-note" size={24} color={color.onPrimaryContainer} />
          </View>
          <Txt variant="titleLarge" style={styles.bold}>
            Mood
            <Txt variant="titleLarge" style={[styles.bold, { color: color.primary }]}>
              Tunes
            </Txt>
          </Txt>
        </View>

        {/* Greeting and mood */}
        <Pressable
          onPress={() => router.push('/check-in')}
          accessibilityRole="button"
          accessibilityLabel={vm.label ? `You feel ${vm.label}. Change mood` : 'Choose your mood'}
          style={styles.moodLine}
        >
          <Txt variant="bodyLarge" muted>
            {vm.greeting}
          </Txt>
          <View style={styles.row}>
            <Txt variant="headlineMedium" style={styles.bold}>
              {vm.label ? `You feel ${vm.label}` : 'How do you feel?'}
            </Txt>
            {vm.mood ? <MoodIcon mood={vm.mood} size={26} /> : null}
          </View>
        </Pressable>

        {/* Ready to focus */}
        <View style={[styles.focus, { backgroundImage: `linear-gradient(120deg, ${tone.accent}, ${tone.base})` }]}>
          <View style={styles.rowBetween}>
            <Txt variant="titleLarge" style={[styles.bold, styles.onFocus]}>
              Ready to focus?
            </Txt>
            <View style={styles.badge}>
              <MaterialCommunityIcons name="timer-outline" size={14} color={tone.onAccent} />
              <Txt variant="labelMedium" style={styles.onFocus}>
                {`${vm.focus.todayMin} min today`}
              </Txt>
            </View>
          </View>
          <Txt variant="bodyLarge" style={styles.onFocus}>
            {`${vm.focus.focusMin} min focus · ${vm.focus.breakMin} min break · ${vm.focus.mixLabel}`}
          </Txt>
          <PillButton kind="dark" icon="play" onPress={() => router.push('/pomodoro')}>
            Start now
          </PillButton>
        </View>

        {/* Listening battery (FR-08) */}
        <BatteryBanner />
        <BatteryCard />

        {/* Your week */}
        <View style={styles.section}>
          <Txt variant="titleLarge" style={styles.bold} accessibilityRole="header">
            Your week
          </Txt>
          <Pressable
            style={styles.ring}
            onPress={() => router.push({ pathname: '/profile', params: { section: 'diary' } })}
            accessibilityRole="button"
            accessibilityLabel="Open the diary"
          >
            <WeekRing shares={vm.weekShares} title="7 days" subtitle="Tap a mood" />
          </Pressable>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.legend}>
            {(vm.weekShares.length > 0 ? vm.weekShares.map((s) => s.mood) : MOODS.slice(0, 4).map((m) => m.code)).map(
              (m) => (
                <Pressable
                  key={m}
                  onPress={() => router.push({ pathname: '/profile', params: { section: 'diary', mood: m } })}
                  accessibilityRole="button"
                  accessibilityLabel={`${moodInfo(m).label}: open my diary for this mood`}
                  style={styles.legendPill}
                >
                  <View style={[styles.legendDot, { backgroundColor: moodInfo(m).color }]} />
                  <Txt variant="titleSmall">{moodInfo(m).label}</Txt>
                </Pressable>
              ),
            )}
          </ScrollView>
          <PillButton
            kind="secondary"
            icon="share-variant"
            onPress={() => router.push({ pathname: '/share-card', params: { kind: 'week' } })}
          >
            Share my week
          </PillButton>
        </View>

        {/* FR-25 Quick question */}
        {vm.quick ? (
          <View style={styles.card}>
            <Txt variant="labelLarge" muted style={styles.caps}>
              QUICK QUESTION
            </Txt>
            <View style={styles.row}>
              <Cover uri={vm.quick.imageUrl} size={64} />
              <View style={styles.flex}>
                <Txt variant="titleMedium" numberOfLines={1}>
                  {vm.quick.title}
                </Txt>
                <Txt variant="bodyMedium" muted numberOfLines={2}>
                  {`${vm.quick.artistName} · you listened to this recently`}
                </Txt>
              </View>
            </View>
            <Txt variant="titleMedium" style={styles.bold}>
              Which mood fits this song?
            </Txt>
            <View style={styles.answers}>
              {MOODS.map((m) => (
                <Pressable
                  key={m.code}
                  onPress={() => void vm.answerQuick(m.code)}
                  accessibilityRole="button"
                  accessibilityLabel={`${m.label} fits this song`}
                  style={({ pressed }) => [styles.answer, pressed && { borderColor: m.color }]}
                >
                  <Txt variant="titleSmall">{m.label}</Txt>
                </Pressable>
              ))}
            </View>
            <Txt variant="bodyMedium" muted>
              Tap the mood that fits best. Your answer helps tag songs.
            </Txt>
          </View>
        ) : null}

        {vm.sponsored && vm.mood ? (
          <SponsoredCard song={vm.sponsored} mood={vm.mood} onPress={() => void vm.playSponsored()} />
        ) : null}

        {vm.mood ? null : (
          <StatePanel
            icon="emoticon-outline"
            title="Choose a mood to get picks"
            action="Choose mood"
            onAction={() => router.push('/check-in')}
          />
        )}
        {vm.rowMoods.map((m) => (
          <MoodPicksRow key={m} mood={m} />
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  bold: { fontWeight: '700' },
  content: {
    padding: space.margin,
    paddingTop: space.area,
    gap: space.area,
    paddingBottom: MINI_PLAYER_SPACE + space.area,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.grid },
  mark: {
    width: 40,
    height: 40,
    borderRadius: radius.medium,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.primaryContainer,
  },
  moodLine: { gap: space.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.grid },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.tight },
  focus: { gap: space.grid, padding: space.area, borderRadius: radius.xl, overflow: 'hidden' },
  onFocus: { color: '#000000' },
  glow: { position: 'absolute', top: 0, left: 0, right: 0, height: 360 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.text,
    paddingHorizontal: space.grid,
    paddingVertical: space.text,
    borderRadius: radius.full,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  section: { gap: space.group },
  ring: { alignSelf: 'center' },
  legend: { gap: space.tight },
  legendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.tight,
    height: 44,
    paddingHorizontal: space.group,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: color.outline,
  },
  legendDot: { width: 12, height: 12, borderRadius: 6 },
  card: { gap: space.grid, padding: space.area, borderRadius: radius.xl, backgroundColor: color.container },
  caps: { letterSpacing: 1 },
  answers: { flexDirection: 'row', flexWrap: 'wrap', gap: space.tight },
  answer: {
    height: 44,
    justifyContent: 'center',
    paddingHorizontal: space.group,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: color.outline,
  },
});
