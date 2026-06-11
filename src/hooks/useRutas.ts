/** Carga las rutas del asesor (con sus encomiendas) y deriva KPIs. */
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../store/AuthContext';
import { getRutasDeAsesor } from '../services/ms3Client';
import { errorMessage } from '../services/http';
import { EncomiendaResumen, RutaOut } from '../types/ms3';

export interface RutaKpis {
  pendientes: number;
  enReparto: number;
  entregadas: number;
  conIncidencia: number;
  total: number;
}

function calcularKpis(encomiendas: EncomiendaResumen[]): RutaKpis {
  const kpis: RutaKpis = { pendientes: 0, enReparto: 0, entregadas: 0, conIncidencia: 0, total: 0 };
  for (const e of encomiendas) {
    kpis.total++;
    switch (e.estado) {
      case 'EN_REPARTO':
        kpis.enReparto++;
        break;
      case 'ENTREGADO':
        kpis.entregadas++;
        break;
      case 'CON_INCIDENCIA':
      case 'RETRASADO':
        kpis.conIncidencia++;
        break;
      default: // REGISTRADO, EN_TRANSITO
        kpis.pendientes++;
    }
  }
  return kpis;
}

export function useRutas() {
  const { session } = useAuth();
  const asesorId = session?.sub ?? null;

  const [rutas, setRutas] = useState<RutaOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(
    async (isRefresh = false) => {
      if (!asesorId) {
        setError('No se pudo determinar el asesor (token sin "sub").');
        setLoading(false);
        return;
      }
      isRefresh ? setRefreshing(true) : setLoading(true);
      setError(null);
      try {
        const data = await getRutasDeAsesor(asesorId);
        setRutas(data);
      } catch (e) {
        setError(errorMessage(e, 'No se pudieron cargar las rutas'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [asesorId],
  );

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const encomiendas = rutas.flatMap((r) => r.encomiendas);
  const kpis = calcularKpis(encomiendas);
  // Ruta "activa": en curso o, en su defecto, la primera pendiente.
  const rutaActiva =
    rutas.find((r) => r.estado === 'EN_CURSO') ??
    rutas.find((r) => r.estado === 'PENDIENTE') ??
    rutas[0] ??
    null;

  return {
    rutas,
    encomiendas,
    kpis,
    rutaActiva,
    loading,
    refreshing,
    error,
    refresh: () => cargar(true),
    reload: () => cargar(false),
  };
}
