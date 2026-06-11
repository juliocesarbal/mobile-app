/**
 * Captura de foto a pantalla completa con expo-camera (CameraView).
 * Reutilizado por "Confirmar entrega" (evidencia) y "Analizar foto" (IA).
 */
import React, { useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { colors, spacing } from '../theme/theme';
import { LocalFile } from '../services/ms3Client';
import { AppButton } from './ui';

export function CameraCapture({
  visible,
  onClose,
  onCapture,
  fileName = 'foto.jpg',
}: {
  visible: boolean;
  onClose: () => void;
  onCapture: (file: LocalFile) => void;
  fileName?: string;
}) {
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [taking, setTaking] = useState(false);

  const tomarFoto = async () => {
    if (!camera.current || taking) return;
    setTaking(true);
    try {
      const photo = await camera.current.takePictureAsync({ quality: 0.7 });
      if (photo?.uri) {
        onCapture({ uri: photo.uri, name: fileName, type: 'image/jpeg' });
      }
    } catch (e) {
      console.warn('[camera] takePictureAsync fallo:', e);
    } finally {
      setTaking(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        {!permission ? (
          <View style={styles.center} />
        ) : !permission.granted ? (
          <View style={styles.center}>
            <Text style={styles.msg}>Se necesita permiso de camara.</Text>
            <AppButton title="Dar permiso" onPress={requestPermission} variant="accent" />
            <Pressable onPress={onClose} style={styles.cancel}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <CameraView ref={camera} style={StyleSheet.absoluteFill} facing="back" />
            <View style={styles.controls}>
              <Pressable onPress={onClose} style={styles.sideBtn}>
                <Text style={styles.sideBtnText}>Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={tomarFoto}
                disabled={taking}
                style={[styles.shutter, taking && styles.shutterDisabled]}
              >
                <View style={styles.shutterInner} />
              </Pressable>
              <View style={styles.sideBtn} />
            </View>
          </>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
  msg: { color: '#fff', fontSize: 15, textAlign: 'center', marginBottom: spacing.sm },
  controls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 36,
    paddingTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  shutter: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 4,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterDisabled: { opacity: 0.5 },
  shutterInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#fff' },
  sideBtn: { width: 80 },
  sideBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  cancel: { marginTop: spacing.md },
  cancelText: { color: colors.accentSoft, fontSize: 15 },
});
