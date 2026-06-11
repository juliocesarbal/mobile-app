/**
 * Foto de perfil del asesor — persistencia LOCAL (opcion A del plan).
 *
 * Guarda la URI de la imagen elegida (camara o galeria) en AsyncStorage,
 * indexada por el `sub` del asesor, para que cada usuario vea su propia foto y
 * persista entre reinicios de la app. No requiere backend ni modulo nativo extra.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY_PREFIX = 'perfil_foto:';

function key(sub: string | null): string {
  return `${KEY_PREFIX}${sub ?? 'anon'}`;
}

/** Lee la URI de la foto guardada para este asesor (o null si no hay). */
export async function getFotoPerfil(sub: string | null): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(key(sub));
  } catch {
    return null;
  }
}

/** Guarda/actualiza la URI de la foto del asesor. */
export async function setFotoPerfil(sub: string | null, uri: string): Promise<void> {
  await AsyncStorage.setItem(key(sub), uri);
}

/** Quita la foto del asesor (vuelve a las iniciales). */
export async function clearFotoPerfil(sub: string | null): Promise<void> {
  await AsyncStorage.removeItem(key(sub));
}
