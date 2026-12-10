import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Appbar, Button, IconButton } from 'react-native-paper';
import { rankMovement, type RankMovement } from '@/domain/charts';
import { MOODS, moodInfo } from '@/domain/moods';
import { InfoNote } from '@/presentation/components/InfoNote';
import { MoodIcon } from '@/presentation/components/MoodChip';
import { Screen } from '@/presentation/components/Screen';
import { SkeletonRow, SongRow } from '@/presentation/components/SongRow';
import { SponsoredCard } from '@/presentation/components/SponsoredCard';
import { StatePanel } from '@/presentation/components/StatePanel';
import { Txt } from '@/presentation/components/Txt';
import { color, MINI_PLAYER_SPACE, radius, space } from '@/presentation/theme/tokens';
import { useCharts } from '@/presentation/viewmodels/useCharts';

/** SCR-10 Mood charts. */
export default function Charts() {
  const vm = useCharts();
  const header = (
    <View style={styles.head}>
      <View style={styles.titleRow}>
        <View style={styles.flex}>
          <Txt variant="headlineSmall" accessibilityRole="header">
            Top {vm.label}
          </Txt>
          <Txt muted>Top 20 this week</Txt>
        </View>
        {vm.entries.length > 0 ? (
          <Pressable
            onPress={() => void vm.playAll()}
            style={styles.playAll}
            accessibilityRole="button"
            accessibilityLabel={`Play all, top ${vm.label}`}
            testID="play-chart"
          >
            <MaterialCommunityIcons name="play" size={24} color={color.onPrimary} />
          </Pressable>
        ) : null}
      </View>
      {vm.isSample ? <InfoNote text="Not enough votes this week, so popular picks fill the chart" /> : null}
    </View>
  );

  return (
    <Screen offlineText={vm.offlineText}>
      <Appbar.Header style={styles.bar}>
        <Appbar.Content title="Chart" titleStyle={styles.title} />
      </Appbar.Header>
      <Txt variant="bodyLarge" muted style={styles.subtitle}>
        Top songs by mood
      </Txt>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.selector}
        style={styles.selectorWrap}
      >
        {MOODS.map((m) => {
          const selected = vm.mood === m.code;
          return (
            <Pressable
              key={m.code}
              onPress={() => vm.setMood(m.code)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={m.label}
              style={[styles.pill, { borderColor: m.color }, selected && { backgroundColor: m.color }]}
            >
              <MoodIcon mood={m.code} size={18} color={selected ? '#000000' : undefined} />
              <Txt variant="labelLarge" style={selected ? styles.dark : null}>
                {m.label}
              </Txt>
            </Pressable>
          );
        })}
      </ScrollView>
      {vm.state === 'success' ? (
        <FlashList
          data={vm.entries}
          keyExtractor={(e) => `${e.rank}-${e.song.id}`}
          ListHeaderComponent={header}
          ListFooterComponent={
            <View style={styles.footer}>
              {vm.entries.length > 3 ? (
                <SponsoredCard
                  song={vm.entries.at(-1)!.song}
                  mood={vm.mood}
                  onPress={() => void vm.playAll(vm.entries.length - 1)}
                />
              ) : null}
              {vm.updatedText ? (
                <Txt variant="bodySmall" muted style={styles.updated}>
                  {vm.updatedText}
                </Txt>
              ) : null}
            </View>
          }
          refreshControl={<RefreshControl refreshing={vm.refreshing} onRefresh={vm.refresh} />}
          contentContainerStyle={{ paddingBottom: MINI_PLAYER_SPACE }}
          renderItem={({ item, index }) => {
            const voted = vm.voted(item.song.id, item.myVote);
            return (
              <SongRow
                song={item.song}
                onPress={() => void vm.playAll(index)}
                subtitle={`${item.song.artistName} · ${item.votes} votes`}
                meter={{ value: vm.maxVotes > 0 ? item.votes / vm.maxVotes : 0, color: moodInfo(vm.mood).color }}
                leading={<RankCell rank={item.rank} movement={rankMovement(item.rank, item.previousRank)} />}
                trailing={
                  <View style={styles.actions}>
                    <Button
                      compact
                      mode={voted ? 'contained-tonal' : 'outlined'}
                      icon={voted ? 'check' : undefined}
                      onPress={() => void vm.vote(item.song.id, item.myVote)}
                      accessibilityLabel={`${voted ? 'Voted' : 'Vote'} for ${item.song.title}`}
                    >
                      {voted ? 'Voted' : 'Vote'}
                    </Button>
                    <IconButton
                      icon="play"
                      size={24}
                      iconColor={color.onSurface}
                      onPress={() => void vm.playAll(index)}
                      accessibilityLabel={`Play ${item.song.title}`}
                    />
                  </View>
                }
              />
            );
          }}
        />
      ) : (
        <View style={styles.flex}>
          {header}
          {vm.state === 'loading' ? Array.from({ length: 6 }, (_, k) => <SkeletonRow key={k} />) : null}
          {vm.state === 'empty' ? (
            <StatePanel
              icon="chart-bar"
              title="No songs in this chart yet"
              body="Tag songs with this mood to fill it."
            />
          ) : null}
          {vm.state === 'error' || vm.state === 'offline' ? (
            <StatePanel
              icon="alert-circle-outline"
              title="Couldn't load the chart"
              body="Check your connection and try again."
              action="Try again"
              onAction={vm.refresh}
            />
          ) : null}
        </View>
      )}
    </Screen>
  );
}

const MOVEMENT_ICON: Record<RankMovement['kind'], { icon: 'arrow-up' | 'arrow-down' | 'minus' | null; tone: string }> =
  {
    up: { icon: 'arrow-up', tone: color.success },
    down: { icon: 'arrow-down', tone: color.error },
    same: { icon: 'minus', tone: color.onSurfaceVariant },
    new: { icon: null, tone: color.primary },
  };

/** Rank with its movement since the previous snapshot (FR-13); the label is read by TalkBack. */
function RankCell({ rank, movement }: { rank: number; movement: RankMovement }) {
  const { icon, tone } = MOVEMENT_ICON[movement.kind];
  return (
    <View style={styles.rankCell} accessible accessibilityLabel={`Rank ${rank}, ${movement.label}`}>
      <Txt variant="titleMedium" style={styles.rank}>
        {rank}
      </Txt>
      {icon ? (
        <View style={styles.movement}>
          <MaterialCommunityIcons name={icon} size={12} color={tone} />
          {movement.kind === 'up' || movement.kind === 'down' ? (
            <Txt variant="labelSmall" style={{ color: tone }}>
              {movement.by}
            </Txt>
          ) : null}
        </View>
      ) : (
        <Txt variant="labelSmall" style={{ color: tone }}>
          NEW
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bar: { backgroundColor: color.background },
  title: { fontSize: 28, fontWeight: '700' },
  subtitle: { paddingHorizontal: space.margin, marginTop: -space.tight, paddingBottom: space.grid },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.text,
    height: 40,
    paddingHorizontal: space.grid,
    borderRadius: radius.full,
    borderWidth: 1.5,
  },
  dark: { color: '#000000' },
  actions: { flexDirection: 'row', alignItems: 'center' },
  footer: { paddingHorizontal: space.margin, paddingTop: space.grid, gap: space.tight },
  selectorWrap: { flexGrow: 0 },
  selector: { gap: space.tight, paddingHorizontal: space.margin, paddingBottom: space.tight },
  head: { gap: space.grid, paddingHorizontal: space.margin, paddingVertical: space.tight },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.group },
  playAll: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: color.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankCell: { width: 32, alignItems: 'center' },
  rank: { textAlign: 'center' },
  movement: { flexDirection: 'row', alignItems: 'center' },
  updated: { textAlign: 'center', padding: space.group },
});
