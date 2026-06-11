/** Tipos que reflejan los contratos REST reales del MS3 (operativo). */

export type EstadoEncomienda =
  | 'REGISTRADO'
  | 'EN_TRANSITO'
  | 'EN_REPARTO'
  | 'ENTREGADO'
  | 'RETRASADO'
  | 'CON_INCIDENCIA';

export type Riesgo = 'BAJO' | 'MEDIO' | 'ALTO';

export type EstadoRuta = 'PENDIENTE' | 'EN_CURSO' | 'COMPLETADA';

/** Encomienda resumida dentro de una ruta. */
export interface EncomiendaResumen {
  id: number;
  tracking_code: string;
  estado: EstadoEncomienda;
  destino: string | null;
}

/** GET /rutas?asesor_id= -> RutaOut[] */
export interface RutaOut {
  id: number;
  asesor_id: string;
  zona_ref: string | null;
  fecha: string | null;
  estado: EstadoRuta;
  created_at: string;
  encomiendas: EncomiendaResumen[];
}

/** GET /encomiendas/{tracking} -> EncomiendaOut */
export interface EncomiendaOut {
  id: number;
  tracking_code: string;
  cliente_id: string | null;
  cliente_nombre: string | null;
  cliente_direccion: string | null;
  origen: string | null;
  destino: string | null;
  peso: number | null;
  servicio_ref: string | null;
  zona_ref: string | null;
  sucursal_origen_id: number | null;
  sucursal_destino_id: number | null;
  distancia: number | null;
  estado: EstadoEncomienda;
  costo: number | null;
  riesgo_retraso: Riesgo | null;
  created_at: string;
}

/** Un punto del historial de estados. */
export interface EstadoHistorial {
  estado: EstadoEncomienda;
  fecha: string;
  ubicacion: string | null;
  gps_lat: number | null;
  gps_lng: number | null;
}

/** GET /encomiendas/{tracking}/tracking -> TrackingOut */
export interface TrackingOut {
  tracking_code: string;
  estado: EstadoEncomienda;
  historial: EstadoHistorial[];
}

/** POST /escaneo-qr -> EscaneoResult */
export interface EscaneoResult {
  valido: boolean;
  tracking_code: string;
  estado: EstadoEncomienda;
  mensaje: string;
}

/** POST /entregas -> EntregaOut */
export interface EntregaOut {
  id: number;
  encomienda_id: number;
  asesor_id: string | null;
  foto_url: string | null;
  gps_lat: number | null;
  gps_lng: number | null;
  qr_validado: boolean;
  fecha: string;
}

export type ClaseIA = 'SIN_DAÑO' | 'POSIBLE_DAÑO' | 'ETIQUETA_ILEGIBLE';

/** Etiqueta cruda devuelta por el modelo externo (lo que "vio" la IA). */
export interface EtiquetaIA {
  label: string;
  score: number;
}

/** POST /ia/analizar-foto -> AnalizarFotoOut */
export interface AnalizarFotoOut {
  clase: ClaseIA;
  confianza: number;
  probabilidades: Record<string, number>;
  incidencia_creada: boolean;
  tracking: string | null;
  fuente?: string; // HUGGINGFACE | LOCAL
  etiquetas?: EtiquetaIA[];
}

export type TipoIncidente =
  | 'BLOQUEO'
  | 'TRAFICO'
  | 'SOCIAL'
  | 'ACCIDENTE'
  | 'CLIMA'
  | 'OTRO';

/** POST /incidentes -> IncidenteZonaOut */
export interface IncidenteZonaOut {
  id: number;
  tracking_ref: string | null;
  tipo: TipoIncidente;
  descripcion: string | null;
  gps_lat: number;
  gps_lng: number;
  dia_semana: number;
  hora: number | null;
  zona_metrica_id: number | null;
  asesor_id: string | null;
  fecha: string;
}

/** GET /notificaciones -> NotificacionOut[] */
export interface NotificacionOut {
  id: number;
  tipo: string;
  titulo: string;
  cuerpo: string | null;
  data_json: string | null;
  leida: boolean;
  created_at: string;
  read_at: string | null;
}

/** GET /sucursales -> SucursalOut[] */
export interface SucursalOut {
  id: number;
  nombre: string;
  departamento: string;
  ciudad: string;
  direccion: string | null;
  gps_lat: number;
  gps_lng: number;
  activa: boolean;
  created_at: string;
}
