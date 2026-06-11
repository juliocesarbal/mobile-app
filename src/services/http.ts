/** Instancia axios para el MS3 (REST), con token Bearer y manejo de 401. */
import axios from 'axios';
import { ENV } from '../config/env';
import { getToken } from './session';

let onUnauthorized: (() => void) | null = null;

/** Registra el callback que se dispara cuando el backend responde 401/403. */
export function setOnUnauthorized(cb: () => void) {
  onUnauthorized = cb;
}

export const ms3 = axios.create({
  baseURL: ENV.MS3_REST_URL,
  timeout: 20000,
});

ms3.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

ms3.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status;
    if (status === 401 || status === 403) {
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);

/** Extrae un mensaje de error legible de una respuesta de axios. */
export function errorMessage(error: unknown, fallback = 'Ocurrio un error'): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data as { detail?: string; message?: string } | undefined;
    return detail?.detail ?? detail?.message ?? error.message ?? fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}
