/** Perfil del asesor: datos de sesion + avatar con foto + cerrar sesion. */
import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../store/AuthContext';
import { colors, radius, spacing } from '../theme/theme';
import { AppButton, Card, InfoRow, PageHead, Screen, text } from '../components/ui';
import { CameraCapture } from '../components/CameraCapture';
import { LocalFile } from '../services/ms3Client';
import { clearFotoPerfil, getFotoPerfil, setFotoPerfil } from '../services/perfilLocal';
import { decodeJwt } from '../utils/jwt';

/** Iniciales a partir del nombre (1-2 letras) para el avatar sin foto. */
function iniciales(nombre?: string | null): string {
  if (!nombre) return '?';
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[1][0]).toUpperCase();
}

export function PerfilScreen() {
  const { session, logout } = useAuth();
  const sub = session?.sub ?? null;

  const [foto, setFoto] = useState<string | null>(null);
  const [camara, setCamara] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // email: si MS1 lo incluye como claim en el JWT, lo mostramos.
  const email =
    session?.token != null
      ? ((decodeJwt(session.token)?.email as string | undefined) ?? null)
      : null;

  // Carga la foto guardada de este asesor al abrir el perfil.
  useEffect(() => {
    let activo = true;
    (async () => {
      const uri = await getFotoPerfil(sub);
      if (activo) setFoto(uri);
    })();
    return () => {
      activo = false;
    };
  }, [sub]);

  const guardar = async (uri: string) => {
    setFoto(uri);
    setError(null);
    await setFotoPerfil(sub, uri);
  };

  // Elegir de la galeria (expo-image-picker). require diferido: el modulo nativo
  // solo existe tras recompilar; si no esta, avisamos y queda "Tomar foto".
  const elegirDeGaleria = async () => {
    let ImagePicker: typeof import('expo-image-picker');
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      ImagePicker = require('expo-image-picker');
    } catch {
      setError('Para elegir de la galeria hay que recompilar la app. Por ahora usa "Tomar foto".');
      return;
    }
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });
      if (res.canceled || !res.assets?.length) return;
      await guardar(res.assets[0].uri);
    } catch {
      setError('Para elegir de la galeria hay que recompilar la app. Por ahora usa "Tomar foto".');
    }
  };

  const quitarFoto = async () => {
    setFoto(null);
    await clearFotoPerfil(sub);
  };

  return (
    <Screen>
      <PageHead title="Perfil" subtitle="Sesion del repartidor" />

      <Card>
        <View style={styles.head}>
          {foto ? (
            <Image source={{ uri: foto }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarText}>{iniciales(session?.nombre)}</Text>
            </View>
          )}
          <View style={styles.headInfo}>
            <Text style={text.h3}>{session?.nombre ?? 'Asesor'}</Text>
            <Text style={styles.rol}>{session?.rol ?? '—'}</Text>
          </View>
        </View>

        <View style={styles.fotoBtns}>
          <AppButton
            title={foto ? 'Cambiar foto' : 'Tomar foto'}
            variant="accent"
            onPress={() => setCamara(true)}
            style={styles.fotoBtn}
          />
          <AppButton
            title="Galeria"
            variant="outline"
            onPress={elegirDeGaleria}
            style={styles.fotoBtn}
          />
        </View>
        {foto ? (
          <AppButton title="Quitar foto" variant="outline" onPress={quitarFoto} style={styles.quitar} />
        ) : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </Card>

      <Text style={[text.h3, styles.section]}>Datos</Text>
      <Card>
        <InfoRow label="Nombre" value={session?.nombre} />
        <InfoRow label="Rol" value={session?.rol} />
        {email ? <InfoRow label="Email" value={email} /> : null}
        <InfoRow label="ID asesor (sub)" value={session?.sub} />
      </Card>

      <AppButton title="Cerrar sesion" variant="outline" onPress={logout} style={styles.logout} />

      <CameraCapture
        visible={camara}
        onClose={() => setCamara(false)}
        fileName={`perfil-${sub ?? 'asesor'}.jpg`}
        onCapture={(f: LocalFile) => {
          setCamara(false);
          void guardar(f.uri);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  headInfo: { flex: 1 },
  rol: { color: colors.muted, fontSize: 13, marginTop: 2 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.surface2 },
  avatarFallback: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line2 },
  avatarText: { fontSize: 26, fontWeight: '700', color: colors.accent },
  fotoBtns: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  fotoBtn: { flex: 1 },
  quitar: { marginTop: spacing.sm },
  error: { color: colors.bad, marginTop: spacing.md, fontSize: 13 },
  section: { marginTop: spacing.xl, marginBottom: spacing.md },
  logout: { marginTop: spacing.xl },
});
