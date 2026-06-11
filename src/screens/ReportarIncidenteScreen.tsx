/** Reportar incidente de zona con GPS (CU-13): alimenta el clustering K-Means. */
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { reportarIncidente } from '../services/ms3Client';
import { errorMessage } from '../services/http';
import { useLocation } from '../hooks/useLocation';
import { IncidenteZonaOut, TipoIncidente } from '../types/ms3';
import { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../theme/theme';
import { AppButton, Card, InfoRow, Screen, text } from '../components/ui';
import { MapaUbicacion } from '../components/MapaUbicacion';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'ReportarIncidente'>;

const TIPOS: TipoIncidente[] = ['BLOQUEO', 'TRAFICO', 'SOCIAL', 'ACCIDENTE', 'CLIMA', 'OTRO'];

export function ReportarIncidenteScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Route>();
  const trackingRef = params?.trackingRef;

  const { coords, loading: gpsLoading, error: gpsError, getCurrent } = useLocation();
  const [tipo, setTipo] = useState<TipoIncidente>('BLOQUEO');
  const [descripcion, setDescripcion] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creado, setCreado] = useState<IncidenteZonaOut | null>(null);
  // Punto elegido en el mapa (puede diferir del GPS si el asesor lo ajusta).
  const [punto, setPunto] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    void getCurrent();
  }, [getCurrent]);

  // Al obtener el GPS por primera vez, coloca el marcador ahi.
  useEffect(() => {
    if (coords && !punto) setPunto({ lat: coords.lat, lng: coords.lng });
  }, [coords, punto]);

  const recentrar = async () => {
    const c = await getCurrent();
    if (c) setPunto({ lat: c.lat, lng: c.lng });
  };

  const enviar = async () => {
    if (!punto) {
      setError('Toca el mapa o usa "Mi ubicacion" para marcar el lugar del incidente.');
      return;
    }
    setEnviando(true);
    setError(null);
    try {
      const res = await reportarIncidente({
        tipo,
        gpsLat: punto.lat,
        gpsLng: punto.lng,
        descripcion: descripcion.trim() || undefined,
        trackingRef: trackingRef || undefined,
        hora: new Date().getHours(),
      });
      setCreado(res);
    } catch (e) {
      setError(errorMessage(e, 'No se pudo reportar el incidente'));
    } finally {
      setEnviando(false);
    }
  };

  if (creado) {
    return (
      <Screen>
        <Card style={styles.okCard}>
          <Text style={styles.okTitle}>Incidente reportado</Text>
          <View style={styles.rows}>
            <InfoRow label="Tipo" value={creado.tipo} />
            <InfoRow label="Zona" value={creado.zona_metrica_id ?? 'sin zona cercana'} />
            <InfoRow label="GPS" value={`${creado.gps_lat.toFixed(5)}, ${creado.gps_lng.toFixed(5)}`} />
          </View>
        </Card>
        <AppButton title="Volver" onPress={() => navigation.goBack()} style={styles.action} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={[text.h3, styles.title]}>Reportar incidente</Text>
      <Text style={styles.sub}>
        {trackingRef ? `Asociado a ${trackingRef}` : 'Incidente de zona (sin envio)'}
      </Text>

      <Text style={styles.label}>Tipo de incidente</Text>
      <View style={styles.chips}>
        {TIPOS.map((t) => {
          const activo = t === tipo;
          return (
            <Pressable
              key={t}
              onPress={() => setTipo(t)}
              style={[styles.chip, activo && styles.chipActivo]}
            >
              <Text style={[styles.chipText, activo && styles.chipTextActivo]}>{t}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.label}>Descripcion (opcional)</Text>
      <TextInput
        style={styles.textarea}
        value={descripcion}
        onChangeText={setDescripcion}
        placeholder="Detalle del bloqueo, trafico, clima..."
        placeholderTextColor={colors.muted}
        multiline
        numberOfLines={3}
      />

      <Text style={styles.label}>Ubicacion del incidente</Text>
      <Text style={styles.hint}>Toca el mapa o arrastra el marcador para marcar el lugar exacto.</Text>
      <Card style={styles.mapCard}>
        <MapaUbicacion
          lat={punto?.lat ?? coords?.lat ?? null}
          lng={punto?.lng ?? coords?.lng ?? null}
          onChange={(lat, lng) => setPunto({ lat, lng })}
        />
      </Card>

      <Card style={styles.gpsCard}>
        <View style={styles.gpsHead}>
          {gpsLoading ? (
            <Text style={styles.gpsText}>Obteniendo ubicacion...</Text>
          ) : punto ? (
            <Text style={styles.gpsText}>
              {punto.lat.toFixed(5)}, {punto.lng.toFixed(5)}
            </Text>
          ) : (
            <Text style={styles.gpsWarn}>{gpsError ?? 'Toca el mapa para marcar.'}</Text>
          )}
          <AppButton title="Mi ubicacion" variant="outline" onPress={recentrar} style={styles.gpsBtn} />
        </View>
      </Card>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <AppButton
        title="Reportar incidente"
        variant="accent"
        onPress={enviar}
        loading={enviando}
        disabled={!punto}
        style={styles.action}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: 2 },
  sub: { color: colors.muted, marginBottom: spacing.lg, fontSize: 14 },
  label: { color: colors.ink2, fontSize: 13, fontWeight: '700', marginBottom: spacing.sm, marginTop: spacing.md },
  hint: { color: colors.muted, fontSize: 12, marginBottom: spacing.sm },
  mapCard: { padding: 0, overflow: 'hidden' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line2,
    backgroundColor: colors.surface,
  },
  chipActivo: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { color: colors.ink2, fontWeight: '600', fontSize: 13 },
  chipTextActivo: { color: colors.white },
  textarea: {
    borderWidth: 1,
    borderColor: colors.line2,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.ink,
    backgroundColor: colors.surface2,
    minHeight: 88,
    textAlignVertical: 'top',
  },
  gpsCard: { marginTop: spacing.lg },
  gpsHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  gpsTitle: { fontWeight: '700', color: colors.ink, fontSize: 15 },
  gpsBtn: { paddingVertical: 8, paddingHorizontal: 12 },
  gpsText: { color: colors.ink2, marginTop: spacing.sm, fontSize: 14 },
  gpsWarn: { color: colors.warn, marginTop: spacing.sm, fontSize: 13 },
  error: { color: colors.bad, marginTop: spacing.md, fontSize: 13 },
  action: { marginTop: spacing.lg },
  okCard: { backgroundColor: 'rgba(77,124,74,0.08)', borderColor: 'rgba(77,124,74,0.3)' },
  okTitle: { fontSize: 18, fontWeight: '800', color: colors.ok },
  rows: { marginTop: spacing.md },
});
