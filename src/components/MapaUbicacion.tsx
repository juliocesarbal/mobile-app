/**
 * Mapa para ELEGIR una ubicacion: marcador movible (arrastrable + tap para mover)
 * sobre Google Maps. Util para reportar un incidente en el punto exacto.
 */
import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import MapView, {
  Marker,
  MapPressEvent,
  MarkerDragStartEndEvent,
  Region,
  PROVIDER_GOOGLE,
} from 'react-native-maps';
import { colors } from '../theme/theme';

const PROVIDER = Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined;

const REGION_DEFECTO: Region = {
  latitude: -17.0,
  longitude: -64.5,
  latitudeDelta: 6,
  longitudeDelta: 6,
};

export function MapaUbicacion({
  lat,
  lng,
  onChange,
  height = 240,
}: {
  lat: number | null;
  lng: number | null;
  onChange: (lat: number, lng: number) => void;
  height?: number;
}) {
  const tienePunto = lat != null && lng != null;
  const region: Region = tienePunto
    ? { latitude: lat!, longitude: lng!, latitudeDelta: 0.02, longitudeDelta: 0.02 }
    : REGION_DEFECTO;

  const mover = (e: MapPressEvent | MarkerDragStartEndEvent) => {
    const c = e.nativeEvent.coordinate;
    onChange(c.latitude, c.longitude);
  };

  return (
    <MapView
      provider={PROVIDER}
      style={[styles.map, { height }]}
      region={region}
      onPress={mover}
    >
      {tienePunto && (
        <Marker
          coordinate={{ latitude: lat!, longitude: lng! }}
          draggable
          onDragEnd={mover}
          title="Aqui estoy"
          pinColor={colors.bad}
        />
      )}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: { width: '100%' },
});
