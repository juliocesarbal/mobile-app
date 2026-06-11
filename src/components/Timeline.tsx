/** Linea de tiempo vertical del historial de estados de un envio. */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EstadoHistorial } from '../types/ms3';
import { colors, estadoColors, estadoLabel, spacing } from '../theme/theme';

function formatFecha(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString('es-BO', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function Timeline({ historial }: { historial: EstadoHistorial[] }) {
  if (!historial?.length) {
    return <Text style={styles.empty}>Sin historial de estados.</Text>;
  }
  // Mas reciente arriba.
  const items = [...historial].reverse();
  return (
    <View>
      {items.map((h, i) => {
        const c = estadoColors[h.estado] ?? estadoColors.REGISTRADO;
        const isLast = i === items.length - 1;
        return (
          <View key={`${h.estado}-${h.fecha}-${i}`} style={styles.row}>
            <View style={styles.railCol}>
              <View style={[styles.dot, { backgroundColor: c.fg }]} />
              {!isLast && <View style={styles.line} />}
            </View>
            <View style={styles.content}>
              <Text style={[styles.estado, { color: c.fg }]}>
                {estadoLabel[h.estado] ?? h.estado}
              </Text>
              <Text style={styles.fecha}>{formatFecha(h.fecha)}</Text>
              {h.ubicacion ? <Text style={styles.ubicacion}>{h.ubicacion}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  railCol: { width: 18, alignItems: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6, marginTop: 4 },
  line: { flex: 1, width: 2, backgroundColor: colors.line2, marginVertical: 2 },
  content: { flex: 1, paddingBottom: spacing.lg },
  estado: { fontSize: 14, fontWeight: '700' },
  fecha: { fontSize: 12, color: colors.muted, marginTop: 2 },
  ubicacion: { fontSize: 13, color: colors.ink2, marginTop: 2 },
  empty: { color: colors.muted, fontSize: 13 },
});
