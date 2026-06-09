# App Móvil — Repartidor (React Native)

> Aplicación móvil del repartidor (rol **Asesor**) del Sistema de Courier Inteligente (Grupo #11).
> README general del proyecto en la [raíz](../README.md).

| | |
|---|---|
| **Stack** | React Native + TypeScript (Expo dev build) |
| **Plataformas** | Android / iOS |
| **Usuario** | Repartidor / Asesor (rol `ASESOR`) |
| **Consume** | MS1 (login GraphQL) + MS3 (operación REST) — **todo vía API Gateway** |
| **Estado** | 🟡 Backend listo (MS3). App móvil **por construir** (solo este contexto) |

---

## 1. Responsabilidad

La app **no** reemplaza al panel web. Su objetivo es que el repartidor ejecute las **acciones físicas** de la entrega en campo, aprovechando los recursos nativos del dispositivo, y que **vea su información** (rutas, envíos, costo, distancia, riesgo, estado) de forma clara.

> El panel web (Angular) es para gestión (admin); la app móvil es para operación de campo (asesor).

---

## 2. Estado actual del proyecto (importante)

| Pieza | Estado |
|---|---|
| **MS3 REST** (encomiendas, rutas, QR, entregas, IA, incidentes, blockchain) | ✅ Implementado y verificado |
| **MS1 login** (JWT RS256, rol ASESOR) | ✅ Implementado |
| **API Gateway** (Express :8090 / nginx prod) | ✅ Implementado |
| **App móvil (este componente)** | ⏳ **Sin código** — definido en este contexto |
| **FCM push** (sender en MS3 + Firebase) | ⏳ Pendiente en backend |
| **Usuario ASESOR + ruta de demo** | ⏳ Falta sembrar (MS1 solo trae `admin` ADMIN; las rutas MS3 no están sembradas) |

> Para correr la app de punta a punta hace falta: (1) crear un **usuario rol ASESOR** en MS1, y (2) **asignarle una ruta** en MS3 (`POST /api/ops/rutas`) con encomiendas. Hoy las encomiendas sembradas no están asignadas a ninguna ruta.

---

## 3. Pantallas / funciones

| Pantalla | Función | Backend |
|---|---|---|
| **Login** | Inicia sesión, guarda el token | MS1 (GraphQL) |
| **Inicio / Dashboard** | KPIs del día: pendientes, en reparto, entregadas, con incidencia + ruta activa | MS3 |
| **Mi ruta** | Lista de envíos asignados al repartidor (de su ruta) | MS3 `GET /rutas?asesor_id=` |
| **Detalle de envío** | Cliente, origen→destino, **costo (Bs)**, **distancia (km)**, **riesgo**, estado, timeline | MS3 |
| **Escaneo QR** | Lee el código de guía y valida el paquete correcto | MS3 `escaneo-qr` |
| **Confirmar entrega** | Foto de evidencia + GPS → estado `ENTREGADO` | MS3 `entregas` |
| **Analizar foto (IA)** | Sube foto del paquete → clasifica daño | MS3 `ia/analizar-foto` |
| **Reportar incidente** | Bloqueo / tráfico / social… con GPS (alimenta el K-Means) | MS3 `incidentes` |
| **Notificaciones** | Avisos de ruta, retraso, incidencia (cuando FCM esté) | FCM (pendiente) |

---

## 4. Recursos nativos del dispositivo

Cumple el requisito de **≥3 recursos nativos**:

| Recurso | Librería sugerida | Uso |
|---|---|---|
| **Cámara** | `react-native-vision-camera` (+ code scanner) | Escaneo de QR + captura de evidencia/daño |
| **GPS** | `expo-location` | Coordenadas de entrega y de los incidentes reportados |
| **Notificaciones push** | `@react-native-firebase/messaging` (FCM) | Ruta asignada, retraso, incidencia (2º plano) |
| **Mapa** (opcional) | `react-native-maps` | Ubicar sucursal origen/destino + posición propia |

---

## 5. Casos de uso que cubre

| CU | Rol en la app |
|---|---|
| CU-01 Iniciar sesión | Login del asesor (→ MS1) |
| CU-08 Asignar ruta | **Consume** la ruta asignada (la asigna el admin desde la web) |
| CU-07 Consultar tracking | Ver estado + timeline de sus envíos (→ MS3) |
| CU-09 Escanear QR | Validar paquete físico (→ MS3) |
| CU-10 Confirmar entrega con foto y GPS | Evidencia + geolocalización (→ MS3 + MS2 + blockchain) |
| CU-11 Analizar foto con IA | Subir foto para clasificación de daño (→ MS3) |
| CU-13 (refuerzo) Reportar incidente | Bloqueo/tráfico/clima con GPS → alimenta el clustering de zonas (→ MS3) |

---

## 6. Stack técnico

| Tecnología | Uso |
|---|---|
| React Native + TypeScript | App multiplataforma (una sola base de código) |
| React Navigation | Navegación (stack + tabs) |
| react-native-vision-camera | Cámara + escaneo QR |
| expo-location | Geolocalización GPS |
| @react-native-firebase/messaging | Push FCM |
| axios / fetch | REST a MS3 + GraphQL a MS1 (login) |
| AsyncStorage | Almacenamiento del JWT |

---

## 7. Estructura del proyecto (propuesta)

```
src/
├── App.tsx
├── navigation/                 # stack + bottom tabs (Inicio, Ruta, Perfil)
├── screens/
│   ├── LoginScreen.tsx
│   ├── DashboardScreen.tsx     # KPIs + ruta activa (visualización)
│   ├── MiRutaScreen.tsx        # lista de envíos asignados
│   ├── DetalleEnvioScreen.tsx  # datos + costo/distancia/riesgo + timeline
│   ├── EscaneoQRScreen.tsx
│   ├── ConfirmarEntregaScreen.tsx
│   ├── AnalizarFotoScreen.tsx
│   └── ReportarIncidenteScreen.tsx
├── services/
│   ├── authService.ts          # login → MS1 (GraphQL sobre HTTP)
│   ├── ms3Client.ts            # REST → MS3 (rutas, encomiendas, qr, entrega, ia, incidentes)
│   └── pushService.ts          # registro de token FCM
├── components/                 # EstadoBadge, RiesgoBadge, Timeline, KpiCard
├── hooks/                      # useCamera, useLocation, useAuth
├── store/                      # token, ruta, envío actual
└── config/                     # env, endpoints (gateway)
```

---

## 8. Comunicación con el backend

Todo entra por el **API Gateway** (host único). En desarrollo se puede apuntar directo a cada MS.

| Acción | Método | Ruta (vía gateway) | Rol | Notas |
|---|---|---|---|---|
| Login | `POST` | `/graphql` (mutation `login`) | — | MS1 → `{ token, rol }` |
| Mi ruta (envíos asignados) | `GET` | `/api/ops/rutas?asesor_id={sub}` | ASESOR | `RutaOut` con `encomiendas[]` |
| Detalle de ruta | `GET` | `/api/ops/rutas/{id}` | auth | |
| Detalle de envío | `GET` | `/api/ops/encomiendas/{tracking}` | auth | **costo, distancia, riesgo_retraso**, cliente, origen/destino |
| Timeline (historial) | `GET` | `/api/ops/encomiendas/{tracking}/tracking` | auth | lista de estados con fecha/ubicación |
| Escanear QR | `POST` | `/api/ops/escaneo-qr` | ASESOR | `{ tracking_code }` → `EN_TRANSITO→EN_REPARTO` |
| Confirmar entrega | `POST` | `/api/ops/entregas` (multipart) | ASESOR | `file,tracking,gps_lat,gps_lng,qr_validado` → `ENTREGADO` |
| Analizar foto (IA) | `POST` | `/api/ops/ia/analizar-foto` (multipart) | ADMIN/ASESOR | `file,tracking?` → clase de daño |
| Reportar incidente | `POST` | `/api/ops/incidentes` | ASESOR/ADMIN | `{ tipo, gps_lat, gps_lng, descripcion?, tracking_ref?, hora? }` |
| Sucursales (red) | `GET` | `/api/ops/sucursales` | auth | nodos con GPS (mapa) |
| Eventos blockchain | `GET` | `/api/ops/blockchain/eventos?tracking=` | auth | tx en Sepolia |

> **`asesor_id` = claim `sub` del JWT.** El MS3 también lo deduce del token en QR/entrega (no se confía en el cliente). No existe `GET /encomiendas?asesor`: el vínculo asesor→envíos es la **ruta** (`rutas` ya trae las encomiendas).

---

## 9. Contratos REST que consume (shapes reales del MS3)

```jsonc
// GET /api/ops/rutas?asesor_id=3   -> RutaOut[]
// estado de ruta: PENDIENTE | EN_CURSO | COMPLETADA
{ "id": 1, "asesor_id": "3", "zona_ref": null, "fecha": null, "estado": "PENDIENTE",
  "created_at": "...", "encomiendas": [ { "id": 12, "tracking_code": "ENV-A7ED48",
  "estado": "EN_TRANSITO", "destino": "Cochabamba" } ] }

// GET /api/ops/encomiendas/{tracking}  -> EncomiendaOut
{ "tracking_code": "ENV-A7ED48", "cliente_nombre": "Banco Mercantil",
  "origen": "Santa Cruz de la Sierra", "destino": "Cochabamba",
  "sucursal_origen_id": 1, "sucursal_destino_id": 5, "distancia": 473.2,
  "costo": 92.5, "riesgo_retraso": "MEDIO", "estado": "EN_TRANSITO", ... }

// POST /api/ops/escaneo-qr  { "tracking_code": "ENV-A7ED48" }  -> EscaneoResult
{ "valido": true, "tracking_code": "ENV-A7ED48", "estado": "EN_REPARTO",
  "mensaje": "Paquete validado" }

// POST /api/ops/entregas (multipart: file, tracking, gps_lat, gps_lng, qr_validado) -> EntregaOut
{ "id": 5, "encomienda_id": 12, "asesor_id": "3", "foto_url": "evidencias/...",
  "gps_lat": -17.39, "gps_lng": -66.15, "qr_validado": true, "fecha": "..." }

// POST /api/ops/ia/analizar-foto (multipart: file, tracking?) -> AnalizarFotoOut
{ "clase": "POSIBLE_DAÑO", "confianza": 0.87,
  "probabilidades": { "SIN_DAÑO": 0.1, "POSIBLE_DAÑO": 0.87, "ETIQUETA_ILEGIBLE": 0.03 },
  "incidencia_creada": true, "tracking": "ENV-A7ED48" }

// POST /api/ops/incidentes  { tipo, gps_lat, gps_lng, descripcion?, tracking_ref?, hora? } -> IncidenteZonaOut
// tipo: BLOQUEO | TRAFICO | SOCIAL | ACCIDENTE | CLIMA | OTRO
```

---

## 10. Autenticación

- **Login (CU-01):** la app envía credenciales a **MS1** (mutation GraphQL sobre HTTP, vía gateway) y recibe **JWT (RS256)** + `rol`.
- El token se guarda en **AsyncStorage** y se adjunta como `Authorization: Bearer <token>` en todas las llamadas REST a **MS3**.
- Solo usuarios con rol **ASESOR** operan la app (QR y entrega son exclusivos de ASESOR; IA e incidentes admiten ASESOR/ADMIN).
- El MS3 es *resource server*: valida la firma con la **clave pública de MS1** y autoriza por rol. Token expirado → vuelve a Login.

---

## 11. Flujo principal — Entrega móvil (CU-10)

```
1. (push FCM) "Tienes una ruta asignada"   [cuando FCM esté listo]
2. Login → Dashboard: KPIs del día + ruta activa
3. Mi ruta → GET /api/ops/rutas?asesor_id={sub}  (lista de envíos)
4. Tap envío → GET /api/ops/encomiendas/{tracking}  (costo, distancia, riesgo, timeline)
5. Escanea QR → POST /api/ops/escaneo-qr   (valida; EN_TRANSITO → EN_REPARTO)
6. Foto de evidencia (cámara) + GPS (expo-location)
7. Confirmar → POST /api/ops/entregas  (multipart)
        ├─ MS3 estado → ENTREGADO
        ├─ MS3 → MS2 guarda la foto en S3 + bitácora DynamoDB
        └─ MS3 registra ENTREGA_CONFIRMADA en blockchain (Sepolia)
8. (opcional) Reportar incidente si hubo bloqueo/daño → POST /api/ops/incidentes / /ia/analizar-foto
```

Excepciones: QR no legible → ingreso manual del código; GPS no disponible → confirmación manual con aviso; foto no capturada → reintentar; MS2 caído → la entrega igual se registra sin foto (best-effort).

---

## 12. Visualización de información (lo que el repartidor "ve")

El énfasis no es solo ejecutar acciones, sino **mostrar datos** de forma legible:

- **Dashboard (Inicio):** tarjetas KPI del día — *Pendientes*, *En reparto*, *Entregadas*, *Con incidencia* — calculadas de las encomiendas de su ruta (cuenta por `estado`). Más una tarjeta de **ruta activa** (zona / nº de paradas).
- **Lista "Mi ruta":** cada envío como tarjeta con **badge de estado** (color por estado), **badge de riesgo** (BAJO verde / MEDIO ámbar / ALTO rojo, texto oscuro legible), **costo en Bs** y **distancia en km**.
- **Detalle de envío:** cliente, origen → destino (ciudades/sucursales), costo, distancia, riesgo, y un **timeline vertical** del historial de estados (de `…/tracking`) con fecha y ubicación.
- **Mini-mapa (opcional):** sucursal origen/destino + posición GPS propia (`react-native-maps`).
- **Resultado IA:** barra de probabilidades por clase (SIN_DAÑO / POSIBLE_DAÑO / ETIQUETA_ILEGIBLE) + confianza.

> Reutilizar la convención de colores del panel web (badges de estado/riesgo) para consistencia visual. Cuidar el contraste: texto oscuro sobre cápsulas de color (mismo criterio aplicado en la web).

---

## 13. Variables de entorno / configuración

```env
# Producción: todo por el gateway
API_GATEWAY_URL=https://<gateway-host>
MS1_GRAPHQL_URL=https://<gateway-host>/graphql     # login
MS3_REST_URL=https://<gateway-host>/api/ops        # operación

# Desarrollo local (directo a cada MS, sin gateway)
# MS1_GRAPHQL_URL=http://10.0.2.2:3001/graphql     # 10.0.2.2 = host desde el emulador Android
# MS3_REST_URL=http://10.0.2.2:8000/api/ops
# Firebase: google-services.json (Android) / GoogleService-Info.plist (iOS)
```

> En el emulador Android, `localhost` del PC es `10.0.2.2`. En dispositivo físico, usar la IP LAN del PC.

---

## 14. Setup local

```bash
npm install
# Android
npx react-native run-android        # o: npx expo run:android (dev build)
# iOS (macOS)
cd ios && pod install && cd .. && npx react-native run-ios
```

Requisitos: Node 18+, entorno React Native (Android Studio / Xcode), proyecto Firebase para FCM, **MS1 + MS3 accesibles** (directo o vía gateway), y un **usuario ASESOR con ruta asignada** (ver §2).

---

## 15. Despliegue

- **Android:** `./gradlew assembleRelease` → APK/AAB (o EAS Build si Expo).
- **iOS:** build de release en Xcode (o EAS).
- Configurar Firebase (FCM) con los archivos de credenciales por plataforma.
- Apuntar `API_GATEWAY_URL` al entorno desplegado.

---

## 16. Pendientes para que la app funcione

1. **Sembrar un usuario ASESOR** en MS1 + **asignarle una ruta** (`POST /api/ops/rutas` con `asesor_id` y `encomienda_ids`).
2. **FCM:** sender en MS3 + proyecto Firebase (hoy las notificaciones no se emiten).
3. Construir la app (este contexto es la guía; aún no hay código en `mobile-app/`).
```
