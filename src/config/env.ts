/**
 * Configuracion de endpoints del backend.
 *
 * Todo entra por el API Gateway (host unico). En desarrollo local se puede
 * apuntar directo a cada microservicio.
 *
 * En el emulador Android, `localhost` del PC es `10.0.2.2`.
 * En un dispositivo fisico, usar la IP LAN del PC (ej. http://192.168.1.X:PORT).
 *
 * Se pueden sobreescribir con variables EXPO_PUBLIC_* (ver .env.example).
 */
import { Platform } from 'react-native';

// Host por defecto segun plataforma: 10.0.2.2 = host del emulador Android.
const DEV_HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';

// Gateway unico (produccion). Cambialo por tu host desplegado.
const GATEWAY_URL =
  process.env.EXPO_PUBLIC_API_GATEWAY_URL ?? `http://${DEV_HOST}:8090`;

export const ENV = {
  /** Login del asesor (mutation GraphQL de MS1). */
  MS1_GRAPHQL_URL:
    process.env.EXPO_PUBLIC_MS1_GRAPHQL_URL ?? `${GATEWAY_URL}/graphql`,

  /** Operacion REST (MS3): rutas, encomiendas, qr, entregas, ia, incidentes. */
  MS3_REST_URL:
    process.env.EXPO_PUBLIC_MS3_REST_URL ?? `${GATEWAY_URL}/api/ops`,

  /** Solo informativo (logs). */
  GATEWAY_URL,
};

// --- Desarrollo directo (sin gateway), descomenta y ajusta si lo necesitas ---
// export const ENV = {
//   MS1_GRAPHQL_URL: `http://${DEV_HOST}:3001/graphql`,
//   MS3_REST_URL: `http://${DEV_HOST}:8000/api/ops`,
//   GATEWAY_URL: '',
// };
