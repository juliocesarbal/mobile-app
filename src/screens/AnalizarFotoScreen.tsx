/** Analizar foto del paquete con IA (CU-11): clasifica dano. */
import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { analizarFoto, LocalFile } from '../services/ms3Client';
import { errorMessage } from '../services/http';
import { AnalizarFotoOut } from '../types/ms3';
import { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../theme/theme';
import { AppButton, Card, Pill, Screen, text } from '../components/ui';
import { CameraCapture } from '../components/CameraCapture';

type Route = RouteProp<RootStackParamList, 'AnalizarFoto'>;

const CLASE_TONO: Record<string, { bg: string; fg: string }> = {
  SIN_DAÑO: { bg: 'rgba(77,124,74,0.14)', fg: colors.ok },
  POSIBLE_DAÑO: { bg: 'rgba(161,59,47,0.14)', fg: colors.bad },
  ETIQUETA_ILEGIBLE: { bg: 'rgba(180,83,9,0.16)', fg: colors.warn },
};

export function AnalizarFotoScreen() {
  const { params } = useRoute<Route>();
  const tracking = params?.tracking;

  const [foto, setFoto] = useState<LocalFile | null>(null);
  const [camara, setCamara] = useState(false);
  const [analizando, setAnalizando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<AnalizarFotoOut | null>(null);

  const analizar = async (file: LocalFile) => {
    setAnalizando(true);
    setError(null);
    setResultado(null);
    try {
      const res = await analizarFoto(file, tracking);
      setResultado(res);
    } catch (e) {
      setError(errorMessage(e, 'No se pudo analizar la foto'));
    } finally {
      setAnalizando(false);
    }
  };

  // Subir imagen desde la galeria (2da forma de obtener la foto).
  // require diferido: el modulo nativo expo-image-picker solo existe en un dev
  // build recompilado; si no esta, no rompemos la app (solo avisamos).
  const subirImagen = async () => {
    let ImagePicker: typeof import('expo-image-picker');
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      ImagePicker = require('expo-image-picker');
    } catch {
      setError('Para "Subir imagen" hay que recompilar la app (modulo de galeria). Por ahora usa "Tomar foto".');
      return;
    }
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
      });
      if (res.canceled || !res.assets?.length) return;
      const a = res.assets[0];
      setFoto({
        uri: a.uri,
        name: a.fileName ?? `galeria-${tracking ?? 'paquete'}.jpg`,
        type: a.mimeType ?? 'image/jpeg',
      });
      setResultado(null);
      setError(null);
    } catch {
      setError('Para "Subir imagen" hay que recompilar la app (modulo de galeria). Por ahora usa "Tomar foto".');
    }
  };

  return (
    <Screen>
      <Text style={[text.h3, styles.title]}>Analisis de dano (IA)</Text>
      <Text style={styles.sub}>{tracking ? `Envio ${tracking}` : 'Sin envio asociado'}</Text>

      <Card style={styles.fotoCard}>
        {foto ? (
          <Image source={{ uri: foto.uri }} style={styles.preview} resizeMode="cover" />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>Toma una foto del paquete</Text>
          </View>
        )}
        <View style={styles.fotoBtns}>
          <AppButton
            title={foto ? 'Volver a tomar' : 'Tomar foto'}
            variant="accent"
            onPress={() => setCamara(true)}
            style={styles.fotoBtn}
          />
          <AppButton
            title="Subir imagen"
            variant="outline"
            onPress={subirImagen}
            style={styles.fotoBtn}
          />
        </View>
        {foto ? (
          <AppButton
            title="Analizar con IA"
            onPress={() => analizar(foto)}
            loading={analizando}
            style={styles.analizarBtn}
          />
        ) : null}
      </Card>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {resultado ? (
        <Card style={styles.resultCard}>
          <View style={styles.resultHead}>
            <Pill
              label={resultado.clase.replace('_', ' ')}
              bg={(CLASE_TONO[resultado.clase] ?? CLASE_TONO.ETIQUETA_ILEGIBLE).bg}
              fg={(CLASE_TONO[resultado.clase] ?? CLASE_TONO.ETIQUETA_ILEGIBLE).fg}
            />
            <Text style={styles.confianza}>{(resultado.confianza * 100).toFixed(0)}% confianza</Text>
          </View>

          <View style={styles.bars}>
            {Object.entries(resultado.probabilidades)
              .sort((a, b) => b[1] - a[1])
              .map(([clase, p]) => (
                <View key={clase} style={styles.barRow}>
                  <Text style={styles.barLabel}>{clase.replace('_', ' ')}</Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${Math.round(p * 100)}%`, backgroundColor: (CLASE_TONO[clase] ?? CLASE_TONO.ETIQUETA_ILEGIBLE).fg },
                      ]}
                    />
                  </View>
                  <Text style={styles.barPct}>{Math.round(p * 100)}%</Text>
                </View>
              ))}
          </View>

          {resultado.fuente ? (
            <Text style={styles.fuente}>
              Análisis por: {resultado.fuente === 'HUGGINGFACE' ? 'Hugging Face (IA externa)' : 'Modelo local'}
            </Text>
          ) : null}

          {resultado.etiquetas && resultado.etiquetas.length > 0 ? (
            <View style={styles.etiquetas}>
              <Text style={styles.etiquetasTit}>La IA reconoció:</Text>
              {resultado.etiquetas.slice(0, 3).map((e) => (
                <Text key={e.label} style={styles.etiqueta}>
                  • {e.label} ({Math.round(e.score * 100)}%)
                </Text>
              ))}
            </View>
          ) : null}

          {resultado.incidencia_creada ? (
            <Text style={styles.incidencia}>Se registro una incidencia por posible dano.</Text>
          ) : null}
        </Card>
      ) : null}

      <CameraCapture
        visible={camara}
        onClose={() => setCamara(false)}
        fileName={`ia-${tracking ?? 'paquete'}.jpg`}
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
  fotoCard: {},
  preview: { width: '100%', height: 240, borderRadius: radius.sm, backgroundColor: colors.surface2 },
  placeholder: { height: 240, borderRadius: radius.sm, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  placeholderText: { color: colors.muted },
  fotoBtns: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  fotoBtn: { flex: 1 },
  analizarBtn: { marginTop: spacing.sm },
  fuente: { marginTop: spacing.lg, color: colors.muted, fontSize: 12, fontStyle: 'italic' },
  etiquetas: { marginTop: spacing.md },
  etiquetasTit: { color: colors.ink2, fontSize: 13, fontWeight: '700', marginBottom: 4 },
  etiqueta: { color: colors.ink2, fontSize: 13 },
  error: { color: colors.bad, marginTop: spacing.md, fontSize: 13 },
  resultCard: { marginTop: spacing.lg },
  resultHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  confianza: { color: colors.ink2, fontWeight: '700', fontSize: 14 },
  bars: { marginTop: spacing.lg, gap: spacing.md },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  barLabel: { width: 110, fontSize: 12, color: colors.ink2 },
  barTrack: { flex: 1, height: 10, borderRadius: 6, backgroundColor: colors.surface2, overflow: 'hidden' },
  barFill: { height: 10, borderRadius: 6 },
  barPct: { width: 38, textAlign: 'right', fontSize: 12, fontWeight: '700', color: colors.ink },
  incidencia: { marginTop: spacing.lg, color: colors.bad, fontSize: 13 },
});
