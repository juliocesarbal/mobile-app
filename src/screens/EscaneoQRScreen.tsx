/** Escaneo de QR de la guia (CU-09): valida el paquete (EN_TRANSITO -> EN_REPARTO). */
import React, { useCallback, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { escanearQR, getEncomienda } from '../services/ms3Client';
import { errorMessage } from '../services/http';
import { EncomiendaOut, EscaneoResult } from '../types/ms3';
import { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../theme/theme';
import { AppButton, Card, InfoRow, Screen, text } from '../components/ui';
import { EstadoBadge } from '../components/EstadoBadge';
import { RiesgoBadge } from '../components/RiesgoBadge';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type QRRoute = RouteProp<RootStackParamList, 'EscaneoQR'>;

type Fase = 'scanning' | 'processing' | 'result';

export function EscaneoQRScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<QRRoute>();

  const [permission, requestPermission] = useCameraPermissions();

  const [fase, setFase] = useState<Fase>('scanning');
  const [result, setResult] = useState<EscaneoResult | null>(null);
  const [detalle, setDetalle] = useState<EncomiendaOut | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState(params?.tracking ?? '');
  const procesando = useRef(false);

  const procesar = useCallback(async (code: string) => {
    if (procesando.current) return;
    procesando.current = true;
    setFase('processing');
    setError(null);
    const trimmed = code.trim();

    // En paralelo: trae los datos del envio (para mostrarlos) y valida el paquete.
    const [detRes, valRes] = await Promise.allSettled([
      getEncomienda(trimmed),
      escanearQR(trimmed),
    ]);

    setDetalle(detRes.status === 'fulfilled' ? detRes.value : null);
    setResult(valRes.status === 'fulfilled' ? valRes.value : null);

    // Si no se pudo ni leer ni validar, es un QR/codigo invalido.
    if (detRes.status === 'rejected' && valRes.status === 'rejected') {
      setError(errorMessage(valRes.reason, 'No se pudo leer el QR'));
      setFase('scanning');
      procesando.current = false;
      return;
    }
    setFase('result');
  }, []);

  const onBarcodeScanned = useCallback(
    (res: BarcodeScanningResult) => {
      if (res.data && fase === 'scanning' && !procesando.current) {
        void procesar(res.data);
      }
    },
    [fase, procesar],
  );

  const reintentar = () => {
    setResult(null);
    setDetalle(null);
    setError(null);
    procesando.current = false;
    setFase('scanning');
  };

  // --- Resultado: ficha de datos del envio + estado de validacion ---
  if (fase === 'result') {
    const tracking = detalle?.tracking_code ?? result?.tracking_code ?? manual.trim();
    return (
      <Screen>
        <Card>
          <Text style={styles.codigo}>{tracking}</Text>
          {detalle ? (
            <>
              <View style={styles.badgesRow}>
                <EstadoBadge estado={detalle.estado} />
                <RiesgoBadge riesgo={detalle.riesgo_retraso} />
              </View>
              <View style={styles.rows}>
                <InfoRow label="Cliente" value={detalle.cliente_nombre} />
                <InfoRow label="Origen" value={detalle.origen} />
                <InfoRow label="Destino" value={detalle.destino} />
                <InfoRow label="Peso" value={detalle.peso != null ? `${detalle.peso} kg` : null} />
                <InfoRow label="Costo" value={detalle.costo != null ? `Bs ${detalle.costo.toFixed(2)}` : null} />
                <InfoRow label="Distancia" value={detalle.distancia != null ? `${detalle.distancia.toFixed(1)} km` : null} />
              </View>
            </>
          ) : (
            <Text style={styles.mensaje}>No se pudieron cargar los datos del envio.</Text>
          )}
        </Card>

        {result ? (
          <Card style={result.valido ? styles.okCard : styles.warnCard}>
            <Text style={styles.validacionTitulo}>
              {result.valido ? 'Paquete validado' : 'No validado'}
            </Text>
            <Text style={styles.mensaje}>{result.mensaje}</Text>
          </Card>
        ) : null}

        {result?.valido ? (
          <AppButton
            title="Confirmar entrega"
            onPress={() => navigation.replace('ConfirmarEntrega', { tracking, qrValidado: true })}
            style={styles.action}
          />
        ) : null}
        <AppButton
          title="Ver detalle completo"
          variant="outline"
          onPress={() => navigation.replace('DetalleEnvio', { tracking })}
          style={styles.action}
        />
        <AppButton title="Escanear otro" variant="outline" onPress={reintentar} style={styles.action} />
      </Screen>
    );
  }

  const camaraLista = permission?.granted;

  return (
    <Screen scroll padded>
      <Text style={[text.h3, styles.title]}>Escanea el codigo de la guia</Text>

      <View style={styles.cameraBox}>
        {camaraLista ? (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr', 'ean13', 'code128'] }}
            onBarcodeScanned={fase === 'scanning' ? onBarcodeScanned : undefined}
          />
        ) : (
          <View style={styles.permission}>
            <Text style={styles.permText}>Se necesita permiso de camara.</Text>
            <AppButton title="Dar permiso" variant="accent" onPress={requestPermission} />
          </View>
        )}
        {fase === 'processing' ? (
          <View style={styles.overlay}>
            <Text style={styles.overlayText}>Validando...</Text>
          </View>
        ) : (
          camaraLista && <View style={styles.reticle} pointerEvents="none" />
        )}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Card style={styles.manualCard}>
        <Text style={styles.manualTitle}>QR no legible? Ingresa el codigo</Text>
        <TextInput
          style={styles.input}
          value={manual}
          onChangeText={setManual}
          placeholder="ENV-XXXXXX"
          placeholderTextColor={colors.muted}
          autoCapitalize="characters"
          autoCorrect={false}
        />
        <AppButton
          title="Validar codigo"
          variant="outline"
          onPress={() => manual.trim() && procesar(manual)}
          disabled={!manual.trim() || fase === 'processing'}
          style={styles.manualBtn}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: spacing.md },
  cameraBox: {
    height: 320,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permission: { alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  permText: { color: '#fff', textAlign: 'center', fontSize: 14 },
  reticle: {
    width: 200,
    height: 200,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.9)',
    borderRadius: radius.md,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  overlayText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  error: { color: colors.bad, marginTop: spacing.md, fontSize: 13 },
  manualCard: { marginTop: spacing.lg },
  manualTitle: { color: colors.ink2, fontSize: 14, fontWeight: '600', marginBottom: spacing.sm },
  input: {
    borderWidth: 1,
    borderColor: colors.line2,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.ink,
    backgroundColor: colors.surface2,
  },
  manualBtn: { marginTop: spacing.md },
  codigo: { fontSize: 20, fontWeight: '800', color: colors.ink },
  badgesRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md, flexWrap: 'wrap' },
  rows: { marginTop: spacing.sm },
  mensaje: { color: colors.ink2, marginTop: spacing.sm, fontSize: 14 },
  validacionTitulo: { fontSize: 16, fontWeight: '800', color: colors.ink },
  okCard: { marginTop: spacing.md, backgroundColor: 'rgba(77,124,74,0.08)', borderColor: 'rgba(77,124,74,0.3)' },
  warnCard: { marginTop: spacing.md, backgroundColor: 'rgba(180,83,9,0.08)', borderColor: 'rgba(180,83,9,0.3)' },
  action: { marginTop: spacing.md },
});
