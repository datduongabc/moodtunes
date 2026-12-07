import { StyleSheet, View } from 'react-native';
import { moodInfo } from '@/domain/moods';
import type { Mood } from '@/domain/types';
import { color } from '../theme/tokens';
import { Txt } from './Txt';

const TICKS = 90; // 4 degrees each

/**
 * Ring of the week's moods (approved design, Home "Your week"): each mood takes a share of the
 * ring equal to its share of the week's tags. Drawn from small rotated blocks, so no drawing
 * library or new native module is needed. An empty week shows a grey ring.
 */
export function WeekRing({
  shares,
  size = 200,
  thickness = 28,
  title,
  subtitle,
}: {
  shares: readonly { mood: Mood; share: number }[];
  size?: number;
  thickness?: number;
  title: string;
  subtitle?: string;
}) {
  // colour of every tick; a thin gap marks the start of each mood
  const ticks: (string | null)[] = [];
  let acc = 0;
  for (const s of shares) {
    const from = Math.round(acc * TICKS);
    acc += s.share;
    const to = Math.round(acc * TICKS);
    for (let i = from; i < to; i++) ticks.push(i === from && shares.length > 1 ? null : moodInfo(s.mood).color);
  }
  while (ticks.length < TICKS) ticks.push(shares.length === 0 ? color.containerHigh : null);

  const inner = size - 2 * thickness;
  const width = (2 * Math.PI * (size / 2)) / TICKS + 1; // outer arc of one tick, slightly overlapping
  const label =
    shares.length === 0
      ? 'No moods tagged this week'
      : shares.map((s) => `${moodInfo(s.mood).label} ${Math.round(s.share * 100)} percent`).join(', ');

  return (
    <View style={{ width: size, height: size }} accessible accessibilityLabel={`Your week: ${label}`}>
      {ticks.map((c, i) =>
        c ? (
          <View
            key={i}
            style={[
              styles.tick,
              {
                left: size / 2 - width / 2,
                width,
                height: thickness,
                backgroundColor: c,
                transformOrigin: `${width / 2}px ${size / 2}px`,
                transform: [{ rotate: `${(i * 360) / TICKS}deg` }],
              },
            ]}
          />
        ) : null,
      )}
      <View style={[styles.center, { top: thickness, left: thickness, width: inner, height: inner }]}>
        <Txt variant="headlineMedium" style={styles.title}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt variant="bodyMedium" muted>
            {subtitle}
          </Txt>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tick: { position: 'absolute', top: 0 },
  center: { position: 'absolute', alignItems: 'center', justifyContent: 'center', borderRadius: 999 },
  title: { fontWeight: '700' },
});
