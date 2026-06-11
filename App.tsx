import React, { useEffect } from 'react';
import { Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/store/AuthContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { initPush } from './src/services/pushService';

export default function App() {
  // Inicializa FCM (permiso + token + handler de primer plano). No bloquea la UI.
  // Con la app ABIERTA, FCM no muestra banner solo: lo avisamos con un Alert.
  useEffect(() => {
    void initPush((title, body) => {
      Alert.alert(title ?? 'Notificación', body ?? '');
    });
  }, []);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
