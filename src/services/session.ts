/**
 * Sesion del asesor: guarda el JWT + datos en AsyncStorage y mantiene una
 * copia en memoria para acceso sincrono (lo usa el interceptor de axios).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSub } from '../utils/jwt';

const TOKEN_KEY = 'ms1_token';
const ROL_KEY = 'ms1_rol';
const NAME_KEY = 'ms1_name';

export interface Session {
  token: string;
  rol: string;
  nombre: string;
  /** claim `sub` del JWT = asesor_id. */
  sub: string | null;
}

let cache: Session | null = null;

export async function loadSession(): Promise<Session | null> {
  const [token, rol, nombre] = await Promise.all([
    AsyncStorage.getItem(TOKEN_KEY),
    AsyncStorage.getItem(ROL_KEY),
    AsyncStorage.getItem(NAME_KEY),
  ]);
  if (!token) {
    cache = null;
    return null;
  }
  cache = { token, rol: rol ?? '', nombre: nombre ?? '', sub: getSub(token) };
  return cache;
}

export async function saveSession(token: string, rol: string, nombre: string): Promise<Session> {
  cache = { token, rol, nombre, sub: getSub(token) };
  await Promise.all([
    AsyncStorage.setItem(TOKEN_KEY, token),
    AsyncStorage.setItem(ROL_KEY, rol),
    AsyncStorage.setItem(NAME_KEY, nombre),
  ]);
  return cache;
}

export async function clearSession(): Promise<void> {
  cache = null;
  await AsyncStorage.multiRemove([TOKEN_KEY, ROL_KEY, NAME_KEY]);
}

/** Acceso sincrono al token (para el interceptor). */
export function getToken(): string | null {
  return cache?.token ?? null;
}

export function getCachedSession(): Session | null {
  return cache;
}
