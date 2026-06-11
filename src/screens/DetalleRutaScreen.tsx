/** Detalle de una ruta: mapa del recorrido completo + lista de envios (CU-08). */
import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getRuta, getEncomienda, getSucursales } from '../services/ms3Client';
import { errorMessage } from '../services/http';
import { EncomiendaOut, RutaOut, SucursalOut } from '../types/ms3';
import { RootStackParamList } from '../navigation/types';
import { colors, spacing } from '../theme/theme';
import { Card, EmptyState, InfoRow, Loading, PageHead, Pill, Screen, text } from '../components/ui';
import { EstadoBadge } from '../components/EstadoBadge';
import { RutaMap, Tramo } from '../components/RutaMap';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'DetalleRuta'>;

const RUTA_TONO: Record<string, { bg: string; fg: string }> = {
  PENDIENTE: { bg: colors.accentSoft, fg: colors.accent },
  EN_CURSO: { bg: 'rgba(77,124,74,0.16)', fg: colors.ok },
  COMPLETADA: { bg: colors.surface2, fg: colors.ink2 },
};

export function DetalleRutaScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Route>();
  const rutaId = params.rutaId;

  const [ruta, setRuta] = useState<RutaOut | null>(null);
  const [tramos, setTramos] = useState<Tramo[]>([]);
  const [paradas, setParadas] = useState<SucursalOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(
    async (isRefresh = false) => {
      isRefresh ? setRefreshing(true) : setLoading(true);
      setError(null);
      try {
        const [r, sucursales] = await Promise.all([getRuta(rutaId), getSucursales()]);
        setRuta(r);

        // Trae el detalle de cada envio para conocer sus sucursales (origen/destino).
        const detalles = await Promise.allSettled(
          r.encomiendas.map((e) => getEncomienda(e.tracking_code)),
        );
        const porId = new Map(sucursales.map((s) => [s.id, s]));
        const tramosCalc: Tramo[] = [];
        const paradasMap = new Map<number, SucursalOut>();
        detalles.forEach((d) => {
          if (d.status !== 'fulfilled') return;
          const enc: EncomiendaOut = d.value;
          const o = enc.sucursal_origen_id != null ? porId.get(enc.sucursal_origen_id) : undefined;
          const dest = enc.sucursal_destino_id != null ? porId.get(enc.sucursal_destino_id) : undefined;
          if (o) paradasMap.set(o.id, o);
          if (dest) paradasMap.set(dest.id, dest);
          if (o && dest) tramosCalc.push({ origen: o, destino: dest });
        });
        setTramos(tramosCalc);
        setParadas([...paradasMap.values()]);
      } catch (err) {
        setError(errorMessage(err, 'No se pudo cargar la ruta'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [rutaId],
  );

  useEffect(() => {
    void cargar();
  }, [cargar]);

  if (loading) return <Loading text="Cargando ruta..." />;

  if (error || !ruta) {
    return (
      <Screen>
        <Card style={styles.errorCard}>
          <Text style={styles.errorText}>{error ?? 'Ruta no encontrada'}</Text>
        </Card>
      </Screen>
    );
  }

  const tono = RUTA_TONO[ruta.estado] ?? RUTA_TONO.PENDIENTE;

  return (
    <Screen
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => cargar(true)} tintColor={colors.ink} />}
    >
      <PageHead title={`Ruta #${ruta.id}`} subtitle={ruta.zona_ref ?? undefined} />

      <Card>
        <View style={styles.badges}>
          <Pill label={ruta.estado} bg={tono.bg} fg={tono.fg} />
          <Pill label={`${ruta.encomiendas.length} parada(s)`} />
        </View>
        <View style={styles.rows}>
          <InfoRow label="Zona" value={ruta.zona_ref} />
          <InfoRow label="Fecha" value={ruta.fecha} />
          <InfoRow label="Envios" value={ruta.encomiendas.length} />
        </View>
      </Card>

      {paradas.length > 0 && (
        <>
          <Text style={[text.h3, styles.section]}>Recorrido</Text>
          <Card style={styles.mapCard}>
            <RutaMap sucursales={paradas} tramos={tramos} />
          </Card>
        </>
      )}

      <Text style={[text.h3, styles.section]}>Envios de la ruta</Text>
      {ruta.encomiendas.length === 0 ? (
        <Card>
          <EmptyState text="Esta ruta no tiene envios asignados." />
        </Card>
      ) : (
        ruta.encomiendas.map((e) => (
          <Card
            key={e.tracking_code}
            style={styles.item}
            onPress={() => navigation.navigate('DetalleEnvio', { tracking: e.tracking_code })}
          >
            <View style={styles.itemHead}>
              <Text style={styles.tracking}>{e.tracking_code}</Text>
              <EstadoBadge estado={e.estado} />
            </View>
            <Text style={styles.destino}>{e.destino ?? 'Destino —'}</Text>
          </Card>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  badges: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md, flexWrap: 'wrap' },
  rows: {},
  section: { marginTop: spacing.xl, marginBottom: spacing.md },
  mapCard: { padding: 0, overflow: 'hidden' },
  item: { marginBottom: spacing.md },
  itemHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tracking: { fontSize: 15, fontWeight: '800', color: colors.ink },
  destino: { color: colors.ink2, marginTop: 6, fontSize: 14 },
  errorCard: { backgroundColor: 'rgba(161,59,47,0.08)', borderColor: 'rgba(161,59,47,0.3)' },
  errorText: { color: colors.bad, fontSize: 13 },
});
