/** Cliente REST del MS3 (operativo): rutas, encomiendas, qr, entrega, ia, incidentes. */
import { ms3 } from './http';
import {
  AnalizarFotoOut,
  EncomiendaOut,
  EntregaOut,
  EscaneoResult,
  IncidenteZonaOut,
  NotificacionOut,
  RutaOut,
  SucursalOut,
  TipoIncidente,
  TrackingOut,
} from '../types/ms3';

/** Archivo local para subir por multipart (uri del sistema de archivos). */
export interface LocalFile {
  uri: string;
  name: string;
  type: string;
}

/** GET /rutas?asesor_id={sub} — rutas (con encomiendas) del asesor. */
export async function getRutasDeAsesor(asesorId: string): Promise<RutaOut[]> {
  const { data } = await ms3.get<RutaOut[]>('/rutas', { params: { asesor_id: asesorId } });
  return data;
}

/** GET /rutas/{id} */
export async function getRuta(id: number): Promise<RutaOut> {
  const { data } = await ms3.get<RutaOut>(`/rutas/${id}`);
  return data;
}

/** GET /encomiendas/{tracking} — detalle (costo, distancia, riesgo, cliente). */
export async function getEncomienda(tracking: string): Promise<EncomiendaOut> {
  const { data } = await ms3.get<EncomiendaOut>(`/encomiendas/${tracking}`);
  return data;
}

/** GET /encomiendas/{tracking}/tracking — historial de estados (timeline). */
export async function getTracking(tracking: string): Promise<TrackingOut> {
  const { data } = await ms3.get<TrackingOut>(`/encomiendas/${tracking}/tracking`);
  return data;
}

/** POST /escaneo-qr — valida el paquete (EN_TRANSITO -> EN_REPARTO). */
export async function escanearQR(trackingCode: string): Promise<EscaneoResult> {
  const { data } = await ms3.post<EscaneoResult>('/escaneo-qr', { tracking_code: trackingCode });
  return data;
}

/** POST /entregas (multipart) — confirma entrega con foto + GPS -> ENTREGADO. */
export async function confirmarEntrega(params: {
  file: LocalFile;
  tracking: string;
  gpsLat?: number | null;
  gpsLng?: number | null;
  qrValidado: boolean;
}): Promise<EntregaOut> {
  const form = new FormData();
  // RN espera { uri, name, type } como "any" en FormData.
  form.append('file', {
    uri: params.file.uri,
    name: params.file.name,
    type: params.file.type,
  } as unknown as Blob);
  form.append('tracking', params.tracking);
  if (params.gpsLat != null) form.append('gps_lat', String(params.gpsLat));
  if (params.gpsLng != null) form.append('gps_lng', String(params.gpsLng));
  form.append('qr_validado', String(params.qrValidado));

  const { data } = await ms3.post<EntregaOut>('/entregas', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

/** POST /ia/analizar-foto (multipart) — clasifica daño del paquete. */
export async function analizarFoto(file: LocalFile, tracking?: string): Promise<AnalizarFotoOut> {
  const form = new FormData();
  form.append('file', {
    uri: file.uri,
    name: file.name,
    type: file.type,
  } as unknown as Blob);
  if (tracking) form.append('tracking', tracking);

  const { data } = await ms3.post<AnalizarFotoOut>('/ia/analizar-foto', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

/** POST /incidentes — reporta incidente de zona con GPS (alimenta el K-Means). */
export async function reportarIncidente(params: {
  tipo: TipoIncidente;
  gpsLat: number;
  gpsLng: number;
  descripcion?: string;
  trackingRef?: string;
  hora?: number;
}): Promise<IncidenteZonaOut> {
  const { data } = await ms3.post<IncidenteZonaOut>('/incidentes', {
    tipo: params.tipo,
    gps_lat: params.gpsLat,
    gps_lng: params.gpsLng,
    descripcion: params.descripcion,
    tracking_ref: params.trackingRef,
    hora: params.hora,
  });
  return data;
}

/** GET /sucursales — nodos de la red con GPS (para el mapa). */
export async function getSucursales(): Promise<SucursalOut[]> {
  const { data } = await ms3.get<SucursalOut[]>('/sucursales');
  return data;
}

/** GET /notificaciones — mis notificaciones (por sub o rol). */
export async function getNotificaciones(soloNoLeidas = false): Promise<NotificacionOut[]> {
  const { data } = await ms3.get<NotificacionOut[]>('/notificaciones', {
    params: soloNoLeidas ? { solo_no_leidas: true } : undefined,
  });
  return data;
}

/** GET /notificaciones/contador — nº de no leídas (para el badge). */
export async function getContadorNotificaciones(): Promise<number> {
  const { data } = await ms3.get<{ no_leidas: number }>('/notificaciones/contador');
  return data.no_leidas;
}

/** POST /notificaciones/{id}/leer — marca una como leída. */
export async function marcarNotificacionLeida(id: number): Promise<void> {
  await ms3.post(`/notificaciones/${id}/leer`);
}

/** POST /notificaciones/leer-todas — marca todas como leídas. */
export async function marcarTodasLeidas(): Promise<void> {
  await ms3.post('/notificaciones/leer-todas');
}

/** POST /notificaciones/registrar-token — registra el token FCM del dispositivo. */
export async function registrarTokenPush(token: string, plataforma?: string): Promise<void> {
  await ms3.post('/notificaciones/registrar-token', { token, plataforma });
}
