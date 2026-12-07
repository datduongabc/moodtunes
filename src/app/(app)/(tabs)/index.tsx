import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip } from 'react-native-paper';
import { CONTEXTS, MOODS, moodInfo } from '@/domain/moods';
import { InfoNote } from '@/presentation/components/InfoNote';
import { MoodChip, MoodIcon } from '@/presentation/components/MoodChip';
import { PillButton } from '@/presentation/components/PillButton';
import { Screen } from '@/presentation/components/Screen';
import { SongCard, SongCardSkeleton } from '@/presentation/components/SongCard';
import { Cover } from '@/presentation/components/SongRow';
import { SponsoredCard } from '@/presentation/components/SponsoredCard';
import { StatePanel } from '@/presentation/components/StatePanel';
import { Txt } from '@/presentation/components/Txt';
import { color, MINI_PLAYER_SPACE, radius, space, tint } from '@/presentation/theme/tokens';
import { useHome } from '@/presentation/viewmodels/useHome';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** SCR-05 Home in the layout of the approved design (Figure 7.1). */
export default function Home() {
  const vm = useHome();
  const ctx = CONTEXTS.find((c) => c.code === vm.context);

  return (
    <Screen offlineText={vm.fromCache ? "You're offline. Showing saved picks" : null}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Brand and mood */}
        <View style={styles.brand} accessible accessibilityRole="image" accessibilityLabel="MoodTunes">
          <View style={styles.mark}>
            <MaterialCommunityIcons name="music-note" size={18} color={color.onPrimaryContainer} />
          </View>
          <Txt variant="titleMedium">MoodTunes</Txt>
        </View>
        <Pressable
          onPress={() => router.push('/check-in')}
          accessibilityRole="button"
          accessibilityLabel={vm.label ? `You feel ${vm.label}. Change mood` : 'Choose your mood'}
          style={styles.moodLine}
        >
          <Txt variant="bodyMedium" muted>
            {vm.greeting}
          </Txt>
          <View style={styles.row}>
            <Txt variant="headlineSmall">{vm.label ? `You feel ${vm.label}` : 'How do you feel?'}</Txt>
            {vm.mood ? <MoodIcon mood={vm.mood} size={20} /> : null}
            <MaterialCommunityIcons name="pencil-outline" size={18} color={color.onSurfaceVariant} />
          </View>
          {ctx ? (
            <Chip compact style={styles.ctx}>
              {ctx.label}
            </Chip>
          ) : null}
        </Pressable>

        {/* Focus card */}
        <View style={styles.focus}>
          <View style={styles.rowBetween}>
            <Txt variant="titleMedium" style={styles.onFocus}>
              Ready to focus?
            </Txt>
            <View style={styles.badge}>
              <MaterialCommunityIcons name="timer-outline" size={14} color={color.onPrimaryContainer} />
              <Txt variant="labelSmall" style={styles.onFocus}>
                {`${vm.focus.todayMin} min today`}
              </Txt>
            </View>
          </View>
          <Txt variant="bodySmall" style={styles.onFocus}>
            {`${vm.focus.focusMin} min focus · ${vm.focus.breakMin} min break`}
          </Txt>
          <PillButton icon="play" compact onPress={() => router.push('/pomodoro')} contentStyle={{ height: 40 }}>
            Start now
          </PillButton>
        </View>

        {/* Your week */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Txt variant="titleMedium" accessibilityRole="header">
              Your week
            </Txt>
            <Button compact onPress={() => router.push({ pathname: '/profile', params: { section: 'diary' } })}>
              Open diary
            </Button>
          </View>
          <View style={styles.days}>
            {vm.week.map((d) => {
              const m = d.mood ? moodInfo(d.mood) : null;
              return (
                <View
                  key={d.day}
                  style={styles.day}
                  accessible
                  accessibilityLabel={`${DAY_NAMES.at(d.day)}: ${m ? m.label : 'no tags'}`}
                >
                  <View style={[styles.dot, m ? { backgroundColor: tint(m.color, 0.3), borderColor: m.color } : null]}>
                    {d.mood ? <MoodIcon mood={d.mood} size={16} /> : null}
                  </View>
                  <Txt variant="labelSmall" muted>
                    {DAYS.at(d.day)}
                  </Txt>
                </View>
              );
            })}
          </View>
          {vm.weekMoods.length > 0 ? (
            <View style={styles.legend}>
              {vm.weekMoods.map((m) => (
                <MoodChip key={m} mood={m} compact />
              ))}
            </View>
          ) : (
            <Txt variant="bodySmall" muted>
              Tag the songs you hear and your week fills with moods.
            </Txt>
          )}
          <PillButton kind="secondary" icon="share-variant" compact onPress={() => void vm.shareWeek()}>
            Share my week
          </PillButton>
        </View>

        {/* FR-25 Quick question */}
        {vm.quick ? (
          <View style={styles.card} accessibilityLabel="Quick question">
            <Txt variant="labelSmall" muted>
              QUICK QUESTION
            </Txt>
            <View style={styles.row}>
              <Cover uri={vm.quick.imageUrl} />
              <View style={styles.flex}>
                <Txt variant="titleSmall" numberOfLines={1}>
                  {vm.quick.title}
                </Txt>
                <Txt variant="bodySmall" muted numberOfLines={1}>
                  {`${vm.quick.artistName} · you listened to this recently`}
                </Txt>
              </View>
            </View>
            <Txt variant="titleSmall">Which mood fits this song?</Txt>
            <View style={styles.legend}>
              {MOODS.map((m) => (
                <MoodChip key={m.code} mood={m.code} compact onPress={() => void vm.answerQuick(m.code)} />
              ))}
            </View>
            <Txt variant="bodySmall" muted>
              Tap the mood that fits best. Your answer helps tag songs.
            </Txt>
          </View>
        ) : null}

        {/* Picks for the current mood */}
        {vm.mood ? (
          <View style={styles.section}>
            <View style={styles.row}>
              <MoodIcon mood={vm.mood} />
              <Txt variant="titleMedium" accessibilityRole="header">
                {`${vm.label} picks`}
              </Txt>
            </View>
            {vm.isSample ? (
              <InfoNote text={`Few songs are tagged ${vm.label} yet, so these are popular picks`} />
            ) : null}
            {vm.state === 'success' ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cards}>
                {vm.items.map((item, i) => (
                  <SongCard
                    key={item.song.id}
                    song={item.song}
                    active={item.song.id === vm.currentId}
                    onPress={() => void vm.play(i)}
                  />
                ))}
              </ScrollView>
            ) : null}
            {vm.state === 'loading' ? (
              <View style={styles.cards}>
                {[0, 1, 2].map((k) => (
                  <SongCardSkeleton key={k} />
                ))}
              </View>
            ) : null}
            {vm.state === 'error' || vm.state === 'offline' ? (
              <StatePanel
                icon={vm.state === 'offline' ? 'cloud-off-outline' : 'alert-circle-outline'}
                title={vm.state === 'offline' ? 'No saved picks for this mood' : "Couldn't load songs"}
                body={
                  vm.state === 'offline'
                    ? 'Connect to the internet to get recommendations.'
                    : 'Check your connection and try again.'
                }
                action="Try again"
                onAction={() => void vm.retry()}
              />
            ) : null}
            {vm.state === 'empty' ? <StatePanel icon="music-note-off" title="No songs for this mood yet" /> : null}
          </View>
        ) : (
          <StatePanel
            icon="emoticon-outline"
            title="Choose a mood to get picks"
            action="Choose mood"
            onAction={() => router.push('/check-in')}
          />
        )}

        {vm.sponsored && vm.mood ? (
          <SponsoredCard song={vm.sponsored} mood={vm.mood} onPress={() => void vm.playSong(vm.sponsored!.id)} />
        ) : null}

        {vm.top.length > 0 ? (
          <View style={styles.section}>
            <Txt variant="titleMedium" accessibilityRole="header">
              {`Top ${vm.label} this week`}
            </Txt>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cards}>
              {vm.top.map((song, i) => (
                <SongCard
                  key={song.id}
                  song={song}
                  active={song.id === vm.currentId}
                  onPress={() => void vm.playTop(i)}
                />
              ))}
            </ScrollView>
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  content: { padding: space.margin, gap: space.area, paddingBottom: MINI_PLAYER_SPACE + space.area },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.tight },
  mark: {
    width: 28,
    height: 28,
    borderRadius: radius.small,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.primaryContainer,
  },
  moodLine: { gap: space.text, marginTop: -space.tight },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.tight },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.tight },
  ctx: { alignSelf: 'flex-start' },
  focus: {
    gap: space.grid,
    padding: space.group,
    borderRadius: radius.large,
    backgroundColor: color.primaryContainer,
  },
  onFocus: { color: color.onPrimaryContainer },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.text,
    paddingHorizontal: space.tight,
    paddingVertical: 2,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  card: { gap: space.grid, padding: space.group, borderRadius: radius.large, backgroundColor: color.container },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: space.text },
  dot: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: color.outlineVariant,
  },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: space.tight },
  section: { gap: space.grid },
  cards: { flexDirection: 'row', gap: space.grid },
});
