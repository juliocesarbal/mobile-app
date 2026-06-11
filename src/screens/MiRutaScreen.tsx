/** Mis rutas: lista de rutas asignadas al asesor (CU-08). Tap -> detalle + mapa. */
import React from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useRutas } from '../hooks/useRutas';
import { RootStackParamList } from '../navigation/types';
import { colors, spacing } from '../theme/theme';
import { Card, EmptyState, Loading, PageHead, Pill, Screen, text } from '../components/ui';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const RUTA_TONO: Record<string, { bg: string; fg: string }> = {
  PENDIENTE: { bg: colors.accentSoft, fg: colors.accent },
  EN_CURSO: { bg: 'rgba(77,124,74,0.16)', fg: colors.ok },
  COMPLETADA: { bg: colors.surface2, fg: colors.ink2 },
};

export function MiRutaScreen() {
  const navigation = useNavigation<Nav>();
  const { rutas, loading, refreshing, error, refresh } = useRutas();

  if (loading) return <Loading text="Cargando tus rutas..." />;

  return (
    <Screen
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.ink} />}
    >
      <PageHead
        title="Mis rutas"
        subtitle={rutas.length ? `${rutas.length} ruta(s) asignada(s)` : undefined}
      />

      {error ? (
        <Card style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
        </Card>
      ) : null}

      {rutas.length === 0 ? (
        <Card>
          <EmptyState text="No tienes rutas asignadas. Cuando el admin te asigne una, aparecera aqui." />
        </Card>
      ) : (
        rutas.map((r) => {
          const tono = RUTA_TONO[r.estado] ?? RUTA_TONO.PENDIENTE;
          return (
            <Card
              key={r.id}
              style={styles.item}
              onPress={() => navigation.navigate('DetalleRuta', { rutaId: r.id })}
            >
              <View style={styles.itemHead}>
                <Text style={styles.titulo}>Ruta #{r.id}</Text>
                <Pill label={r.estado} bg={tono.bg} fg={tono.fg} />
              </View>
              <Text style={styles.zona}>{r.zona_ref ?? 'Sin zona'}</Text>
              <View style={styles.metaRow}>
                <Text style={styles.meta}>{r.encomiendas.length} parada(s)</Text>
                {r.fecha ? <Text style={styles.meta}>{r.fecha}</Text> : null}
              </View>
            </Card>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: { marginBottom: spacing.md },
  itemHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titulo: { fontSize: 16, fontWeight: '800', color: colors.ink },
  zona: { color: colors.ink2, marginTop: 6, fontSize: 14 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md, flexWrap: 'wrap' },
  meta: { fontSize: 14, fontWeight: '700', color: colors.ink },
  errorCard: { backgroundColor: 'rgba(161,59,47,0.08)', borderColor: 'rgba(161,59,47,0.3)', marginBottom: spacing.md },
  errorText: { color: colors.bad, fontSize: 13 },
});
