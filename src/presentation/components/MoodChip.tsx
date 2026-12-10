import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { moodInfo } from '@/domain/moods';
import type { Mood } from '@/domain/types';
import { color, radius, space, tint, TOUCH } from '../theme/tokens';
import { Txt } from './Txt';

/** A mood is always shown with its icon and label, never by colour alone (NFR-ACC-01). */
export function MoodIcon({ mood, size = 20, color: tone }: { mood: Mood; size?: number; color?: string }) {
  const m = moodInfo(mood);
  return <MaterialCommunityIcons name={m.icon as never} size={size} color={tone ?? m.color} />;
}

export function MoodChip({
  mood,
  selected,
  onPress,
  pending,
  compact,
}: {
  mood: Mood;
  selected?: boolean;
  onPress?: () => void;
  pending?: boolean;
  compact?: boolean;
}) {
  const m = moodInfo(mood);
  const body = (
    <View
      style={[
        styles.chip,
        compact && styles.compact,
        selected ? { backgroundColor: tint(m.color), borderColor: m.color } : null,
      ]}
    >
      <MoodIcon mood={mood} size={compact ? 16 : 20} />
      <Txt variant={compact ? 'labelMedium' : 'labelLarge'}>{m.label}</Txt>
      {pending ? <MaterialCommunityIcons name="clock-outline" size={14} color={color.onSurfaceVariant} /> : null}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: !!selected }}
      accessibilityLabel={`${m.label}${pending ? ', waiting to sync' : ''}`}
      hitSlop={4}
      style={styles.touch}
    >
      {body}
    </Pressable>
  );
}

/** Gradient of a mood, from its accent tone to its base tone (A01 table 7.2). */
export const moodGradient = (mood: Mood, angle = 135) => {
  const m = moodInfo(mood);
  return `linear-gradient(${angle}deg, ${m.color}, ${m.base})`;
};

/**
 * Large gradient card of the approved design (check-in, Search "Browse by mood"). The label is dark
 * on the light start of the gradient, and the icon is repeated large and faded in the corner.
 */
export function MoodCard({
  mood,
  selected,
  onPress,
  disabled,
  role = 'radio',
  compact,
  pending,
}: {
  mood: Mood;
  selected?: boolean;
  onPress: () => void;
  disabled?: boolean;
  role?: 'radio' | 'button' | 'checkbox';
  compact?: boolean;
  pending?: boolean;
}) {
  const m = moodInfo(mood);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={role}
      accessibilityState={
        role === 'radio'
          ? { selected: !!selected, disabled }
          : role === 'checkbox'
            ? { checked: !!selected, disabled }
            : { disabled }
      }
      accessibilityLabel={`${m.label}${pending ? ', waiting to sync' : ''}`}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        { backgroundImage: moodGradient(mood) },
        selected && styles.cardSelected,
        pressed && { opacity: 0.85 },
      ]}
    >
      <Txt variant="titleMedium" style={styles.cardLabel} numberOfLines={1}>
        {m.label}
      </Txt>
      <MaterialCommunityIcons
        name={m.icon as never}
        size={compact ? 44 : 64}
        color="rgba(0,0,0,0.3)"
        style={styles.cardIcon}
      />
      {pending ? (
        <MaterialCommunityIcons name="clock-outline" size={16} color="#000000" style={styles.cardPending} />
      ) : null}
      {selected ? (
        <View style={styles.cardCheck}>
          <MaterialCommunityIcons name="check" size={16} color={color.onSurface} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  touch: { minHeight: TOUCH, justifyContent: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.tight,
    paddingHorizontal: space.grid,
    height: 40,
    borderRadius: radius.small,
    borderWidth: 1,
    borderColor: color.outline,
  },
  compact: { height: 28, paddingHorizontal: space.tight, gap: space.text },
  flex: { flex: 1 },
  card: {
    flex: 1,
    height: 96,
    borderRadius: radius.large,
    padding: space.grid,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  cardCompact: { height: 68 },
  cardPending: { position: 'absolute', left: space.grid, bottom: space.tight },
  cardSelected: { borderColor: color.onSurface },
  cardLabel: { color: '#000000' },
  cardIcon: { position: 'absolute', right: -space.text, bottom: -space.tight },
  cardCheck: {
    position: 'absolute',
    top: space.tight,
    right: space.tight,
    width: 24,
    height: 24,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.inverse,
  },
});
