import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SegmentedButtons } from 'react-native-paper';
import { minutesLabel } from '@/core/time';
import { moodInfo } from '@/domain/moods';
import { color, MINI_PLAYER_SPACE, radius, space } from '../theme/tokens';
import type { StatsPeriod } from '../viewmodels/useMoodStats';
import { useProfileOverview } from '../viewmodels/useProfileOverview';
import { PillButton } from './PillButton';
import { SongRow } from './SongRow';
import { Txt } from './Txt';
import { WeekRing } from './WeekRing';

/**
 * Overview section of Profile. It gathers the parts of the approved design that describe the
 * listener: "My week in moods", mood statistics, "Today's focus" with sharing, and recent songs.
 */
export function ProfileOverview() {
  const vm = useProfileOverview();
  const periodText = vm.stats.period === 'week' ? 'this week' : 'this month';

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {/* My week in moods */}
      <View style={styles.card}>
        <Txt variant="titleLarge" style={styles.bold} accessibilityRole="header">
          My week in moods
        </Txt>
        <View style={styles.center}>
          <WeekRing shares={vm.weekShares} size={168} thickness={22} title="7 days" />
        </View>
        <PillButton
          kind="secondary"
          icon="share-variant"
          onPress={() => router.push({ pathname: '/share-card', params: { kind: 'week' } })}
        >
          Share my week
        </PillButton>
      </View>

      {/* FR-14 mood statistics */}
      <View style={styles.card}>
        <Txt variant="titleLarge" style={styles.bold} accessibilityRole="header">
          Mood statistics
        </Txt>
        <SegmentedButtons
          value={vm.stats.period}
          onValueChange={(v) => vm.stats.setPeriod(v as StatsPeriod)}
          buttons={[
            { value: 'week', label: 'This week' },
            { value: 'month', label: 'This month' },
          ]}
        />
        {vm.stats.state === 'success' ? (
          <>
            <Txt muted>{`${vm.stats.total} ${vm.stats.total === 1 ? 'tag' : 'tags'} ${periodText}`}</Txt>
            {vm.stats.shares.map((s) => {
              const m = moodInfo(s.mood);
              const percent = Math.round(s.share * 100);
              return (
                <View
                  key={s.mood}
                  style={styles.statRow}
                  accessible
                  accessibilityLabel={`${m.label}, ${percent} percent, ${s.count} ${s.count === 1 ? 'tag' : 'tags'}`}
                >
                  <View style={styles.statLabel}>
                    <MaterialCommunityIcons name={m.icon as never} size={18} color={m.color} />
                    <Txt variant="titleSmall">{m.label}</Txt>
                  </View>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${Math.max(percent, 2)}%`, backgroundColor: m.color }]} />
                  </View>
                  <Txt variant="labelLarge" style={styles.percent}>
                    {`${percent}%`}
                  </Txt>
                </View>
              );
            })}
          </>
        ) : (
          <Txt muted>
            {vm.stats.state === 'loading'
              ? 'Loading your tags…'
              : vm.stats.state === 'empty'
                ? `No tags ${periodText}. Tag the songs you listen to and your mood mix appears here.`
                : "Couldn't load your tags. Check your connection."}
          </Txt>
        )}
      </View>

      {/* Today's focus */}
      <View style={styles.card}>
        <Txt variant="titleLarge" style={styles.bold} accessibilityRole="header">
          {"Today's focus"}
        </Txt>
        <View style={styles.tiles}>
          <View style={styles.tile}>
            <Txt variant="labelMedium" muted>
              Focused today
            </Txt>
            <Txt variant="titleLarge">{minutesLabel(vm.focus.todayFocusMinutes)}</Txt>
          </View>
          <View style={styles.tile}>
            <Txt variant="labelMedium" muted>
              Sessions completed
            </Txt>
            <Txt variant="titleLarge">{vm.focus.totalSessions}</Txt>
          </View>
        </View>
        <View style={styles.tile}>
          <Txt variant="labelMedium" muted>
            Total focus time
          </Txt>
          <Txt variant="titleLarge">{minutesLabel(vm.focus.totalFocusMinutes)}</Txt>
        </View>
        <PillButton
          kind="secondary"
          icon="share-variant"
          onPress={() => router.push({ pathname: '/share-card', params: { kind: 'focus' } })}
        >
          Share my focus
        </PillButton>
      </View>

      {/* Recently played */}
      {vm.recentSongs.length > 0 ? (
        <View style={styles.section}>
          <Txt variant="titleLarge" style={[styles.bold, styles.inset]} accessibilityRole="header">
            Recently played
          </Txt>
          {vm.recentSongs.map((song, i) => (
            <SongRow
              key={song.id}
              song={song}
              active={song.id === vm.currentId}
              onPress={() => void vm.playRecent(i)}
            />
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.margin, paddingBottom: MINI_PLAYER_SPACE + space.area, gap: space.group },
  bold: { fontWeight: '700' },
  card: { gap: space.grid, padding: space.group, borderRadius: radius.xl, backgroundColor: color.container },
  center: { alignItems: 'center' },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: space.grid },
  statLabel: { flexDirection: 'row', alignItems: 'center', gap: space.tight, width: 108 },
  track: { flex: 1, height: 10, borderRadius: radius.full, backgroundColor: color.containerHigh, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.full },
  percent: { width: 44, textAlign: 'right' },
  tiles: { flexDirection: 'row', gap: space.grid },
  tile: {
    flex: 1,
    gap: space.text,
    padding: space.grid,
    borderRadius: radius.large,
    backgroundColor: color.containerHigh,
  },
  section: { gap: space.text, marginHorizontal: -space.margin },
  inset: { paddingHorizontal: space.margin },
});
