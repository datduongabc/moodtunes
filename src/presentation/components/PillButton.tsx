import { StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';
import type { ComponentProps } from 'react';
import { color } from '../theme/tokens';

type Props = Omit<ComponentProps<typeof Button>, 'mode' | 'buttonColor' | 'textColor'> & {
  /** `primary`: white pill with black text; `dark`: black pill on a light card; `secondary`: outlined pill. */
  kind?: 'primary' | 'dark' | 'secondary';
};

/** Full-width pill button of the approved design: one white primary action per screen. */
export function PillButton({ kind = 'primary', style, contentStyle, labelStyle, ...rest }: Props) {
  const filled = kind !== 'secondary';
  return (
    <Button
      mode={filled ? 'contained' : 'outlined'}
      buttonColor={kind === 'primary' ? '#FFFFFF' : kind === 'dark' ? '#000000' : undefined}
      textColor={kind === 'primary' ? '#000000' : color.onSurface}
      style={[styles.pill, !filled && styles.outline, style]}
      contentStyle={[styles.content, contentStyle]}
      labelStyle={[styles.label, labelStyle]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  pill: { borderRadius: 999 },
  outline: { borderColor: color.outline },
  content: { height: 52 },
  label: { fontSize: 16, fontWeight: '700' },
});
