import { FlashList } from '@shopify/flash-list';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { Appbar, Searchbar } from 'react-native-paper';
import { MOODS, moodInfo } from '@/domain/moods';
import { MoodCard, MoodChip } from '@/presentation/components/MoodChip';
import { Screen } from '@/presentation/components/Screen';
import { SkeletonRow, SongRow } from '@/presentation/components/SongRow';
import { StatePanel } from '@/presentation/components/StatePanel';
import { Txt } from '@/presentation/components/Txt';
import { color, MINI_PLAYER_SPACE, space } from '@/presentation/theme/tokens';
import { useLibrary } from '@/presentation/viewmodels/useLibrary';

/** SCR-06 Search tab (FR-02), with the mood filter of FR-18 and the "Browse by mood" grid of the design. */
export default function Search() {
  const vm = useLibrary();
  const browsing = !vm.query && !vm.mood;
  const browse = (
    <View style={styles.browse}>
      <Txt variant="titleMedium" accessibilityRole="header">
        Browse by mood
      </Txt>
      {Array.from({ length: Math.ceil(MOODS.length / 2) }, (_, r) => (
        <View key={r} style={styles.browseRow}>
          {MOODS.slice(r * 2, r * 2 + 2).map((m) => (
            <MoodCard key={m.code} mood={m.code} role="button" onPress={() => vm.toggleMood(m.code)} />
          ))}
        </View>
      ))}
    </View>
  );
  return (
    <Screen>
      <Appbar.Header style={styles.bar}>
        <Appbar.Content title="Search" titleStyle={styles.title} />
      </Appbar.Header>
      <View style={styles.search}>
        <Searchbar
          placeholder="Songs or artists"
          value={vm.text}
          onChangeText={vm.setText}
          autoFocus={false}
          testID="search"
          accessibilityLabel="Search songs or artists"
        />
      </View>
      {browsing ? null : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersWrap}
          contentContainerStyle={styles.filters}
          accessibilityLabel="Filter by mood"
        >
          {MOODS.map((m) => (
            <MoodChip key={m.code} mood={m.code} selected={vm.mood === m.code} onPress={() => vm.toggleMood(m.code)} />
          ))}
        </ScrollView>
      )}
      {vm.state === 'success' ? (
        <FlashList
          data={vm.items}
          keyExtractor={(s) => String(s.id)}
          onEndReached={vm.loadMore}
          onEndReachedThreshold={0.5}
          ListHeaderComponent={
            <>
              {browsing ? browse : null}
              <Txt variant="labelMedium" muted style={styles.caption}>
                {vm.query || vm.mood
                  ? `${vm.total} songs${vm.mood ? ` tagged ${moodInfo(vm.mood).label}` : ''}`
                  : 'All songs, A to Z'}
              </Txt>
            </>
          }
          ListFooterComponent={vm.loadingMore ? <ActivityIndicator style={styles.more} /> : null}
          contentContainerStyle={{ paddingBottom: MINI_PLAYER_SPACE }}
          renderItem={({ item, index }) => (
            <SongRow song={item} active={item.id === vm.currentId} onPress={() => void vm.play(index)} />
          )}
        />
      ) : null}
      {vm.state === 'loading' ? Array.from({ length: 8 }, (_, k) => <SkeletonRow key={k} />) : null}
      {vm.state === 'empty' ? (
        <StatePanel
          icon="magnify-close"
          title={
            vm.query
              ? `No results for "${vm.query}"${vm.mood ? ` tagged ${moodInfo(vm.mood).label}` : ''}`
              : `No songs tagged ${vm.mood ? moodInfo(vm.mood).label : ''} yet`
          }
          body={
            vm.mood
              ? 'Few songs have community tags for this mood. Try another mood or clear the filter.'
              : 'Check the spelling or try a different title or artist.'
          }
          action={vm.mood ? 'Clear filters' : 'Clear search'}
          onAction={vm.clear}
          testID="search-empty"
        />
      ) : null}
      {vm.state === 'error' || vm.state === 'offline' ? (
        <StatePanel
          icon="alert-circle-outline"
          title="Couldn't load songs"
          body="Check your connection and try again."
          action="Try again"
          onAction={vm.retry}
          testID="search-error"
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: color.background },
  title: { fontSize: 28, fontWeight: '700' },
  browse: { gap: space.grid, paddingHorizontal: space.margin, paddingBottom: space.grid },
  browseRow: { flexDirection: 'row', gap: space.grid },
  search: { paddingHorizontal: space.margin, paddingBottom: space.grid },
  filtersWrap: { flexGrow: 0 },
  filters: { gap: space.tight, paddingHorizontal: space.margin, paddingBottom: space.tight },
  caption: { paddingHorizontal: space.margin, paddingVertical: space.tight },
  more: { padding: space.group },
});
