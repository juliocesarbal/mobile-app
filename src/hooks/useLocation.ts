/** Hook para obtener la ubicacion GPS actual (expo-location). */
import { useCallback, useState } from 'react';
import * as Location from 'expo-location';

export interface Coords {
  lat: number;
  lng: number;
}

export function useLocation() {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Pide permiso y obtiene la posicion actual. Devuelve null si falla. */
  const getCurrent = useCallback(async (): Promise<Coords | null> => {
    setLoading(true);
    setError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Permiso de ubicacion denegado');
        return null;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setCoords(c);
      return c;
    } catch (e) {
      setError('No se pudo obtener la ubicacion');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { coords, loading, error, getCurrent };
}
