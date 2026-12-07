import { StyleSheet, View } from 'react-native';
import { moodInfo } from '@/domain/moods';
import type { Mood } from '@/domain/types';
import { color } from '../theme/tokens';
import { Txt } from './Txt';

const TICKS = 120; // 3 degrees each

/** Colour between two #RRGGBB tones, t from 0 to 1. */
const mix = (a: string, b: string, t: number) => {
  const ch = (h: string, k: number) => parseInt(h.slice(1 + 2 * k, 3 + 2 * k), 16);
  const c = [0, 1, 2].map((k) => Math.round(ch(a, k) + (ch(b, k) - ch(a, k)) * t));
  return `rgb(${c.join(',')})`;
};

/**
 * Ring of the week's moods (approved design, Home "Your week"): each mood takes a share of the
 * ring equal to its share of the week's tags. Drawn from small rotated blocks, so no drawing
 * library or new native module is needed. An empty week shows a grey ring.
 */
export function WeekRing({
  shares,
  size = 220,
  thickness = 34,
  title,
  subtitle,
}: {
  shares: readonly { mood: Mood; share: number }[];
  size?: number;
  thickness?: number;
  title: string;
  subtitle?: string;
}) {
  // colour of every tick: each mood is a gradient arc from its accent to its base tone, and a
  // gap of two ticks separates the moods
  const ticks: (string | null)[] = [];
  let acc = 0;
  for (const s of shares) {
    const from = Math.round(acc * TICKS);
    acc += s.share;
    const to = Math.round(acc * TICKS);
    const m = moodInfo(s.mood);
    const gap = shares.length > 1 ? 2 : 0;
    for (let i = from; i < to; i++) {
      const t = to - from > 1 ? (i - from) / (to - from - 1) : 0;
      ticks.push(i - from < gap ? null : mix(m.color, m.base, t));
    }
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
