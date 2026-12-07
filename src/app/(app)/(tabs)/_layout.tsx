import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StyleSheet, View, type ColorValue } from 'react-native';
import { MiniPlayer } from '@/presentation/components/MiniPlayer';
import { color, font } from '@/presentation/theme/tokens';
import { useMoodAccent } from '@/presentation/viewmodels/useMoodAccent';

function TabIcon({
  name,
  focusedName,
  color: c,
  focused,
}: {
  name: string;
  focusedName: string;
  color: ColorValue;
  focused: boolean;
}) {
  return <MaterialCommunityIcons name={(focused ? focusedName : name) as never} size={24} color={c as string} />;
}

const icon = (name: string, focusedName: string) => {
  const Icon = (p: { color: ColorValue; focused: boolean }) => <TabIcon name={name} focusedName={focusedName} {...p} />;
  Icon.displayName = `TabIcon(${name})`;
  return Icon;
};

/** Focus sits in the middle of the bar as a raised violet button, as in the approved design. */
function FocusIcon({ focused }: { focused: boolean }) {
  const { accent, onAccent } = useMoodAccent();
  return (
    <View style={[styles.focus, { backgroundColor: accent }, focused && styles.focusActive]}>
      <MaterialCommunityIcons name="timer-outline" size={28} color={onAccent} />
    </View>
  );
}

/** Bottom tabs of the approved design (CHANGELOG-spec entry 10): Home, Search, Focus, Chart, Profile. */
export default function TabsLayout() {
  const { accent } = useMoodAccent();
  return (
    <View style={{ flex: 1, backgroundColor: color.background }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: accent,
          tabBarInactiveTintColor: color.onSurfaceVariant,
          tabBarStyle: { backgroundColor: color.background, borderTopColor: color.outlineVariant, height: 80 },
          tabBarLabelStyle: { fontFamily: font.medium, fontSize: 12 },
          sceneStyle: { backgroundColor: color.background },
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home-outline', 'home') }} />
        <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: icon('magnify', 'magnify') }} />
        <Tabs.Screen
          name="pomodoro"
          options={{ title: 'Focus', tabBarIcon: FocusIcon, tabBarAccessibilityLabel: 'Focus' }}
        />
        <Tabs.Screen name="charts" options={{ title: 'Chart', tabBarIcon: icon('chart-bar', 'chart-bar') }} />
        <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('account-outline', 'account') }} />
      </Tabs>
      <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 80 }}>
        <MiniPlayer />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  focus: {
    width: 52,
    height: 52,
    marginTop: -20,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.primaryContainer,
    borderWidth: 4,
    borderColor: color.background,
  },
  focusActive: { borderColor: color.onSurface },
});
