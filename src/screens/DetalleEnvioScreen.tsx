/** Detalle de envio: datos + costo/distancia/riesgo + timeline + mini-mapa (CU-07). */
import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getEncomienda, getSucursales, getTracking } from '../services/ms3Client';
import { errorMessage } from '../services/http';
import { EncomiendaOut, SucursalOut, TrackingOut } from '../types/ms3';
import { RootStackParamList } from '../navigation/types';
import { colors, spacing } from '../theme/theme';
import {
  AppButton,
  Card,
  InfoRow,
  Loading,
  PageHead,
  Screen,
  text,
} from '../components/ui';
import { EstadoBadge } from '../components/EstadoBadge';
import { RiesgoBadge } from '../components/RiesgoBadge';
import { Timeline } from '../components/Timeline';
import { EnvioMap } from '../components/EnvioMap';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type DetalleRoute = RouteProp<RootStackParamList, 'DetalleEnvio'>;

export function DetalleEnvioScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<DetalleRoute>();
  const tracking = params.tracking;

  const [enc, setEnc] = useState<EncomiendaOut | null>(null);
  const [hist, setHist] = useState<TrackingOut | null>(null);
  const [sucursales, setSucursales] = useState<SucursalOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(
    async (isRefresh = false) => {
      isRefresh ? setRefreshing(true) : setLoading(true);
      setError(null);
      try {
        const [e, h] = await Promise.all([getEncomienda(tracking), getTracking(tracking)]);
        setEnc(e);
        setHist(h);
        // Sucursales para el mapa (best-effort, no bloquea).
        getSucursales()
          .then(setSucursales)
          .catch(() => undefined);
      } catch (err) {
        setError(errorMessage(err, 'No se pudo cargar el envio'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [tracking],
  );

  useEffect(() => {
    void cargar();
  }, [cargar]);

  if (loading) return <Loading text="Cargando envio..." />;

  if (error || !enc) {
    return (
      <Screen>
        <Card style={styles.errorCard}>
          <Text style={styles.errorText}>{error ?? 'Envio no encontrado'}</Text>
        </Card>
      </Screen>
    );
  }

  const origen = sucursales.find((s) => s.id === enc.sucursal_origen_id);
  const destino = sucursales.find((s) => s.id === enc.sucursal_destino_id);

  return (
    <Screen
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => cargar(true)} tintColor={colors.ink} />}
    >
      <PageHead title={enc.tracking_code} subtitle={enc.cliente_nombre ?? undefined} />

      <Card>
        <View style={styles.badges}>
          <EstadoBadge estado={enc.estado} />
          <RiesgoBadge riesgo={enc.riesgo_retraso} />
        </View>
        <View style={styles.rows}>
          <InfoRow label="Cliente" value={enc.cliente_nombre} />
          <InfoRow label="Origen" value={enc.origen} />
          <InfoRow label="Destino" value={enc.destino} />
          <InfoRow label="Costo" value={enc.costo != null ? `Bs ${enc.costo.toFixed(2)}` : null} />
          <InfoRow label="Distancia" value={enc.distancia != null ? `${enc.distancia.toFixed(1)} km` : null} />
          <InfoRow label="Peso" value={enc.peso != null ? `${enc.peso} kg` : null} />
        </View>
      </Card>

      {(origen || destino) && (
        <>
          <Text style={[text.h3, styles.section]}>Ubicacion</Text>
          <Card style={styles.mapCard}>
            <EnvioMap origen={origen} destino={destino} />
          </Card>
        </>
      )}

      <Text style={[text.h3, styles.section]}>Historial</Text>
      <Card>
        <Timeline historial={hist?.historial ?? []} />
      </Card>

      <Text style={[text.h3, styles.section]}>Acciones</Text>
      <View style={styles.actions}>
        <AppButton
          title="Escanear QR"
          variant="accent"
          onPress={() => navigation.navigate('EscaneoQR', { tracking })}
        />
        <AppButton
          title="Confirmar entrega"
          onPress={() => navigation.navigate('ConfirmarEntrega', { tracking })}
        />
        <AppButton
          title="Analizar foto (IA)"
          variant="outline"
          onPress={() => navigation.navigate('AnalizarFoto', { tracking })}
        />
        <AppButton
          title="Reportar incidente"
          variant="outline"
          onPress={() => navigation.navigate('ReportarIncidente', { trackingRef: tracking })}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  badges: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md, flexWrap: 'wrap' },
  rows: {},
  section: { marginTop: spacing.xl, marginBottom: spacing.md },
  mapCard: { padding: 0, overflow: 'hidden' },
  actions: { gap: spacing.sm },
  errorCard: { backgroundColor: 'rgba(161,59,47,0.08)', borderColor: 'rgba(161,59,47,0.3)' },
  errorText: { color: colors.bad, fontSize: 13 },
});
