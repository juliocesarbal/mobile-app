/** Bottom tabs: Inicio (dashboard), Mi ruta, Avisos, Perfil. */
import React, { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TabsParamList } from './types';
import { colors } from '../theme/theme';
import { DashboardScreen } from '../screens/DashboardScreen';
import { MiRutaScreen } from '../screens/MiRutaScreen';
import { NotificacionesScreen } from '../screens/NotificacionesScreen';
import { PerfilScreen } from '../screens/PerfilScreen';
import { getContadorNotificaciones } from '../services/ms3Client';
import { onPushReceived } from '../services/pushService';

const Tab = createBottomTabNavigator<TabsParamList>();

const ICONS: Record<keyof TabsParamList, string> = {
  Inicio: '◉', // ◉
  MiRuta: '⚑', // ⚑
  Avisos: '◔', // campana (placeholder)
  Perfil: '○', // ○
};

export function Tabs() {
  // Contador de no leídas para el badge de "Avisos" (poll suave).
  const [noLeidas, setNoLeidas] = useState(0);
  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const n = await getContadorNotificaciones();
        if (alive) setNoLeidas(n);
      } catch {
        // sin sesión / sin red: ignora
      }
    };
    void tick();
    const id = setInterval(tick, 30000);
    // Al llegar un push (app abierta), refresca el contador al instante.
    const unsub = onPushReceived(() => void tick());
    return () => {
      alive = false;
      clearInterval(id);
      unsub();
    };
  }, []);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.surface },
        headerTitleStyle: { color: colors.ink, fontWeight: '700' },
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line },
        tabBarIcon: ({ color, size }) => (
          <Text style={{ color, fontSize: size }}>{ICONS[route.name]}</Text>
        ),
      })}
    >
      <Tab.Screen name="Inicio" component={DashboardScreen} options={{ title: 'Inicio' }} />
      <Tab.Screen name="MiRuta" component={MiRutaScreen} options={{ title: 'Mi ruta' }} />
      <Tab.Screen
        name="Avisos"
        component={NotificacionesScreen}
        options={{ title: 'Avisos', tabBarBadge: noLeidas > 0 ? noLeidas : undefined }}
      />
      <Tab.Screen name="Perfil" component={PerfilScreen} options={{ title: 'Perfil' }} />
    </Tab.Navigator>
  );
}
