import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScrollView, Share, StyleSheet, View } from 'react-native';
import { Button, SegmentedButtons } from 'react-native-paper';
import { moodInfo } from '@/domain/moods';
import { buildMoodSummaryMessage } from '@/domain/share';
import { SkeletonRow } from './SongRow';
import { StatePanel } from './StatePanel';
import { Txt } from './Txt';
import { color, MINI_PLAYER_SPACE, radius, space } from '../theme/tokens';
import { useMoodStats, type StatsPeriod } from '../viewmodels/useMoodStats';

/**
 * Mood statistics (FR-14), shown in Profile: share of each mood in my own tags this week or this
 * month, with sharing of the summary as text through the Android share sheet (FR-26).
 */
export function MoodStatsPanel({ onShareError }: { onShareError: () => void }) {
  const vm = useMoodStats();
  const periodText = vm.period === 'week' ? 'this week' : 'this month';
  const share = async () => {
    try {
      await Share.share({ message: buildMoodSummaryMessage(vm.period, vm.shares) });
    } catch {
      onShareError();
    }
  };
  return (
    <View style={styles.flex}>
      <View style={styles.periods}>
        <SegmentedButtons
          value={vm.period}
          onValueChange={(v) => vm.setPeriod(v as StatsPeriod)}
          buttons={[
            { value: 'week', label: 'This week' },
            { value: 'month', label: 'This month' },
          ]}
        />
      </View>
      {vm.state === 'success' ? (
        <ScrollView contentContainerStyle={styles.content}>
          <Txt muted>
            {vm.total} {vm.total === 1 ? 'tag' : 'tags'} {periodText}
          </Txt>
          {vm.shares.map((s) => {
            const m = moodInfo(s.mood);
            const percent = Math.round(s.share * 100);
            return (
              <View
                key={s.mood}
                style={styles.row}
                accessible
                accessibilityLabel={`${m.label}, ${percent} percent, ${s.count} ${s.count === 1 ? 'tag' : 'tags'}`}
              >
                <View style={styles.label}>
                  <MaterialCommunityIcons name={m.icon as never} size={20} color={m.color} />
                  <Txt variant="titleSmall">{m.label}</Txt>
                </View>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${Math.max(percent, 2)}%`, backgroundColor: m.color }]} />
                </View>
                <Txt variant="labelLarge" style={styles.percent}>
                  {percent}%
                </Txt>
              </View>
            );
          })}
          <Button mode="outlined" icon="share-variant" onPress={() => void share()} style={styles.share}>
            {vm.period === 'week' ? 'Share my week' : 'Share my month'}
          </Button>
        </ScrollView>
      ) : null}
      {vm.state === 'loading' ? Array.from({ length: 4 }, (_, k) => <SkeletonRow key={k} />) : null}
      {vm.state === 'empty' ? (
        <StatePanel
          icon="chart-donut"
          title={`No tags ${periodText}`}
          body="Tag the songs you listen to and your mood mix appears here."
        />
      ) : null}
      {vm.state === 'error' || vm.state === 'offline' ? (
        <StatePanel
          icon="alert-circle-outline"
          title="Couldn't load your tags"
          body="Check your connection and try again."
          action="Try again"
          onAction={vm.retry}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  share: { marginTop: space.tight },
  periods: { paddingHorizontal: space.margin, paddingBottom: space.grid },
  content: { padding: space.margin, gap: space.group, paddingBottom: MINI_PLAYER_SPACE },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.grid },
  label: { flexDirection: 'row', alignItems: 'center', gap: space.tight, width: 112 },
  track: { flex: 1, height: 12, borderRadius: radius.full, backgroundColor: color.containerHigh, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.full },
  percent: { width: 44, textAlign: 'right' },
});
