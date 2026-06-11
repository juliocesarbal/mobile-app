/**
 * Mini-mapa del envio: sucursal origen/destino + posicion GPS propia.
 * En Android usa Google Maps (provider explicito) y requiere la API key de
 * app.json -> android.config.googleMaps (ya inyectada en el AndroidManifest).
 */
import React, { useEffect } from 'react';
import { Platform, StyleSheet } from 'react-native';
import MapView, { Marker, Polyline, Region, PROVIDER_GOOGLE } from 'react-native-maps';
import { SucursalOut } from '../types/ms3';
import { useLocation } from '../hooks/useLocation';
import { colors } from '../theme/theme';

// En Android forzamos Google Maps; en iOS se deja el proveedor por defecto (Apple).
const PROVIDER = Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined;

// Centro por defecto (Bolivia) si no hay puntos ni GPS todavia.
const REGION_DEFECTO: Region = {
  latitude: -17.0,
  longitude: -64.5,
  latitudeDelta: 6,
  longitudeDelta: 6,
};

export function EnvioMap({
  origen,
  destino,
}: {
  origen?: SucursalOut;
  destino?: SucursalOut;
}) {
  const { coords, getCurrent } = useLocation();

  useEffect(() => {
    void getCurrent();
  }, [getCurrent]);

  const puntos = [origen, destino].filter(Boolean) as SucursalOut[];

  // Region inicial: encuadra las sucursales; si no hay, usa el GPS o el centro por defecto.
  const region: Region = puntos.length
    ? regionDe(puntos)
    : coords
      ? { latitude: coords.lat, longitude: coords.lng, latitudeDelta: 0.05, longitudeDelta: 0.05 }
      : REGION_DEFECTO;

  return (
    <MapView provider={PROVIDER} style={styles.map} initialRegion={region}>
      {origen && (
        <Marker
          coordinate={{ latitude: origen.gps_lat, longitude: origen.gps_lng }}
          title={`Origen: ${origen.nombre}`}
          description={origen.ciudad}
          pinColor={colors.ink}
        />
      )}
      {destino && (
        <Marker
          coordinate={{ latitude: destino.gps_lat, longitude: destino.gps_lng }}
          title={`Destino: ${destino.nombre}`}
          description={destino.ciudad}
          pinColor={colors.accent}
        />
      )}
      {coords && (
        <Marker
          coordinate={{ latitude: coords.lat, longitude: coords.lng }}
          title="Mi posicion"
          pinColor={colors.ok}
        />
      )}
      {origen && destino && (
        <Polyline
          coordinates={[
            { latitude: origen.gps_lat, longitude: origen.gps_lng },
            { latitude: destino.gps_lat, longitude: destino.gps_lng },
          ]}
          strokeColor={colors.accent}
          strokeWidth={3}
        />
      )}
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
  const latitude = (minLat + maxLat) / 2;
  const longitude = (minLng + maxLng) / 2;
  const latitudeDelta = Math.max(0.05, (maxLat - minLat) * 1.6);
  const longitudeDelta = Math.max(0.05, (maxLng - minLng) * 1.6);
  return { latitude, longitude, latitudeDelta, longitudeDelta };
}

const styles = StyleSheet.create({
  map: { width: '100%', height: 220 },
});
