# SIMTELE-RISK

Plataforma web integrada para el análisis, simulación y cuantificación de riesgos operativos en sistemas de transporte por cable aéreo (contexto académico inspirado en Mi Teleférico, La Paz — parámetros sintéticos estrictamente educativos).

## 🔗 Enlaces del proyecto

| Recurso | Enlace |
|---|---|
| 🌐 **Aplicación en vivo (Front, Vercel)** | https://simtele-risk-proyecto-inf-373.vercel.app/ |
| 📖 **Documentación de la API (Swagger, Render)** | https://simtele-risk-proyecto-inf-373-backend.onrender.com/docs |
| ⚙️ **Repositorio del Backend (NestJS)** | https://github.com/Vidnewgen/simtele-risk-proyecto-inf-373-backend |

> El backend está en el plan gratuito de Render y se suspende tras un tiempo sin uso. La primera petición puede tardar cerca de un minuto en responder (también despierta la base de datos en Neon); después funciona con normalidad.

---

**Universidad:** Universidad Mayor de San Andrés (UMSA) — Carrera de Informática  
**Materia:** INF-373 — Métodos Numéricos  
**Docente:** Lic. Brígida Alexandra Carvajal Blanco  
**Gestión:** II / 2026  
**Integrantes:**
- Mamani Riveros Juan Vidal
- Alanoca Ojeda Lenz Abad

---

## Flujo de Trabajo y Estado del Repositorio (Git)

- **Rama activa de desarrollo (`develop`):** Todo el código fuente, arquitectura y avance continuo del proyecto se encuentra alojado y en desarrollo activo dentro de la rama `develop`. La rama `main` se reserva exclusivamente para versiones estables consolidadas al cierre de cada hito semanal.
- **Estado actual (Integración Front + Back + Despliegue):**
  - El **cálculo numérico ya no se hace en el navegador**: los 4 módulos se ejecutan en un **backend NestJS + TypeORM** y el front (Vue 3 + Vite + TypeScript) solo consume su API REST.
  - **Despliegue en producción:** front en **Vercel**, backend en **Render** y base de datos PostgreSQL gestionada en **Neon**. En desarrollo puede usarse PostgreSQL local con Docker.
  - Se **eliminaron** los motores locales, el historial en `localStorage` y la capa PostgREST. La fuente única de verdad es el backend.
  - Se reemplazaron las 4 pantallas monolíticas por una **arquitectura de pantallas por módulo**: un componente base reutilizable (`ModulePage`) + una configuración declarativa y una vista propia por módulo.
  - Se conservó el **diseño visual original** (cabecera oscura, pestañas, pastillas de escenario, tarjetas, métricas, tablas, conclusiones) en una hoja de estilos compartida.
  - Cada módulo tiene **3 escenarios** (`NORMAL`, `ESTRES`, `MAL_CONDICIONADO`), parámetros editables con los mismos límites que valida el backend, indicadores propios, gráficas, tabla de resultados por método, tabla de iteraciones, conclusiones numérica y del problema, y un **historial con Abrir / Relanzar / Eliminar**.
  - La **prueba de reproducibilidad** (Relanzar) recalcula en el backend la simulación guardada y compara métrica por métrica dentro de una tolerancia.
  - Manejo de errores unificado: mensajes de validación del backend en banner rojo, aviso claro cuando el backend está apagado o despertando, e indicador de conexión en la cabecera.

---

## Qué se hizo en el front (resumen de cambios)

### Creado
| Archivo | Función |
|---|---|
| `src/presentation/modules/module-config.ts` | Tipos `ModuleConfig`, `FieldDef` y `Kpi` que describen cada pantalla de forma declarativa. |
| `src/presentation/modules/module1.config.ts` … `module4.config.ts` | Título, ecuación del modelo, campos (agrupados, con límites `min`/`max` y `select`), gráficas y reglas de dependencia entre campos. |
| `src/presentation/composables/useModuleSimulation.ts` | Toda la lógica de conexión con el backend (cargar defaults, ejecutar, guardar, historial, abrir, relanzar, eliminar, errores y estados de carga). Compartida por los 4 módulos. |
| `src/presentation/components/ModulePage.vue` | Plantilla común de pantalla de módulo (cabecera, pestañas, escenarios, parámetros, resultados, historial). |
| `src/presentation/components/ParamForm.vue` | Formulario de parámetros dinámico y agrupado a partir de la configuración. |
| `src/presentation/components/KpiGrid.vue` | Tarjetas de indicadores con tono verde/rojo según el resultado. |
| `src/presentation/views/modules/Module1View.vue` … `Module4View.vue` | Una pantalla por módulo con sus indicadores propios. |
| `src/presentation/styles/module-theme.css` | Estilos originales unificados de las pantallas (módulos 1 a 4). |
| `env.d.ts` | Tipos de Vite (`import.meta.env`). |

### Modificado
| Archivo | Cambio |
|---|---|
| `vite.config.ts` | El proxy `/api` apunta al **backend NestJS** (`http://localhost:3001`) en lugar de PostgREST (solo aplica en desarrollo). |
| `src/infrastructure/api/http.client.ts` | Cliente HTTP único: usa `VITE_API_URL` como base y da mensajes claros ante backend caído o despertando, errores de validación (400) y no encontrado (404). |
| `src/infrastructure/api/simtele.api.adapter.ts` | Adaptador del puerto `SimteleApiPort` usando el cliente HTTP único. |
| `src/domain/models/api.types.ts` | Contratos del backend (`SimulationResult`, `MethodRun`, `RerunResult`, etc.). |
| `src/presentation/utils/chart-builders.ts` | Constructores de gráficas por módulo exportados individualmente. |
| `src/presentation/router/index.ts` | Rutas `/modulo-1` … `/modulo-4` hacia las nuevas vistas, con historial por hash (`createWebHashHistory`). |
| `tsconfig.app.json` | Alias `@/*` → `./src/*`. |

### Eliminado
- Vistas monolíticas `module1.vue` … `module4.vue`, `ModuleServerView.vue` y `NumericalChart.vue`.
- Adaptadores PostgREST (`module-run.postgrest.adapter.ts`, `module2.postgrest.adapter.ts`) y el adaptador mock.
- Motores locales (`application/services/*`), casos de uso por módulo, puertos por módulo y la carpeta `application/persistence/`.
- Modelos locales (`four-module-models.ts`, `simulation.models.ts`, `simulation.model.ts`) y el historial en `localStorage`.
- Duplicado del motor matemático en el front (`domain/math/`): ahora vive únicamente en el backend.

---

## Arquitectura del Proyecto (Front)

```text
simtele-risk-front/
├── vite.config.ts                   # Proxy /api → backend NestJS (solo desarrollo)
├── tsconfig.app.json                # Alias @/* → src/*
├── env.d.ts
├── package.json
└── src/
    ├── domain/
    │   └── models/
    │       └── api.types.ts             # Contratos de la API (resultado, método, iteración, rerun)
    ├── application/
    │   ├── ports/
    │   │   └── simtele-api.port.ts      # Interfaz del backend (listModules, run, history, open, rerun, delete)
    │   └── use-cases/
    │       └── simulation.use-cases.ts  # Casos de uso sobre el puerto
    ├── infrastructure/
    │   └── api/
    │       ├── http.client.ts           # fetch con manejo de errores y URL base configurable
    │       └── simtele.api.adapter.ts   # Implementación del puerto contra /api
    ├── presentation/
    │   ├── router/index.ts              # Rutas SPA (hash history)
    │   ├── composables/
    │   │   └── useModuleSimulation.ts   # Lógica de conexión compartida
    │   ├── modules/
    │   │   ├── module-config.ts         # Tipos de configuración de pantalla
    │   │   └── module1.config.ts … module4.config.ts
    │   ├── components/
    │   │   ├── ModulePage.vue           # Plantilla común de módulo
    │   │   ├── ParamForm.vue            # Formulario dinámico agrupado
    │   │   ├── KpiGrid.vue              # Indicadores
    │   │   ├── LineChart.vue            # Gráficos interactivos
    │   │   └── chart.types.ts
    │   ├── styles/
    │   │   └── module-theme.css         # Estilos de las pantallas de módulo
    │   ├── utils/
    │   │   ├── chart-builders.ts        # Series de gráficas por módulo
    │   │   └── format.ts                # Formato científico/porcentual
    │   └── views/
    │       ├── homeview.vue             # Panel principal con los 4 casos de estudio
    │       └── modules/
    │           └── Module1View.vue … Module4View.vue
    ├── App.vue
    └── main.ts
```

### Arquitectura de despliegue

```text
Navegador ──► Vercel (front estático, Vue)
                  │  fetch  VITE_API_URL/api/...
                  ▼
            Render (backend NestJS)  ──►  Neon (PostgreSQL)
```

### Flujo de una pantalla de módulo

```text
ModuleNView ──► ModulePage ──► useModuleSimulation ──► SimulationUseCases ──► SimteleApiPort
 (KPIs propios)  (UI común)      (estado + acciones)                             │
                                                                        simtele.api.adapter
                                                                                 │  fetch /api/...
                                                       Dev: proxy de Vite ──►  Backend local (:3001)
                                                       Prod: VITE_API_URL  ──►  Backend en Render
```

Para agregar un parámetro o una gráfica a un módulo basta editar su `moduleN.config.ts`; no se toca la plantilla.

---

## Módulos de simulación

| Módulo | Ruta | Métodos |
|---|---|---|
| **1 · Detención de Emergencia** | `#/modulo-1` | EDO: RK2 y RK4. Integración: Trapecio, Simpson 1/3 y Romberg. Raíces: Bisección, Newton-Raphson y Secante. Perfil de desaceleración constante o cúbico (raíz triple). |
| **2 · Deterioro Mecánico y Mantenimiento** | `#/modulo-2` | Raíces de D(t) = umbral (Bisección, Newton, Secante) y sistemas lineales SPD (Jacobi, Gauss-Seidel, LU con pivoteo, Gradiente Conjugado). Número de condición κ(A) y sensibilidad de t*. |
| **3 · Oscilaciones por Ráfagas de Viento** | `#/modulo-3` | Oscilador 1-GDL con RK2 y RK4, integral ∫x² (Trapecio, Simpson, Romberg) y sensibilidad respecto al amortiguamiento. |
| **4 · Reconstrucción de Telemetría y Sensores** | `#/modulo-4` | Interpolación de Lagrange, Newton por diferencias divididas y spline cúbico natural; constante de Lebesgue y amplificación de perturbaciones. |

Escenarios por módulo: `NORMAL`, `ESTRES` y `MAL_CONDICIONADO`. Los valores por defecto los entrega el backend (`GET /api/modules`).

---

## Contrato con el Backend

La documentación interactiva está en [Swagger](https://simtele-risk-proyecto-inf-373-backend.onrender.com/docs). El front consume estos endpoints (prefijo `/api`). En desarrollo los redirige el proxy de Vite; en producción se llaman directamente a `VITE_API_URL`.

| Acción en pantalla | Petición | Respuesta |
|---|---|---|
| Abrir un módulo | `GET /api/modules` | 200 |
| Cargar historial | `GET /api/simulations?moduleId=N&q=texto` | 200 |
| Ejecutar y Guardar | `POST /api/modules/:id/run` (`guardar: true`) | 201, con `id` |
| Calcular sin Guardar | `POST /api/modules/:id/run` (`guardar: false`) | 201, `id: null` |
| Abrir simulación | `GET /api/simulations/:id` | 200 |
| Relanzar | `POST /api/simulations/:id/rerun` | 201, `coincide: true/false` |
| Eliminar | `DELETE /api/simulations/:id` | 204 |

Cuerpo de `run`: `{ "scenario": "NORMAL", "params": { ... }, "equipo": "Grupo 1", "guardar": true }`.  
Errores: `400` (validación de DTO o de dominio) y `404` (módulo o simulación inexistente), siempre con `message`, que el front muestra en un banner.

---

## Prerequisitos

- **Node.js** 22 LTS o superior
- **Backend SIMTELE-RISK** (NestJS): [repositorio del backend](https://github.com/Vidnewgen/simtele-risk-proyecto-inf-373-backend)
- **PostgreSQL**: local con Docker o un proyecto de **Neon**

---

## Guía de Inicio Rápido (desarrollo local)

### 1. Clonar el repositorio y cambiar a la rama de desarrollo

```sh
git clone <URL-de-este-repositorio>
cd <carpeta-del-repositorio>
git checkout develop
```

### 2. Base de datos

**Opción A · Neon (la misma de producción).** Crea el proyecto en [neon.tech](https://neon.tech), copia la cadena de conexión y colócala en el `.env` del backend como `DATABASE_URL`.

**Opción B · PostgreSQL local con Docker:**

```sh
docker compose up -d
```

> **Credenciales por defecto (local):** usuario `postgres`, contraseña `postgres`, base de datos `simtele`, puerto `5432`.  
> PostgREST ya **no se usa**: el backend accede directamente a PostgreSQL y las tablas se crean automáticamente con TypeORM (`DB_SYNC=true` en desarrollo), por lo que los scripts SQL de `migrations/` ya no son necesarios. Adminer (`http://localhost:8080`) sigue sirviendo para inspeccionar la base local.

### 3. Levantar el backend

Clona el [repositorio del backend](https://github.com/Vidnewgen/simtele-risk-proyecto-inf-373-backend) y ejecútalo:

```sh
git clone https://github.com/Vidnewgen/simtele-risk-proyecto-inf-373-backend.git
cd simtele-risk-proyecto-inf-373-backend
npm install
npm run start:dev
```

Variables del backend (archivo `.env`):

| Variable | Descripción |
|---|---|
| `DATABASE_URL` | Cadena de conexión de Neon (si se define, tiene prioridad sobre las siguientes). |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME` | Conexión a PostgreSQL local. |
| `DB_SYNC` | `true` crea las tablas automáticamente. Usar `false` después del primer arranque en producción. |
| `PORT` | Puerto del servidor (por defecto `3001`). |
| `CORS_ORIGINS` | Orígenes permitidos separados por comas (ej. `http://localhost:5173,https://simtele-risk-proyecto-inf-373.vercel.app`). |
| `CORS_REGEX` | Opcional. Expresión regular para aceptar los despliegues de vista previa de Vercel del proyecto. |

| URL local | Descripción |
|---|---|
| `http://localhost:3001/docs` | Swagger UI para probar la API |
| `http://localhost:3001/docs/openapi.json` | Contrato OpenAPI descargable |
| `http://localhost:3001/docs/openapi.yaml` | Contrato OpenAPI en YAML |

### 4. Instalar dependencias del front

```sh
npm install
```

### 5. Iniciar el servidor de desarrollo

```sh
npm run dev
```

Vite levanta en `http://localhost:5173` con proxy automático: todas las peticiones a `/api/*` se redirigen al backend en `localhost:3001`. No hace falta configurar `VITE_API_URL` en desarrollo.

### 6. Subir nuevos avances a la rama `develop`

```sh
git add .
git commit -m "feat: descripcion del avance realizado"
git push origin develop
```

### Comandos útiles de Docker

```sh
# Ver logs de los contenedores
docker compose logs -f

# Detener todos los servicios
docker compose down

# Detener y borrar los datos de la BD (reset completo)
docker compose down -v
```

---

## Despliegue en producción

| Pieza | Servicio | URL |
|---|---|---|
| Front | Vercel | https://simtele-risk-proyecto-inf-373.vercel.app/ |
| Backend | Render | https://simtele-risk-proyecto-inf-373-backend.onrender.com |
| Base de datos | Neon (PostgreSQL) | Conexión privada vía `DATABASE_URL` |

### 1. Base de datos (Neon)

1. Crear el proyecto y copiar la cadena de conexión.
2. Para el **primer arranque** (cuando `DB_SYNC=true` crea las tablas) usar la conexión **directa**, sin "Pooled connection". Si la cadena incluye `&channel_binding=require`, eliminarlo.
3. Después del primer arranque, poner `DB_SYNC=false`.

### 2. Backend (Render)

- Build command: `npm install && npm run build`
- Start command: `node dist/main`
- Variables de entorno: `DATABASE_URL`, `DB_SYNC`, `CORS_ORIGINS` (con el dominio del front en Vercel) y, opcionalmente, `CORS_REGEX`.
- Comprobar `https://simtele-risk-proyecto-inf-373-backend.onrender.com/docs`.

### 3. Front (Vercel)

1. Importar el repositorio en Vercel (se detecta Vite: build `npm run build`, salida `dist`).
2. En **Settings → Environment Variables** crear:

   | Variable | Valor |
   |---|---|
   | `VITE_API_URL` | `https://simtele-risk-proyecto-inf-373-backend.onrender.com` (sin `/` final) |

3. Cada `git push` a la rama de producción despliega automáticamente. `VITE_API_URL` se incrusta al compilar, por lo que **si se cambia hay que volver a desplegar**.
4. Probar el build localmente antes de publicar:
   ```sh
   npm run build
   npm run preview
   ```

> `CORS_ORIGINS` del backend debe incluir exactamente `https://simtele-risk-proyecto-inf-373.vercel.app`, sin `/` final ni ruta.

---

## Cómo verificar que el front y el back se comunican bien

1. **Indicador de conexión:** en la cabecera de cada módulo debe decir *Backend conectado*. Si dice *Sin conexión*, el backend está apagado, dormido o la URL es incorrecta.
2. **DevTools del navegador** (F12 → Network → Fetch/XHR): el `POST /api/modules/:id/run` debe responder `201` y el `DELETE` `204`. Cualquier llamada a `/runs` indica código antiguo.
3. **Swagger** ([producción](https://simtele-risk-proyecto-inf-373-backend.onrender.com/docs) o `/docs` local): probar los mismos endpoints sin el front y comparar resultados.
4. **Logs del backend** (panel de Render o consola local): con el interceptor HTTP activo se imprime cada petición (`POST /api/modules/1/run → 201 (48 ms)`). Si una acción del front no genera línea, la petición no llegó.
5. **Base de datos:** revisar en el panel de Neon (o Adminer en local) las tablas `simulacion`, `escenario`, `ejecucion_metodo`, `iteracion_resultado` y `resultado_resumen`. Al eliminar una simulación, las filas hijas desaparecen por cascada.
6. **Reproducibilidad:** en el historial, *Relanzar* debe mostrar el banner verde "Lo recalculado coincide con lo guardado".

Cantidad de métodos que debe guardar cada módulo: **M1 = 8**, **M2 = 7**, **M3 = 5**, **M4 = 3**.

### Problemas frecuentes

| Síntoma | Causa probable |
|---|---|
| "No se pudo conectar con el backend" | Backend dormido (plan gratuito de Render), apagado o `VITE_API_URL` incorrecta. Esperar ~1 minuto y reintentar. |
| Error CORS en la consola | `CORS_ORIGINS` no incluye el dominio de Vercel, o hay una `/` final. |
| El front sigue llamando a la URL anterior | Se cambió `VITE_API_URL` pero no se volvió a desplegar en Vercel. |
| 404 en `/api/...` en desarrollo | El proxy de `vite.config.ts` no está configurado o no se reinició Vite. |
| El backend no conecta a Neon | Cadena con `channel_binding=require`, contraseña con caracteres sin codificar o base de datos aún despertando. |
| 400 al ejecutar | Parámetro fuera de rango; el mensaje del backend indica cuál. |
| Error 500 en el módulo 3 con `pot = 12` | Límite de argumentos en `Math.max(...)` en el backend (corregir con `reduce`). |
| El editor marca error en `@/...` | Falta el alias en `tsconfig.app.json`; reiniciar el servidor de TypeScript. |

---

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Ejecutar pruebas

```sh
npm test
```

---

## Stack Tecnológico

| Capa | Tecnología |
|------|------------|
| Frontend | Vue 3 + TypeScript + Vite |
| Hosting del front | Vercel |
| Backend | NestJS + TypeORM (arquitectura limpia por capas) |
| Hosting del backend | Render |
| API | REST + OpenAPI/Swagger |
| Base de datos | PostgreSQL — Neon (producción) / Docker (local) |
| Admin BD | Panel de Neon (producción) / Adminer (local) |
| Contenedores | Docker Compose (solo desarrollo) |
| Testing | Vitest |