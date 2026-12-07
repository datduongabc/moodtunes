import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Appbar, Button, Chip, IconButton } from 'react-native-paper';
import { MOODS, moodInfo } from '@/domain/moods';
import {
  BREAK_MIN_MAX,
  BREAK_MIN_MIN,
  DURATION_STEP,
  FOCUS_MIN_MAX,
  FOCUS_MIN_MIN,
  POMODORO_PRESETS,
} from '@/domain/pomodoro';
import { moodGradient } from '@/presentation/components/MoodChip';
import { PillButton } from '@/presentation/components/PillButton';
import { Screen } from '@/presentation/components/Screen';
import { Cover } from '@/presentation/components/SongRow';
import { Txt } from '@/presentation/components/Txt';
import { minutesLabel } from '@/core/time';
import { color, MINI_PLAYER_SPACE, radius, space } from '@/presentation/theme/tokens';
import { usePomodoro } from '@/presentation/viewmodels/usePomodoro';

const BREAK_TONE = moodInfo('relaxed').color;

/** SCR-13 Focus + Music in the layout of the approved design (Figure 7.3). */
export default function Pomodoro() {
  const vm = usePomodoro();
  return (
    <Screen>
      <Appbar.Header style={styles.bar}>
        <Appbar.Content title="Focus" titleStyle={styles.title} />
        <View style={styles.badge} accessible accessibilityLabel={`${vm.todayFocusMinutes} minutes focused today`}>
          <MaterialCommunityIcons name="timer-outline" size={16} color={color.primary} />
          <Txt variant="labelLarge" style={{ color: color.primary }}>
            {`${vm.todayFocusMinutes} min today`}
          </Txt>
        </View>
      </Appbar.Header>
      {vm.phase !== 'idle' ? <Running vm={vm} /> : vm.summary ? <Summary vm={vm} /> : <Setup vm={vm} />}
    </Screen>
  );
}

type VM = ReturnType<typeof usePomodoro>;

/** Session design: presets (AC-12.1.1), steppers, focus music and Start focus. */
function Setup({ vm }: { vm: VM }) {
  const label = moodInfo(vm.mood).label;
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Txt variant="bodyLarge" muted style={styles.lead}>
        Design your session
      </Txt>

      <View style={styles.section}>
        <Txt variant="titleMedium" accessibilityRole="header">
          Your session
        </Txt>
        <View
          style={styles.plan}
          accessible
          accessibilityLabel={`${vm.focusMin} minutes focus, ${vm.breakMin} minutes break, twice`}
        >
          {[0, 1].map((k) => (
            <View key={k} style={styles.planPair}>
              <View style={[styles.planBlock, { flex: vm.focusMin, backgroundColor: color.primaryContainer }]}>
                <Txt variant="titleSmall">{vm.focusMin}</Txt>
              </View>
              <View style={[styles.planBlock, { flex: Math.max(vm.breakMin, 4), backgroundColor: BREAK_TONE }]}>
                <Txt variant="titleSmall" style={styles.dark}>
                  {vm.breakMin}
                </Txt>
              </View>
            </View>
          ))}
        </View>
        <Txt variant="bodySmall" muted>
          {`Focus: ${label} music · Break: music pauses`}
        </Txt>
      </View>

      <View style={styles.chips}>
        {POMODORO_PRESETS.map((p) => (
          <Chip
            key={p.id}
            selected={vm.presetId === p.id}
            showSelectedOverlay
            onPress={() => vm.selectPreset(p.id, p.focusMin, p.breakMin)}
          >
            {`${p.label} min`}
          </Chip>
        ))}
        <Chip selected={vm.presetId === 'custom'} showSelectedOverlay onPress={() => vm.setCustomFocus(vm.focusMin)}>
          Custom
        </Chip>
      </View>

      <View style={styles.steppers}>
        <Stepper
          title="Focus"
          value={vm.focusMin}
          tone={color.primary}
          onMinus={() => vm.setCustomFocus(vm.focusMin - DURATION_STEP)}
          onPlus={() => vm.setCustomFocus(vm.focusMin + DURATION_STEP)}
          canMinus={vm.focusMin > FOCUS_MIN_MIN}
          canPlus={vm.focusMin < FOCUS_MIN_MAX}
        />
        <Stepper
          title="Break"
          value={vm.breakMin}
          tone={BREAK_TONE}
          onMinus={() => vm.setCustomBreak(vm.breakMin - 1)}
          onPlus={() => vm.setCustomBreak(vm.breakMin + 1)}
          canMinus={vm.breakMin > BREAK_MIN_MIN}
          canPlus={vm.breakMin < BREAK_MIN_MAX}
        />
      </View>

      <View style={styles.section}>
        <Txt variant="titleMedium" accessibilityRole="header">
          Focus music
        </Txt>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.mixes}>
          {MOODS.map((m) => {
            const selected = vm.mood === m.code;
            return (
              <Pressable
                key={m.code}
                onPress={() => vm.setMood(m.code)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${m.label} mix`}
                style={[styles.mix, selected && styles.mixSelected]}
              >
                <View style={[styles.mixArt, { backgroundImage: moodGradient(m.code) }]}>
                  <MaterialCommunityIcons name={m.icon as never} size={44} color="rgba(0,0,0,0.45)" />
                </View>
                <Txt variant="titleSmall" numberOfLines={1}>{`${m.label} mix`}</Txt>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <PillButton icon="play" onPress={() => void vm.startFocus()} loading={vm.startingMusic} testID="pomodoro-start">
        Start focus
      </PillButton>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Txt variant="titleLarge">{`${vm.todayFocusMinutes}m`}</Txt>
          <Txt variant="labelMedium" muted>
            Focused today
          </Txt>
        </View>
        <View style={styles.stat}>
          <Txt variant="titleLarge">{vm.totalSessions}</Txt>
          <Txt variant="labelMedium" muted>
            Sessions completed
          </Txt>
        </View>
      </View>
    </ScrollView>
  );
}

function Stepper(p: {
  title: string;
  value: number;
  tone: string;
  onMinus: () => void;
  onPlus: () => void;
  canMinus: boolean;
  canPlus: boolean;
}) {
  return (
    <View style={styles.stepper}>
      <Txt variant="titleSmall" style={{ color: p.tone }}>
        {p.title}
      </Txt>
      <Txt variant="displaySmall" accessibilityLabel={`${p.title} ${p.value} minutes`}>
        {p.value}
        <Txt variant="bodyLarge" muted>
          {' min'}
        </Txt>
      </Txt>
      <View style={styles.stepButtons}>
        <IconButton
          icon="minus"
          mode="contained-tonal"
          onPress={p.onMinus}
          disabled={!p.canMinus}
          accessibilityLabel={`Shorter ${p.title.toLowerCase()}`}
        />
        <IconButton
          icon="plus"
          mode="contained-tonal"
          onPress={p.onPlus}
          disabled={!p.canPlus}
          accessibilityLabel={`Longer ${p.title.toLowerCase()}`}
        />
      </View>
    </View>
  );
}

/** "Session complete" of the design (page 15), shown when a run with completed rounds ends. */
function Summary({ vm }: { vm: VM }) {
  const run = vm.summary!;
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View>
        <Txt variant="labelLarge" muted>
          Session complete
        </Txt>
        <Txt variant="headlineMedium" style={styles.bold}>
          Great focus today
        </Txt>
      </View>
      <View style={styles.cycles}>
        <Txt style={styles.cyclesNumber}>{run.rounds}</Txt>
        <Txt variant="titleMedium">{run.rounds === 1 ? 'focus round' : 'focus rounds'}</Txt>
        <View style={styles.checks}>
          {Array.from({ length: Math.min(run.rounds, 8) }, (_, k) => (
            <View key={k} style={styles.check}>
              <MaterialCommunityIcons name="check" size={18} color={color.onPrimaryContainer} />
            </View>
          ))}
        </View>
      </View>
      <View style={styles.steppers}>
        <SummaryTile label="Focused time" value={minutesLabel(run.focusMin)} />
        <SummaryTile label="Break time" value={minutesLabel(run.breakMin)} />
      </View>
      <View style={styles.steppers}>
        <SummaryTile label="Songs played" value={String(vm.songsPlayed)} />
        <SummaryTile label="Focused today" value={minutesLabel(vm.todayFocusMinutes)} />
      </View>
      <Txt variant="bodyMedium" muted>
        {`${moodInfo(vm.mood).label} mix played during your focus.`}
      </Txt>
      <PillButton
        kind="secondary"
        icon="share-variant"
        onPress={() => router.push({ pathname: '/share-card', params: { kind: 'focus' } })}
      >
        Share my focus
      </PillButton>
      <PillButton onPress={vm.closeSummary}>Done</PillButton>
    </ScrollView>
  );
}

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.tile}>
      <Txt variant="labelMedium" muted>
        {label}
      </Txt>
      <Txt variant="titleLarge">{value}</Txt>
    </View>
  );
}

/** Running focus or break (Figure 7.3): countdown, progress, music and controls (AC-12.1.2). */
function Running({ vm }: { vm: VM }) {
  const isBreak = vm.phase === 'break';
  const tone = isBreak ? BREAK_TONE : color.primary;
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.runHead}>
        <Txt variant="titleMedium" style={{ color: tone }}>
          {isBreak ? `Break · Round ${vm.round}` : `Focus · Round ${vm.round}`}
        </Txt>
        <Txt variant="bodyMedium" muted>
          {isBreak ? `Next: Focus ${vm.focusMin} min` : `${moodInfo(vm.mood).label} mix`}
        </Txt>
      </View>
      <View style={styles.clockBox}>
        <Txt style={styles.clock} accessibilityLabel={`Remaining ${vm.timeText}`}>
          {vm.timeText}
        </Txt>
        <Txt variant="bodyLarge" muted>
          {`of ${vm.phaseMin} min`}
        </Txt>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${Math.round(vm.progress * 100)}%`, backgroundColor: tone }]} />
        </View>
      </View>

      {isBreak ? (
        <View style={styles.card}>
          <Txt variant="titleMedium">Take a slow breath</Txt>
          <Txt muted>In for 4, out for 6</Txt>
          <View style={styles.chips}>
            {['Drink water', 'Stretch', 'Look away'].map((t) => (
              <Chip key={t} compact>
                {t}
              </Chip>
            ))}
          </View>
          <Txt variant="bodySmall" muted>
            The music stays paused during the break.
          </Txt>
        </View>
      ) : vm.nowPlaying ? (
        <View style={styles.nowPlaying}>
          <Cover uri={vm.nowPlaying.imageUrl} size={56} />
          <View style={styles.flex}>
            <Txt variant="labelMedium" muted>
              Now playing
            </Txt>
            <Txt variant="titleSmall" numberOfLines={1}>
              {vm.nowPlaying.title}
            </Txt>
            <Txt variant="bodySmall" muted numberOfLines={1}>
              {vm.nowPlaying.artistName}
            </Txt>
          </View>
        </View>
      ) : null}

      <PillButton
        icon={vm.isPaused ? 'play' : 'pause'}
        onPress={vm.isPaused ? vm.resume : vm.pause}
        testID="pomodoro-toggle"
      >
        {vm.isPaused ? 'Resume' : 'Pause'}
      </PillButton>
      {!isBreak ? (
        <PillButton kind="secondary" icon="skip-next" onPress={vm.skipToBreak}>
          Skip to break
        </PillButton>
      ) : null}
      <Button textColor={color.error} onPress={vm.reset} testID="pomodoro-reset">
        End session
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  bold: { fontWeight: '700' },
  mixes: { gap: space.grid },
  mix: {
    width: 120,
    gap: space.tight,
    padding: space.text,
    borderRadius: radius.large,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  mixSelected: { borderColor: color.onSurface },
  mixArt: {
    height: 104,
    borderRadius: radius.medium,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  runHead: { gap: space.text },
  cycles: {
    alignItems: 'center',
    gap: space.tight,
    padding: space.area,
    borderRadius: radius.xl,
    backgroundColor: color.container,
  },
  cyclesNumber: { fontSize: 64, lineHeight: 72, fontWeight: '700', color: color.primary },
  checks: { flexDirection: 'row', gap: space.tight },
  check: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.primaryContainer,
  },
  tile: {
    flex: 1,
    gap: space.text,
    padding: space.group,
    borderRadius: radius.large,
    backgroundColor: color.container,
  },
  bar: { backgroundColor: color.background },
  title: { fontSize: 28, fontWeight: '700' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.text,
    marginRight: space.margin,
    paddingHorizontal: space.grid,
    paddingVertical: space.text,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: color.primary,
  },
  content: { padding: space.margin, paddingTop: 0, paddingBottom: MINI_PLAYER_SPACE, gap: space.area },
  lead: { marginTop: -space.tight },
  section: { gap: space.tight },
  plan: { flexDirection: 'row', gap: space.text },
  planPair: { flex: 1, flexDirection: 'row', gap: space.text },
  planBlock: { height: 48, borderRadius: radius.small, alignItems: 'center', justifyContent: 'center' },
  dark: { color: '#000000' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.tight },
  steppers: { flexDirection: 'row', gap: space.grid },
  stepper: {
    flex: 1,
    alignItems: 'center',
    gap: space.tight,
    padding: space.group,
    borderRadius: radius.large,
    borderWidth: 1,
    borderColor: color.outline,
  },
  stepButtons: { flexDirection: 'row', gap: space.tight },
  stats: { flexDirection: 'row', gap: space.grid },
  stat: {
    flex: 1,
    padding: space.group,
    borderRadius: radius.large,
    backgroundColor: color.container,
    gap: space.text,
  },
  clockBox: { alignItems: 'center', gap: space.tight, paddingVertical: space.area },
  clock: { fontSize: 72, lineHeight: 84, fontWeight: '700', color: color.onSurface, fontVariant: ['tabular-nums'] },
  track: {
    alignSelf: 'stretch',
    height: 8,
    borderRadius: radius.full,
    backgroundColor: color.containerHigh,
    overflow: 'hidden',
    marginTop: space.grid,
  },
  fill: { height: '100%', borderRadius: radius.full },
  card: { gap: space.tight, padding: space.group, borderRadius: radius.large, backgroundColor: color.container },
  nowPlaying: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.grid,
    padding: space.grid,
    borderRadius: radius.large,
    backgroundColor: color.container,
  },
});
