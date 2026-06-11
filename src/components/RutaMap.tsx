/**
 * Mapa de una ruta completa: todas las sucursales (paradas) + los tramos
 * origen->destino de cada envio + la posicion propia del asesor.
 * En Android usa Google Maps (provider explicito) con la API key de app.json.
 */
import React, { useEffect } from 'react';
import { Platform, StyleSheet } from 'react-native';
import MapView, { Marker, Polyline, Region, PROVIDER_GOOGLE } from 'react-native-maps';
import { SucursalOut } from '../types/ms3';
import { useLocation } from '../hooks/useLocation';
import { colors } from '../theme/theme';

const PROVIDER = Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined;

const REGION_DEFECTO: Region = {
  latitude: -17.0,
  longitude: -64.5,
  latitudeDelta: 6,
  longitudeDelta: 6,
};

export interface Tramo {
  origen: SucursalOut;
  destino: SucursalOut;
}

export function RutaMap({
  sucursales,
  tramos,
  height = 260,
}: {
  sucursales: SucursalOut[]; // paradas unicas a marcar
  tramos: Tramo[]; // segmentos origen->destino a dibujar
  height?: number;
}) {
  const { coords, getCurrent } = useLocation();

  useEffect(() => {
    void getCurrent();
  }, [getCurrent]);

  const region: Region = sucursales.length
    ? regionDe(sucursales)
    : coords
      ? { latitude: coords.lat, longitude: coords.lng, latitudeDelta: 0.1, longitudeDelta: 0.1 }
      : REGION_DEFECTO;

  return (
    <MapView provider={PROVIDER} style={[styles.map, { height }]} initialRegion={region}>
      {sucursales.map((s) => (
        <Marker
          key={s.id}
          coordinate={{ latitude: s.gps_lat, longitude: s.gps_lng }}
          title={s.nombre}
          description={s.ciudad}
          pinColor={colors.accent}
        />
      ))}

      {coords && (
        <Marker
          coordinate={{ latitude: coords.lat, longitude: coords.lng }}
          title="Mi posicion"
          pinColor={colors.ok}
        />
      )}

      {tramos.map((t, i) => (
        <Polyline
          key={`${t.origen.id}-${t.destino.id}-${i}`}
          coordinates={[
            { latitude: t.origen.gps_lat, longitude: t.origen.gps_lng },
            { latitude: t.destino.gps_lat, longitude: t.destino.gps_lng },
          ]}
          strokeColor={colors.accent}
          strokeWidth={3}
        />
      ))}
    </MapView>
  );
}

function regionDe(puntos: SucursalOut[]): Region {
  const lats = puntos.map((p) => p.gps_lat);
  const lngs = puntos.map((p) => p.gps_lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max(0.1, (maxLat - minLat) * 1.5),
    longitudeDelta: Math.max(0.1, (maxLng - minLng) * 1.5),
  };
}

const styles = StyleSheet.create({
  map: { width: '100%' },
});
