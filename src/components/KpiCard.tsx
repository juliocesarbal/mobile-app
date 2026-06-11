/** Tarjeta KPI del dashboard (valor grande + etiqueta + color de acento). */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme/theme';

export function KpiCard({
  value,
  label,
  tone = 'neutral',
}: {
  value: number | string;
  label: string;
  tone?: 'neutral' | 'ok' | 'accent' | 'warn' | 'bad';
}) {
  const fg = toneColor[tone];
  return (
    <View style={styles.card}>
      <Text style={[styles.value, { color: fg }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const toneColor: Record<string, string> = {
  neutral: colors.ink,
  ok: colors.ok,
  accent: colors.accent,
  warn: colors.warn,
  bad: colors.bad,
};

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    flexBasis: '47%',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  value: { fontSize: 32, fontWeight: '800' },
  label: { marginTop: 4, color: colors.muted, fontSize: 13, fontWeight: '600' },
});
