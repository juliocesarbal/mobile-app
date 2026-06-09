# App Móvil — Repartidor (React Native)

> Aplicación móvil del repartidor (rol **Asesor**) del Sistema de Courier Inteligente (Grupo #11).
> README general del proyecto en la [raíz](../README.md).

| | |
|---|---|
| **Stack** | React Native + TypeScript |
| **Plataformas** | Android / iOS |
| **Usuario** | Repartidor / Asesor |
| **Consume** | MS1 (login, GraphQL), MS3 (operación, REST), FCM (push) |

---

## 1. Responsabilidad

La app **no** reemplaza al sistema web. Su objetivo es que el repartidor ejecute las **acciones físicas** del proceso de entrega en campo, aprovechando los recursos nativos del dispositivo.

---

## 2. Pantallas / funciones

| Función móvil | Uso |
|---|---|
| **Login** | El repartidor inicia sesión y recibe su token |
| **Ruta asignada** | Lista de envíos asignados al repartidor |
| **Detalle de envío** | Destinatario, dirección, estado y código de tracking |
| **Escaneo QR** | Lee el código de guía para validar el paquete correcto |
| **Foto de evidencia** | Captura foto del paquete o del comprobante de entrega |
| **GPS de entrega** | Captura coordenadas al confirmar la entrega |
| **Notificaciones push** | Avisos de nuevas rutas, retrasos o incidencias |

---

## 3. Recursos nativos del dispositivo

Cumple el requisito de aprovechar **≥3 recursos nativos**:

| Recurso | Librería sugerida | Uso |
|---|---|---|
| **Cámara** | `react-native-vision-camera` | Escaneo de QR + captura de evidencia fotográfica |
| **GPS** | `expo-location` / `react-native-geolocation-service` | Coordenadas de recogida, tránsito y entrega |
| **Notificaciones push** | `@react-native-firebase/messaging` (FCM) | Ruta asignada, retraso, incidencia (incluso en segundo plano) |
| **QR** | escáner sobre la cámara | Validación instantánea de identidad del paquete |

---

## 4. Casos de uso que cubre

| CU | Rol en la app |
|---|---|
| CU-01 Iniciar sesión | Login del asesor (→ MS1) |
| CU-07 Consultar tracking | Ver estado de envíos asignados (→ MS3) |
| CU-09 Escanear QR | Validar paquete físico (→ MS3) |
| CU-10 Confirmar entrega con foto y GPS | Evidencia + geolocalización (→ MS3 + MS2) |
| CU-11 Analizar foto con IA | Subir foto para clasificación (→ MS3) |

---

## 5. Stack técnico

| Tecnología | Uso |
|---|---|
| React Native + TypeScript | App multiplataforma (única base de código) |
| React Navigation | Navegación entre pantallas |
| react-native-vision-camera | Cámara + escaneo QR |
| expo-location | Geolocalización GPS |
| @react-native-firebase/messaging | Notificaciones push FCM |
| axios / fetch | Llamadas REST a MS3 y GraphQL a MS1 (login) |
| AsyncStorage | Almacenamiento del JWT |

---

## 6. Estructura del proyecto

```
src/
├── App.tsx
├── navigation/            # stack/tab navigators
├── screens/
│   ├── LoginScreen.tsx
│   ├── RutaAsignadaScreen.tsx
│   ├── DetalleEnvioScreen.tsx
│   ├── EscaneoQRScreen.tsx
│   └── ConfirmarEntregaScreen.tsx
├── services/
│   ├── authService.ts     # login → MS1 (GraphQL sobre HTTP)
│   ├── ms3Client.ts       # REST → MS3 (tracking, qr, entrega, IA)
│   └── pushService.ts     # registro de token FCM
├── hooks/                 # useCamera, useLocation, useAuth
├── store/                 # estado (token, ruta, envío actual)
└── config/                # env, endpoints
```

---

## 7. Autenticación

- **Login (CU-01):** la app envía credenciales a **MS1** (mutation GraphQL sobre HTTP) y recibe el **JWT** + `rol`.
- El token se guarda en **AsyncStorage** y se adjunta como `Authorization: Bearer <token>` en todas las llamadas REST a **MS3**.
- Solo usuarios con rol **ASESOR** operan la app.
- Token expirado → vuelve a la pantalla de login.

---

## 8. Flujo principal — Entrega móvil (CU-10)

```
1. Repartidor recibe notificación push (FCM) de ruta asignada
2. Abre la app → ve sus entregas (GET /api/ops/encomiendas?asesor)
3. Escanea el QR del paquete (cámara) → POST /api/ops/escaneo-qr   (valida vs envío)
4. Toma foto de evidencia (cámara) + captura GPS (expo-location)
5. Confirma entrega → POST /api/ops/entregas  (foto + GPS + estado ENTREGADO)
        ├─ MS3 actualiza estado a ENTREGADO
        ├─ MS3 → MS2 almacena la foto en S3 + bitácora DynamoDB
        └─ MS3 registra ENTREGA_CONFIRMADA en blockchain
```

Excepciones: QR no legible → ingreso manual del código; GPS no disponible → confirmación manual con advertencia; foto no capturada → reintentar.

---

## 9. Variables de entorno / configuración

```env
API_GATEWAY_URL=https://<gateway-host>
MS1_GRAPHQL_URL=https://<gateway-host>/graphql     # login
MS3_REST_URL=https://<gateway-host>/api/ops        # operación
# Firebase: google-services.json (Android) / GoogleService-Info.plist (iOS)
```

---

## 10. Setup local

```bash
npm install
# Android
npx react-native run-android
# iOS (macOS)
cd ios && pod install && cd .. && npx react-native run-ios
```

Requisitos: Node 18+, entorno React Native (Android Studio / Xcode), proyecto Firebase para FCM, backend MS1/MS3 accesible.

---

## 11. Despliegue

- **Android:** `./gradlew assembleRelease` → APK/AAB.
- **iOS:** build de release en Xcode.
- Configurar Firebase (FCM) con los archivos de credenciales por plataforma.
- Apuntar `API_GATEWAY_URL` al entorno desplegado.
