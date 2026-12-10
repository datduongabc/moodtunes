import { MaterialCommunityIcons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { IconButton } from 'react-native-paper';
import { duration } from '@/core/time';
import { moodInfo } from '@/domain/moods';
import { MoodChip, MoodIcon, moodGradient } from '@/presentation/components/MoodChip';
import { Screen } from '@/presentation/components/Screen';
import { StatePanel } from '@/presentation/components/StatePanel';
import { Txt } from '@/presentation/components/Txt';
import { color, radius, space } from '@/presentation/theme/tokens';
import { useNowPlaying } from '@/presentation/viewmodels/useNowPlaying';
import { shareSong } from '@/store/services';

/** SCR-07 Now Playing (FR-03). */
export default function NowPlaying() {
  const vm = useNowPlaying();
  const [dragging, setDragging] = useState<number | null>(null);
  if (!vm.song) {
    return (
      <Screen edges={['top', 'bottom']}>
        <StatePanel
          icon="music-note-off"
          title="Nothing is playing"
          action="Browse songs"
          onAction={() => router.replace('/search')}
        />
      </Screen>
    );
  }
  const accent = vm.myMoods[0] ? moodInfo(vm.myMoods[0]) : null;
  const tone = vm.toneMood ? moodInfo(vm.toneMood) : null;
  const pos = dragging ?? vm.position;
  return (
    <Screen edges={['top', 'bottom']}>
      {tone ? (
        <View
          pointerEvents="none"
          style={[styles.glow, { backgroundImage: `linear-gradient(180deg, ${tone.base}99, ${color.background}00)` }]}
        />
      ) : null}
      <View style={styles.top}>
        <IconButton icon="chevron-down" onPress={() => router.back()} accessibilityLabel="Collapse player" />
        <View style={styles.topMid}>
          <Txt variant="labelSmall" muted>
            Playing from
          </Txt>
          <Txt variant="titleSmall" numberOfLines={1}>
            {vm.source || 'Library'}
          </Txt>
        </View>
        <IconButton
          icon="information-outline"
          onPress={() => router.push('/song-info')}
          accessibilityLabel="Song info: artist, source and licence"
        />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.art, vm.toneMood && { backgroundImage: moodGradient(vm.toneMood, 160) }]}>
          {vm.song.imageUrl ? (
            <Image
              source={{ uri: vm.song.imageUrl }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              accessible={false}
            />
          ) : (
            <MaterialCommunityIcons name="music-note" size={96} color={color.onSurfaceVariant} />
          )}
        </View>
        <View style={styles.info}>
          <View style={styles.titleRow}>
            <View style={styles.flex}>
              <Txt variant="headlineSmall" numberOfLines={2}>
                {vm.song.title}
              </Txt>
              <Txt variant="bodyLarge" muted numberOfLines={1}>
                {vm.song.artistName}
              </Txt>
            </View>
            {accent ? <MoodChip mood={accent.code} selected pending={vm.pending(accent.code)} /> : null}
          </View>
          <View
            style={styles.community}
            accessible
            accessibilityLabel={
              vm.community
                ? `${vm.community.listeners} listeners feel ${moodInfo(vm.community.mood).label} with this song`
                : 'No listener has tagged this song yet'
            }
          >
            {vm.community ? <MoodIcon mood={vm.community.mood} size={18} /> : null}
            <Txt variant="bodyMedium" muted>
              {vm.community
                ? `${vm.community.listeners} ${vm.community.listeners === 1 ? 'listener feels' : 'listeners feel'} ${moodInfo(vm.community.mood).label} with this song`
                : 'Be the first to tag the mood of this song'}
            </Txt>
          </View>
          {vm.myMoods.length > 1 ? (
            <View style={styles.tags}>
              {vm.myMoods.slice(1).map((m) => (
                <MoodChip key={m} mood={m} selected compact pending={vm.pending(m)} />
              ))}
            </View>
          ) : null}
        </View>
        <View>
          <Slider
            minimumValue={0}
            maximumValue={Math.max(1, vm.duration)}
            value={pos}
            minimumTrackTintColor={color.onSurface}
            maximumTrackTintColor={color.outlineVariant}
            thumbTintColor={color.onSurface}
            onValueChange={setDragging}
            onSlidingComplete={(v) => {
              vm.seek(v);
              setDragging(null);
            }}
            accessibilityLabel="Seek"
          />
          <View style={styles.times}>
            <Txt variant="labelMedium" muted>
              {duration(pos)}
            </Txt>
            <Txt variant="labelMedium" muted>
              {duration(vm.duration)}
            </Txt>
          </View>
        </View>
        <View style={styles.controls}>
          <IconButton
            icon="shuffle-variant"
            size={26}
            onPress={vm.shuffle}
            disabled={!vm.canShuffle}
            accessibilityLabel="Shuffle the songs after this one"
          />
          <IconButton icon="skip-previous" size={32} onPress={vm.previous} accessibilityLabel="Previous" />
          <Pressable
            onPress={vm.toggle}
            style={styles.play}
            accessibilityRole="button"
            accessibilityLabel={vm.isPlaying ? 'Pause' : 'Play'}
            testID="play-pause"
          >
            {vm.isBuffering ? (
              <ActivityIndicator color={color.inverse} size="large" />
            ) : (
              <MaterialCommunityIcons name={vm.isPlaying ? 'pause' : 'play'} size={40} color={color.inverse} />
            )}
          </Pressable>
          <IconButton
            icon="skip-next"
            size={32}
            onPress={vm.next}
            disabled={!vm.hasNext && vm.repeat === 'none'}
            accessibilityLabel="Next"
          />
          <IconButton
            icon={vm.repeat === 'single' ? 'repeat-once' : vm.repeat === 'all' ? 'repeat' : 'repeat-off'}
            size={26}
            iconColor={vm.repeat === 'none' ? color.onSurfaceVariant : REPEAT_ON}
            onPress={vm.cycleRepeat}
            accessibilityLabel={
              vm.repeat === 'single' ? 'Repeat: this song' : vm.repeat === 'all' ? 'Repeat: queue' : 'Repeat: off'
            }
          />
        </View>
        {vm.repeat !== 'none' ? (
          <Txt variant="labelLarge" style={styles.repeatText} accessibilityLiveRegion="polite">
            {vm.repeat === 'single' ? 'Repeating this song' : 'Repeating the queue'}
          </Txt>
        ) : null}
        <View style={styles.actions}>
          <RoundAction
            icon="tag-outline"
            label="Tag mood"
            onPress={() => router.push('/tag-sheet')}
            testID="tag-mood"
          />
          <RoundAction icon="playlist-music" label="Queue" onPress={() => router.push('/queue')} />
          <RoundAction
            icon="share-variant"
            label="Share"
            onPress={() => void shareSong(vm.song!, vm.myMoods)}
            testID="share-song"
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

/** Round action with its label under it, as in the approved design. */
function RoundAction(p: { icon: string; label: string; onPress: () => void; testID?: string }) {
  return (
    <Pressable
      onPress={p.onPress}
      accessibilityRole="button"
      accessibilityLabel={p.label}
      testID={p.testID}
      style={({ pressed }) => [styles.action, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.actionCircle}>
        <MaterialCommunityIcons name={p.icon as never} size={24} color={color.onSurface} />
      </View>
      <Txt variant="labelMedium">{p.label}</Txt>
    </Pressable>
  );
}

const REPEAT_ON = moodInfo('relaxed').color;

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.text },
  topMid: { flex: 1, alignItems: 'center' },
  content: { padding: space.margin, gap: space.group, alignItems: 'stretch' },
  art: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 360,
    aspectRatio: 1,
    borderRadius: radius.large,
    overflow: 'hidden',
    backgroundColor: color.containerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { gap: space.text },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space.tight, marginTop: space.text },
  times: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.margin },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  repeatText: { textAlign: 'center', color: REPEAT_ON, marginTop: -space.tight },
  play: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: color.onSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1, minWidth: 0 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.grid },
  community: { flexDirection: 'row', alignItems: 'center', gap: space.tight, marginTop: space.text },
  glow: { position: 'absolute', top: 0, left: 0, right: 0, height: 420 },
  actions: { flexDirection: 'row', justifyContent: 'space-evenly', marginTop: space.tight },
  action: { alignItems: 'center', gap: space.tight, minWidth: 64 },
  actionCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: color.outline,
  },
});
