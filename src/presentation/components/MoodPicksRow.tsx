import { ScrollView, StyleSheet, View } from 'react-native';
import type { Mood } from '@/domain/types';
import { space } from '../theme/tokens';
import { useMoodPicks } from '../viewmodels/useMoodPicks';
import { InfoNote } from './InfoNote';
import { MoodIcon } from './MoodChip';
import { SongCard, SongCardSkeleton } from './SongCard';
import { StatePanel } from './StatePanel';
import { Txt } from './Txt';

/** "<Mood> picks" row on Home (approved design): recommended songs as square cards. */
export function MoodPicksRow({ mood }: { mood: Mood }) {
  const vm = useMoodPicks(mood);
  if (vm.state === 'empty') return null;
  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <MoodIcon mood={mood} size={26} />
        <Txt variant="titleLarge" style={styles.bold} accessibilityRole="header">
          {`${vm.label} picks`}
        </Txt>
      </View>
      {vm.isSample ? <InfoNote text={`Few songs are tagged ${vm.label} yet, so these are popular picks`} /> : null}
      {vm.state === 'success' ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cards}>
          {vm.songs.map((song, i) => (
            <SongCard key={song.id} song={song} active={song.id === vm.currentId} onPress={() => void vm.play(i)} />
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
          title={vm.state === 'offline' ? `No saved ${vm.label} picks` : "Couldn't load songs"}
          body={
            vm.state === 'offline' ? 'Connect to the internet to get picks.' : 'Check your connection and try again.'
          }
          action="Try again"
          onAction={vm.retry}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.grid },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.tight },
  bold: { fontWeight: '700' },
  cards: { flexDirection: 'row', gap: space.group },
});
