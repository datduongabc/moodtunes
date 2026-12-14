import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Appbar, Button, Dialog, List, Portal, SegmentedButtons, TextInput } from 'react-native-paper';
import {
  useDeleteAccountMutation,
  useProfileQuery,
  useTagCountQuery,
  useUpdateProfileMutation,
} from '@/data/remote/api';
import { DiaryPanel } from '@/presentation/components/DiaryPanel';
import { ProfileOverview } from '@/presentation/components/ProfileOverview';
import { countPending } from '@/data/local/outboxDao';
import { unsyncedWarning } from '@/domain/signOut';
import { MOOD_CODES } from '@/domain/types';
import { Screen } from '@/presentation/components/Screen';
import { Txt } from '@/presentation/components/Txt';
import { color, MINI_PLAYER_SPACE, radius, space, tint } from '@/presentation/theme/tokens';
import { useDiary } from '@/presentation/viewmodels/useDiary';
import { usePomodoroStats } from '@/presentation/viewmodels/usePomodoroStats';
import { store, useAppDispatch, useAppSelector } from '@/store';
import { signOut } from '@/store/services';
import { uiActions } from '@/store/uiSlice';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('') || '?';

type Section = 'overview' | 'diary' | 'account';
const isSection = (v: unknown): v is Section => v === 'overview' || v === 'diary' || v === 'account';

/**
 * SCR-16 Profile: the listener's own information on one tab (CHANGELOG-spec entry 10): an
 * overview (week in moods, mood statistics FR-14, today's focus, sharing FR-26, recent songs), the
 * music diary (FR-07) and the account (FR-01).
 */
export default function Profile() {
  const params = useLocalSearchParams<{ section?: string; mood?: string }>();
  const [section, setSection] = useState<Section>(isSection(params.section) ? params.section : 'overview');
  // "Your week" on Home opens Profile at the diary: follow a new route parameter (state adjusted in render)
  const diary = useDiary();
  const paramKey = `${params.section ?? ''}:${params.mood ?? ''}`;
  const [lastParam, setLastParam] = useState(paramKey);
  if (paramKey !== lastParam) {
    setLastParam(paramKey);
    if (isSection(params.section)) setSection(params.section);
    const mood = MOOD_CODES.find((m) => m === params.mood);
    diary.setFilter(mood ?? null); // "Tap a mood" on Home opens the diary for that mood
  }
  const dispatch = useAppDispatch();
  const uid = useAppSelector((s) => s.session.userId)!;
  const email = useAppSelector((s) => s.session.email);
  const { data: profile } = useProfileQuery(uid);
  const stats = usePomodoroStats();
  const { data: tagCount } = useTagCountQuery(); // all time; the diary holds 90 days
  const [update] = useUpdateProfileMutation();
  const [deleteAccount, del] = useDeleteAccountMutation();
  const [editing, setEditing] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [signOutWarning, setSignOutWarning] = useState<string | null>(null);
  const name = profile?.displayName ?? '';
  const nameValid = editing !== null && editing.trim().length >= 1 && editing.trim().length <= 30;

  const saveName = () => {
    if (!nameValid || editing === null) return;
    void update({ uid, displayName: editing.trim() }); // AC-01.3.1: saved at once
    setEditing(null);
  };

  // AC-01.2.2: signing out deletes unsynced changes, so ask first when there are any
  const requestSignOut = async () => {
    const warning = unsyncedWarning(await countPending(), store.getState().pomodoro.pending.length);
    if (warning) setSignOutWarning(warning);
    else await signOut();
  };

  const doDelete = async () => {
    const res = await deleteAccount();
    if ('error' in res) {
      dispatch(uiActions.snack("Couldn't delete the account. Try again"));
      return;
    }
    setConfirm(null);
    await signOut(); // AC-01.3.2
  };

  return (
    <Screen offlineText={section === 'diary' ? diary.offlineText : null}>
      <Appbar.Header style={styles.bar}>
        <Appbar.Content title="Profile" titleStyle={styles.title} />
      </Appbar.Header>
      <View style={styles.head}>
        <View style={styles.who}>
          <View style={styles.avatar}>
            <Txt variant="titleLarge">{initials(name)}</Txt>
          </View>
          <View style={styles.flex}>
            <Txt variant="titleMedium" numberOfLines={1}>
              {name}
            </Txt>
            <Txt muted numberOfLines={1}>
              {email}
            </Txt>
          </View>
        </View>
        <View style={styles.stats}>
          {(
            [
              ['timer-outline', `${stats.totalFocusMinutes}m`, 'Focus minutes'],
              ['tag-outline', String(tagCount ?? 0), 'Mood tags'],
            ] as const
          ).map(([icon, value, label]) => (
            <View key={label} style={styles.stat}>
              <MaterialCommunityIcons name={icon} size={20} color={color.primary} />
              <Txt variant="titleLarge">{value}</Txt>
              <Txt variant="labelMedium" muted>
                {label}
              </Txt>
            </View>
          ))}
        </View>
        <SegmentedButtons
          value={section}
          onValueChange={(v) => setSection(v as Section)}
          buttons={[
            { value: 'overview', label: 'Overview', icon: 'chart-donut' },
            { value: 'diary', label: 'Diary', icon: 'book-outline' },
            { value: 'account', label: 'Account', icon: 'account-outline' },
          ]}
        />
      </View>

      {section === 'diary' ? <DiaryPanel vm={diary} /> : null}
      {section === 'overview' ? <ProfileOverview /> : null}
      {section === 'account' ? (
        <ScrollView contentContainerStyle={{ paddingBottom: MINI_PLAYER_SPACE }}>
          <List.Section>
            <List.Item
              title="Display name"
              description={name}
              left={(p) => <List.Icon {...p} icon="account-outline" />}
              right={(p) => <List.Icon {...p} icon="chevron-right" />}
              onPress={() => setEditing(name)}
            />
            <List.Item
              title="About MoodTunes"
              description="Version 1.0. Music from Jamendo under Creative Commons licences"
              left={(p) => <List.Icon {...p} icon="information-outline" />}
            />
            <List.Item
              title="Sign out"
              description={email ?? undefined}
              left={(p) => <List.Icon {...p} icon="logout" />}
              onPress={() => void requestSignOut()}
              testID="sign-out"
            />
            <List.Item
              title="Delete account"
              description="Permanently delete your data"
              titleStyle={{ color: color.error }}
              left={(p) => <List.Icon {...p} icon="delete-outline" color={color.error} />}
              onPress={() => setConfirm('')}
            />
          </List.Section>
        </ScrollView>
      ) : null}

      <Portal>
        <Dialog visible={editing !== null} onDismiss={() => setEditing(null)}>
          <Dialog.Title>Display name</Dialog.Title>
          <Dialog.Content>
            <TextInput
              mode="outlined"
              value={editing ?? ''}
              onChangeText={setEditing}
              maxLength={30}
              autoFocus
              onSubmitEditing={saveName}
              error={editing !== null && !nameValid}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setEditing(null)}>Cancel</Button>
            <Button onPress={saveName} disabled={!nameValid}>
              Save
            </Button>
          </Dialog.Actions>
        </Dialog>
        <Dialog visible={signOutWarning !== null} onDismiss={() => setSignOutWarning(null)}>
          <Dialog.Icon icon="cloud-off-outline" />
          <Dialog.Title style={styles.center}>Sign out?</Dialog.Title>
          <Dialog.Content>
            <Txt testID="sign-out-warning">{signOutWarning}</Txt>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setSignOutWarning(null)}>Cancel</Button>
            <Button
              textColor={color.error}
              onPress={() => {
                setSignOutWarning(null);
                void signOut();
              }}
              testID="sign-out-confirm"
            >
              Sign out
            </Button>
          </Dialog.Actions>
        </Dialog>
        <Dialog visible={confirm !== null} onDismiss={() => setConfirm(null)}>
          <Dialog.Icon icon="delete-outline" color={color.error} />
          <Dialog.Title style={styles.center}>Delete account?</Dialog.Title>
          <Dialog.Content style={{ gap: space.grid }}>
            <Txt>{"Your diary, tags, votes and scores will be deleted. You can't undo this."}</Txt>
            <TextInput
              mode="outlined"
              label="Type DELETE to confirm"
              value={confirm ?? ''}
              onChangeText={setConfirm}
              autoCapitalize="characters"
              testID="delete-confirm"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setConfirm(null)}>Cancel</Button>
            <Button
              textColor={color.error}
              disabled={confirm !== 'DELETE' || del.isLoading}
              loading={del.isLoading}
              onPress={() => void doDelete()}
            >
              Delete
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  bar: { backgroundColor: color.background },
  title: { fontSize: 28, fontWeight: '700' },
  head: { gap: space.group, paddingHorizontal: space.margin, paddingBottom: space.grid },
  who: { flexDirection: 'row', alignItems: 'center', gap: space.group },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tint(color.primaryContainer, 0.6),
  },
  stats: { flexDirection: 'row', gap: space.grid },
  stat: {
    flex: 1,
    gap: space.text,
    padding: space.group,
    borderRadius: radius.large,
    backgroundColor: color.container,
  },
});
