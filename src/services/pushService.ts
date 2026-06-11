/**
 * Notificaciones push (FCM) con @react-native-firebase/messaging.
 *
 * - Pide permiso de notificaciones (incl. POST_NOTIFICATIONS en Android 13+).
 * - Obtiene el token FCM y lo registra en el backend (MS3) tras el login.
 * - Primer plano (app abierta): FCM NO muestra banner solo -> avisamos via callback
 *   (Alert/in-app) y emitimos un evento para refrescar el badge de "Avisos".
 * - Segundo plano / app cerrada: si el mensaje trae payload `notification`, el
 *   sistema Android lo muestra automaticamente (requiere POST_NOTIFICATIONS).
 *
 * Todo va con guardas try/catch porque el modulo nativo de Firebase solo existe
 * en un dev build (no en Expo Go) y requiere google-services.json.
 */
import { PermissionsAndroid, Platform } from 'react-native';
import { registrarTokenPush } from './ms3Client';

let messagingModule: typeof import('@react-native-firebase/messaging').default | null = null;

function getMessaging() {
  if (messagingModule) return messagingModule;
  try {
    // require diferido: si el modulo nativo no esta, no rompe la app.
    messagingModule = require('@react-native-firebase/messaging').default;
    return messagingModule;
  } catch {
    return null;
  }
}

// --- Mini event-bus para avisar a la UI (badge) cuando llega un push ---------
type PushListener = () => void;
const pushListeners = new Set<PushListener>();

/** Suscribe un callback que se dispara cuando llega un push (para refrescar). */
export function onPushReceived(cb: PushListener): () => void {
  pushListeners.add(cb);
  return () => pushListeners.delete(cb);
}

function emitPushReceived(): void {
  pushListeners.forEach((cb) => {
    try {
      cb();
    } catch {
      /* noop */
    }
  });
}

/** Pide el permiso de notificaciones del SO (Android 13+ exige POST_NOTIFICATIONS). */
export async function requestPushPermission(): Promise<boolean> {
  // Android 13+ (API 33): hay que pedir POST_NOTIFICATIONS en runtime, si no, las
  // notificaciones (incluso en segundo plano) no se muestran.
  if (Platform.OS === 'android' && typeof Platform.Version === 'number' && Platform.Version >= 33) {
    try {
      const res = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
      if (res !== PermissionsAndroid.RESULTS.GRANTED) {
        console.log('[push] POST_NOTIFICATIONS no concedido:', res);
      }
    } catch (e) {
      console.warn('[push] POST_NOTIFICATIONS request fallo:', e);
    }
  }

  const messaging = getMessaging();
  if (!messaging) return false;
  try {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;
    return enabled;
  } catch (e) {
    console.warn('[push] requestPermission fallo:', e);
    return false;
  }
}

/** Obtiene el token FCM del dispositivo (para registrarlo en el backend). */
export async function getFcmToken(): Promise<string | null> {
  const messaging = getMessaging();
  if (!messaging) return null;
  try {
    return await messaging().getToken();
  } catch (e) {
    console.warn('[push] getToken fallo:', e);
    return null;
  }
}

/**
 * Inicializa push: pide permiso, obtiene token y registra handlers. El callback
 * `onForegroundMessage` se usa para avisar (Alert/in-app) cuando la app esta abierta.
 * Devuelve el token (o null si no esta disponible).
 */
export async function initPush(
  onForegroundMessage?: (title?: string, body?: string) => void,
): Promise<string | null> {
  const messaging = getMessaging();
  if (!messaging) {
    console.log('[push] Firebase messaging no disponible (Expo Go o sin google-services).');
    return null;
  }

  const granted = await requestPushPermission();
  if (!granted) {
    console.log('[push] Permiso de notificaciones no concedido.');
  }

  const token = await getFcmToken();
  if (token) {
    console.log(`[push] FCM token (${Platform.OS}):`, token);
  }

  // Mensajes en primer plano (la app abierta): FCM no muestra notificacion sola.
  messaging().onMessage(async (remoteMessage) => {
    const title = remoteMessage.notification?.title ?? (remoteMessage.data?.titulo as string | undefined);
    const body = remoteMessage.notification?.body ?? (remoteMessage.data?.cuerpo as string | undefined);
    console.log('[push] mensaje en primer plano:', title, body);
    onForegroundMessage?.(title, body);
    emitPushReceived(); // refresca el badge / lista de avisos
  });

  // Cuando el token rota, lo re-registramos en el backend.
  messaging().onTokenRefresh(async (newToken) => {
    try {
      await registrarTokenPush(newToken, Platform.OS);
      console.log('[push] token FCM actualizado en el backend.');
    } catch {
      /* best-effort */
    }
  });

  return token;
}

/**
 * Registra el token FCM del dispositivo en el backend (MS3) para el usuario
 * autenticado. Se llama tras el login (cuando ya hay JWT). Best-effort: si no
 * hay modulo nativo o falla la red, no rompe nada.
 */
export async function registerPushToken(): Promise<void> {
  try {
    const token = await getFcmToken();
    if (!token) return;
    await registrarTokenPush(token, Platform.OS);
    console.log('[push] token FCM registrado en el backend.');
  } catch (e) {
    console.warn('[push] no se pudo registrar el token en el backend:', e);
  }
}
