/** Navegador raiz: Login si no hay sesion; si hay, tabs + pantallas de accion. */
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { useAuth } from '../store/AuthContext';
import { colors } from '../theme/theme';
import { Loading } from '../components/ui';
import { Tabs } from './Tabs';
import { LoginScreen } from '../screens/LoginScreen';
import { DetalleRutaScreen } from '../screens/DetalleRutaScreen';
import { DetalleEnvioScreen } from '../screens/DetalleEnvioScreen';
import { EscaneoQRScreen } from '../screens/EscaneoQRScreen';
import { ConfirmarEntregaScreen } from '../screens/ConfirmarEntregaScreen';
import { AnalizarFotoScreen } from '../screens/AnalizarFotoScreen';
import { ReportarIncidenteScreen } from '../screens/ReportarIncidenteScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const screenOptions = {
  headerStyle: { backgroundColor: colors.surface },
  headerTitleStyle: { color: colors.ink, fontWeight: '700' as const },
  headerTintColor: colors.ink,
  headerShadowVisible: false,
  contentStyle: { backgroundColor: colors.paper },
};

export function RootNavigator() {
  const { isAuthenticated, initializing } = useAuth();

  if (initializing) {
    return <Loading text="Cargando sesion..." />;
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? (
        <Stack.Navigator screenOptions={screenOptions}>
          <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
          <Stack.Screen
            name="DetalleRuta"
            component={DetalleRutaScreen}
            options={{ title: 'Detalle de ruta' }}
          />
          <Stack.Screen
            name="DetalleEnvio"
            component={DetalleEnvioScreen}
            options={{ title: 'Detalle de envio' }}
          />
          <Stack.Screen
            name="EscaneoQR"
            component={EscaneoQRScreen}
            options={{ title: 'Escanear QR' }}
          />
          <Stack.Screen
            name="ConfirmarEntrega"
            component={ConfirmarEntregaScreen}
            options={{ title: 'Confirmar entrega' }}
          />
          <Stack.Screen
            name="AnalizarFoto"
            component={AnalizarFotoScreen}
            options={{ title: 'Analizar foto (IA)' }}
          />
          <Stack.Screen
            name="ReportarIncidente"
            component={ReportarIncidenteScreen}
            options={{ title: 'Reportar incidente' }}
          />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator screenOptions={screenOptions}>
          <Stack.Screen name="Tabs" component={LoginScreen} options={{ headerShown: false }} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}
