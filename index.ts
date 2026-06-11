import { registerRootComponent } from 'expo';

import App from './App';

// Handler de mensajes FCM en segundo plano: debe registrarse fuera de cualquier
// componente, antes de montar la app. Con guarda por si el modulo nativo no esta
// disponible (Expo Go o sin google-services.json).
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const messaging = require('@react-native-firebase/messaging').default;
  messaging().setBackgroundMessageHandler(async (remoteMessage: unknown) => {
    console.log('[push] mensaje en segundo plano:', remoteMessage);
  });
} catch {
  // Firebase messaging no disponible en este entorno; se ignora.
}

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
