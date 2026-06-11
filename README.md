# App Móvil — Repartidor (Courier Inteligente)

App del repartidor (rol **ASESOR**) del Sistema de Courier Inteligente. Ejecuta las
acciones físicas de la entrega en campo (escaneo QR, foto + GPS, IA de daño,
incidentes) y muestra la información de las rutas/envíos asignados.

Consume **MS1** (login GraphQL) y **MS3** (operación REST), todo vía el **API Gateway**.

| | |
|---|---|
| **Stack** | Expo (SDK 56) + React Native + TypeScript |
| **Navegación** | React Navigation (stack + bottom tabs) |
| **Recursos nativos** | Cámara (expo-camera: QR + foto), GPS (expo-location), Push FCM (@react-native-firebase/messaging), Mapa (react-native-maps) |
| **Build** | Dev build / prebuild (no corre en Expo Go por Firebase + Maps) |

---

## Nota sobre la cámara (importante)

El contexto sugería `react-native-vision-camera`. Al montar el proyecto, la versión
publicada compatible con esta versión de React Native (Expo SDK 56 / RN 0.85) es
`vision-camera@5`, una **reescritura experimental** con una API distinta y sin la
API declarativa documentada (`useCodeScanner`, `<Camera photo />`). Para garantizar
que la app **compile y se pueda demostrar**, se usa **`expo-camera`** (`CameraView`),
que es un módulo nativo real, va sincronizado con el SDK y cubre **QR + captura de
foto**. Sigue cumpliendo el requisito de ≥3 recursos nativos. Si más adelante quieres
volver a vision-camera v4, se puede cambiar `CameraCapture.tsx` y `EscaneoQRScreen.tsx`.

---

## Requisitos

- Node 18+ (probado con Node 22).
- Android Studio (SDK + un emulador) o un dispositivo físico con depuración USB.
- JDK 17.
- **MS1 + MS3 accesibles** (directo o vía gateway) y un **usuario ASESOR con una ruta asignada** (ver §Pendientes).
- Para FCM: un proyecto Firebase con `google-services.json` (Android) / `GoogleService-Info.plist` (iOS).
- Para el mapa en Android: una **API key de Google Maps**.

---

## Configuración

### 1. Endpoints del backend

Por defecto, en desarrollo la app apunta al **gateway** en `http://10.0.2.2:8090`
(`10.0.2.2` = el `localhost` del PC visto desde el emulador Android).

Para cambiarlo, copia `.env.example` a `.env` y ajusta:

```env
EXPO_PUBLIC_API_GATEWAY_URL=http://10.0.2.2:8090
# o, en producción:
# EXPO_PUBLIC_API_GATEWAY_URL=https://tu-gateway-host
```

> En dispositivo físico, usa la IP LAN del PC (ej. `http://192.168.1.50:8090`).
> Los endpoints concretos se arman en [`src/config/env.ts`](src/config/env.ts).

### 2. Firebase (FCM)

Coloca en la raíz del proyecto:
- `google-services.json` (Android) — desde tu proyecto Firebase.
- `GoogleService-Info.plist` (iOS).

Están referenciados en [`app.json`](app.json) y son **necesarios para el `prebuild`/build**.
(Si aún no vas a usar push, puedes quitar temporalmente los plugins
`@react-native-firebase/*` de `app.json` y los archivos no harán falta.)

### 3. Google Maps (Android)

En [`app.json`](app.json), reemplaza `TU_GOOGLE_MAPS_API_KEY` por tu API key
(`expo.android.config.googleMaps.apiKey`).

---

## Correr la app

Como usa módulos nativos (Firebase, Maps), **no corre en Expo Go**: hay que generar
un dev build.

```bash
npm install

# Genera las carpetas nativas (android/ios) a partir de app.json
npx expo prebuild

# Android (emulador abierto o dispositivo conectado)
npx expo run:android

# iOS (solo macOS)
npx expo run:ios
```

En arranques posteriores, basta con `npx expo start --dev-client` y abrir el dev build.

---

## Estructura

```
src/
├── config/env.ts            # endpoints del gateway (MS1/MS3)
├── types/ms3.ts             # tipos de los contratos REST del MS3
├── theme/theme.ts           # paleta "editorial cálido" (igual que el panel web)
├── services/
│   ├── session.ts           # JWT en AsyncStorage (+ caché en memoria)
│   ├── http.ts              # axios MS3 (Bearer token, 401 -> logout)
│   ├── authService.ts       # login GraphQL -> MS1
│   ├── ms3Client.ts         # REST: rutas, encomiendas, qr, entrega, ia, incidentes
│   └── pushService.ts       # registro de token FCM + handlers
├── store/AuthContext.tsx    # sesión global del asesor
├── hooks/
│   ├── useLocation.ts       # GPS (expo-location)
│   └── useRutas.ts          # rutas del asesor + KPIs del día
├── components/              # ui, EstadoBadge, RiesgoBadge, KpiCard, Timeline, CameraCapture, EnvioMap
├── navigation/              # RootNavigator (stack) + Tabs (bottom)
└── screens/
    ├── LoginScreen.tsx
    ├── DashboardScreen.tsx       # KPIs + ruta activa + acciones rápidas
    ├── MiRutaScreen.tsx          # lista de envíos (badge estado/riesgo, costo, distancia)
    ├── DetalleEnvioScreen.tsx    # datos + timeline + mini-mapa
    ├── EscaneoQRScreen.tsx       # CU-09
    ├── ConfirmarEntregaScreen.tsx# CU-10 (foto + GPS)
    ├── AnalizarFotoScreen.tsx    # CU-11 (IA)
    ├── ReportarIncidenteScreen.tsx # CU-13
    └── PerfilScreen.tsx
```

---

## Casos de uso cubiertos

| CU | Pantalla | Backend |
|---|---|---|
| CU-01 Login | LoginScreen | MS1 (GraphQL) |
| CU-07 Tracking | Dashboard / MiRuta / DetalleEnvio | MS3 |
| CU-08 Ruta asignada | MiRuta (`GET /rutas?asesor_id={sub}`) | MS3 |
| CU-09 Escanear QR | EscaneoQR (`POST /escaneo-qr`) | MS3 |
| CU-10 Confirmar entrega | ConfirmarEntrega (`POST /entregas` multipart) | MS3 (+MS2+blockchain) |
| CU-11 Analizar foto IA | AnalizarFoto (`POST /ia/analizar-foto`) | MS3 |
| CU-13 Reportar incidente | ReportarIncidente (`POST /incidentes`) | MS3 |

> `asesor_id` = claim `sub` del JWT. El vínculo asesor→envíos es la **ruta**
> (el endpoint de rutas ya trae las encomiendas).

---

## Pendientes para una demo de punta a punta

1. **Sembrar un usuario rol ASESOR** en MS1 y **asignarle una ruta** en MS3
   (`POST /api/ops/rutas` con `asesor_id` = sub de ese asesor y `encomienda_ids`).
2. Agregar `google-services.json` + API key de Maps (arriba).
3. (Opcional) El sender de FCM en MS3 todavía está pendiente: el cableado del
   cliente ya está listo en `pushService.ts`; solo falta que el backend emita.
