/** Centro de notificaciones del asesor: leídas / no leídas (CU notificaciones). */
import React, { useCallback, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  getNotificaciones,
  marcarNotificacionLeida,
  marcarTodasLeidas,
} from '../services/ms3Client';
import { errorMessage } from '../services/http';
import { NotificacionOut } from '../types/ms3';
import { colors, spacing } from '../theme/theme';
import { AppButton, Card, EmptyState, Loading, PageHead, Pill, Screen, text } from '../components/ui';

const TIPO_TONO: Record<string, { bg: string; fg: string }> = {
  INCIDENCIA: { bg: 'rgba(161,59,47,0.14)', fg: colors.bad },
  RUTA_ASIGNADA: { bg: colors.accentSoft, fg: colors.accent },
  RESPUESTA_ADMIN: { bg: 'rgba(77,124,74,0.16)', fg: colors.ok },
  ENTREGA: { bg: 'rgba(77,124,74,0.16)', fg: colors.ok },
};

function fecha(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString();
}

export function NotificacionesScreen() {
  const [items, setItems] = useState<NotificacionOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async (isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    setError(null);
    try {
      setItems(await getNotificaciones());
    } catch (e) {
      setError(errorMessage(e, 'No se pudieron cargar las notificaciones'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Recarga cada vez que se entra a la pestaña.
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const leer = async (n: NotificacionOut) => {
    if (n.leida) return;
    setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, leida: true } : x)));
    try {
      await marcarNotificacionLeida(n.id);
    } catch {
      // si falla, recarga el estado real
      void cargar();
    }
  };

  const leerTodas = async () => {
    setItems((prev) => prev.map((x) => ({ ...x, leida: true })));
    try {
      await marcarTodasLeidas();
    } catch {
      void cargar();
    }
  };

  const noLeidas = items.filter((x) => !x.leida).length;

  if (loading) return <Loading text="Cargando notificaciones..." />;

  return (
    <Screen
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => cargar(true)} tintColor={colors.ink} />}
    >
      <PageHead title="Notificaciones" subtitle={noLeidas ? `${noLeidas} sin leer` : 'Todo al día'} />

      {noLeidas > 0 ? (
        <AppButton title="Marcar todas como leídas" variant="outline" onPress={leerTodas} style={styles.todas} />
      ) : null}

      {error ? (
        <Card style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
        </Card>
      ) : null}

      {items.length === 0 ? (
        <Card>
          <EmptyState text="No tienes notificaciones." />
        </Card>
      ) : (
        items.map((n) => {
          const tono = TIPO_TONO[n.tipo] ?? { bg: colors.surface2, fg: colors.ink2 };
          return (
            <Card
              key={n.id}
              style={[styles.item, !n.leida && styles.itemNoLeida]}
              onPress={() => leer(n)}
            >
              <View style={styles.head}>
                <View style={styles.headLeft}>
                  {!n.leida ? <View style={styles.dot} /> : null}
                  <Text style={[styles.titulo, !n.leida && styles.tituloNoLeida]}>{n.titulo}</Text>
                </View>
                <Pill label={n.tipo.replace('_', ' ')} bg={tono.bg} fg={tono.fg} />
              </View>
              {n.cuerpo ? <Text style={styles.cuerpo}>{n.cuerpo}</Text> : null}
              <Text style={styles.fecha}>{fecha(n.created_at)}</Text>
            </Card>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  todas: { marginBottom: spacing.md },
  item: { marginBottom: spacing.md },
  itemNoLeida: { borderColor: colors.accent, backgroundColor: colors.surface2 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  headLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent },
  titulo: { fontSize: 15, fontWeight: '600', color: colors.ink, flexShrink: 1 },
  tituloNoLeida: { fontWeight: '800' },
  cuerpo: { color: colors.ink2, marginTop: 6, fontSize: 14 },
  fecha: { color: colors.muted, marginTop: spacing.sm, fontSize: 12 },
  errorCard: { backgroundColor: 'rgba(161,59,47,0.08)', borderColor: 'rgba(161,59,47,0.3)', marginBottom: spacing.md },
  errorText: { color: colors.bad, fontSize: 13 },
});
