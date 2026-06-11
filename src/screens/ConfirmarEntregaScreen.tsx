/** Confirmar entrega (CU-10): foto de evidencia + GPS -> ENTREGADO. */
import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { confirmarEntrega, LocalFile } from '../services/ms3Client';
import { errorMessage } from '../services/http';
import { useLocation } from '../hooks/useLocation';
import { EntregaOut } from '../types/ms3';
import { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../theme/theme';
import { AppButton, Card, InfoRow, Screen, text } from '../components/ui';
import { CameraCapture } from '../components/CameraCapture';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'ConfirmarEntrega'>;

export function ConfirmarEntregaScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Route>();
  const tracking = params.tracking;
  const qrValidado = params.qrValidado ?? false;

  const { coords, loading: gpsLoading, error: gpsError, getCurrent } = useLocation();
  const [foto, setFoto] = useState<LocalFile | null>(null);
  const [camara, setCamara] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [entrega, setEntrega] = useState<EntregaOut | null>(null);

  useEffect(() => {
    void getCurrent();
  }, [getCurrent]);

  const confirmar = async () => {
    if (!foto) {
      setError('Toma la foto de evidencia primero.');
      return;
    }
    setEnviando(true);
    setError(null);
    try {
      const res = await confirmarEntrega({
        file: foto,
        tracking,
        gpsLat: coords?.lat,
        gpsLng: coords?.lng,
        qrValidado,
      });
      setEntrega(res);
    } catch (e) {
      setError(errorMessage(e, 'No se pudo confirmar la entrega'));
    } finally {
      setEnviando(false);
    }
  };

  if (entrega) {
    return (
      <Screen>
        <Card style={styles.okCard}>
          <Text style={styles.okTitle}>Entrega confirmada</Text>
          <Text style={styles.okSub}>{tracking} · estado ENTREGADO</Text>
          <View style={styles.rows}>
            <InfoRow label="ID entrega" value={entrega.id} />
            <InfoRow label="GPS" value={entrega.gps_lat != null ? `${entrega.gps_lat}, ${entrega.gps_lng}` : 'sin GPS'} />
            <InfoRow label="Foto" value={entrega.foto_url ? 'guardada' : 'sin foto (MS2 no disponible)'} />
            <InfoRow label="QR validado" value={entrega.qr_validado ? 'si' : 'no'} />
          </View>
        </Card>
        <AppButton title="Volver a mi ruta" onPress={() => navigation.navigate('Tabs', { screen: 'MiRuta' } as never)} style={styles.action} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={[text.h3, styles.title]}>Evidencia de entrega</Text>
      <Text style={styles.sub}>{tracking}</Text>

      <Card style={styles.fotoCard}>
        {foto ? (
          <Image source={{ uri: foto.uri }} style={styles.preview} resizeMode="cover" />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>Sin foto todavia</Text>
          </View>
        )}
        <AppButton
          title={foto ? 'Volver a tomar' : 'Tomar foto'}
          variant="accent"
          onPress={() => setCamara(true)}
          style={styles.fotoBtn}
        />
      </Card>

      <Card style={styles.gpsCard}>
        <View style={styles.gpsHead}>
          <Text style={styles.gpsTitle}>Ubicacion GPS</Text>
          <AppButton title="Actualizar" variant="outline" onPress={getCurrent} style={styles.gpsBtn} />
        </View>
        {gpsLoading ? (
          <Text style={styles.gpsText}>Obteniendo ubicacion...</Text>
        ) : coords ? (
          <Text style={styles.gpsText}>
            {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
          </Text>
        ) : (
          <Text style={styles.gpsWarn}>{gpsError ?? 'Sin GPS — se confirmara sin ubicacion.'}</Text>
        )}
        <View style={styles.qrRow}>
          <Text style={styles.gpsText}>QR validado:</Text>
          <Text style={[styles.qrFlag, { color: qrValidado ? colors.ok : colors.muted }]}>
            {qrValidado ? 'si' : 'no'}
          </Text>
        </View>
      </Card>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <AppButton
        title="Confirmar entrega"
        onPress={confirmar}
        loading={enviando}
        disabled={!foto}
        style={styles.action}
      />

      <CameraCapture
        visible={camara}
        onClose={() => setCamara(false)}
        fileName={`entrega-${tracking}.jpg`}
        onCapture={(f) => {
          setFoto(f);
          setCamara(false);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: 2 },
  sub: { color: colors.muted, marginBottom: spacing.lg, fontSize: 14 },
  fotoCard: { alignItems: 'stretch' },
  preview: { width: '100%', height: 240, borderRadius: radius.sm, backgroundColor: colors.surface2 },
  placeholder: { height: 240, borderRadius: radius.sm, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  placeholderText: { color: colors.muted },
  fotoBtn: { marginTop: spacing.md },
  gpsCard: { marginTop: spacing.md },
  gpsHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  gpsTitle: { fontWeight: '700', color: colors.ink, fontSize: 15 },
  gpsBtn: { paddingVertical: 8, paddingHorizontal: 12 },
  gpsText: { color: colors.ink2, marginTop: spacing.sm, fontSize: 14 },
  gpsWarn: { color: colors.warn, marginTop: spacing.sm, fontSize: 13 },
  qrRow: { flexDirection: 'row', gap: 6, marginTop: spacing.sm, alignItems: 'center' },
  qrFlag: { fontWeight: '700', fontSize: 14 },
  error: { color: colors.bad, marginTop: spacing.md, fontSize: 13 },
  action: { marginTop: spacing.lg },
  okCard: { backgroundColor: 'rgba(77,124,74,0.08)', borderColor: 'rgba(77,124,74,0.3)' },
  okTitle: { fontSize: 18, fontWeight: '800', color: colors.ok },
  okSub: { color: colors.ink2, marginTop: 4 },
  rows: { marginTop: spacing.md },
});
