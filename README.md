# Nails Studio Vale V2
> Agenda privada PWA para gestión de agenda de manicura — Citas, clientes, servicios y bloqueos

![Build](https://img.shields.io/badge/build-passing-brightgreen)
![Deploy](https://img.shields.io/badge/deploy-ready-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)
![PWA](https://img.shields.io/badge/PWA-ready-purple)

## Qué es
Agenda privada PWA (Progressive Web App) para gestión completa de agenda de manicura. Proyecto personal de portfolio — código visible para revisión técnica y ejecución local.

## Stack Técnico
- **Frontend**: React 19 + TypeScript strict + Vite 6
- **Routing**: React Router 7 (SPA con fallback)
- **Estado servidor**: TanStack Query 5 (cache, invalidación, retry)
- **Estado cliente**: React Context (Auth, Toast)
- **Estilos**: Tailwind CSS v4 (design system custom, design tokens)
- **Backend/BaaS**: Supabase (PostgreSQL + Auth + Realtime)
- **PWA**: Vite PWA + Workbox (offline-first, auto-update)
- **Testing**: Vitest (unit) + Playwright (E2E)
- **Calidad**: TypeScript strict, ESLint flat config

## Arquitectura
```
src/
├── app/                 # Shell, router, providers (Query, Auth, Toast)
├── features/            # Features autocontenidas
│   ├── auth/            # Login, protected routes
│   ├── home/            # Dashboard, stats, citas del día
│   ├── calendar/        # Mes/semana/día, panel día
│   ├── appointments/    # CRUD citas, conflictos, modal form
│   ├── clients/         # CRUD clientes, búsqueda, historial
│   ├── services/        # CRUD servicios, color picker, toggle
│   ├── blocked-slots/   # Bloqueos de horario
│   └── settings/        # Ajustes negocio, logout
├── shared/              # Código compartido
│   ├── components/      # UI (Button, Input, Modal, Badge, etc.)
│   ├── lib/             # Utilidades (date, time, money, conflicts)
│   └── types/           # Tipos generados desde Supabase
├── integrations/        # Supabase client tipado
└── styles/              # Tailwind v4 + design tokens + animations
```

## Funcionalidades Implementadas

### Dashboard (Home)
- Hero con saludo personalizado + fecha actual (es-CR)
- Stats: Ingresos mes / Por confirmar / Total clientes
- Lista citas del día con quick-actions (confirmar, realizar, cancelar)
- Vista semanal compacta con indicadores visuales

### Calendario
- Vista **Mes** (grid 7 columnas, semanas completas)
- Vista **Semana** (7 días con detalle)
- Navegación anterior/siguiente + botón "Hoy"
- Panel día seleccionado: citas + bloqueos + ingresos
- Indicadores: día seleccionado, hoy, citas (dots color), bloqueado

### Citas (CRUD completo)
- Form modal multi-paso: cliente (existente/nuevo) → servicio → fecha/hora → extras
- Auto-completado duración/precio según servicio
- Validación horario laboral + detección conflictos (citas + bloqueos)
- Quick status change: Confirmar / Realizada / Cancelar
- Al marcar "Realizada" → payment_status = "paid"
- Mutaciones **pesimistas** (espera confirmación Supabase)
- Anti doble-tap (loading + disable)
- Eliminar con confirmación modal

### Clientes
- CRUD completo + búsqueda
- Form modal crear/editar
- Historial de citas por cliente
- Delete protegido (si tiene citas → aviso explicativo)

### Servicios
- CRUD completo + grid con color indicator
- Color picker + toggle activo/inactivo
- Duración mínima 15 min, precio ≥ 0

### Bloqueos de Horario
- CRUD simple (fecha, rango, motivo opcional)
- Validación conflictos con citas
- Integración visual en calendario + panel día

### Ajustes
- Nombre negocio / manicurista
- Horario laboral + intervalo agenda (15/30/60 min)
- Moneda (CRC)
- Info instalación PWA
- Logout con confirmación

## PWA (Progressive Web App)
- **Manifest**: es-CR, standalone, portrait, theme #fff5f8
- **Icons**: 192, 512, maskable 512, apple-touch 180
- **Service Worker**: autoUpdate, navigateFallback, offline shell
- **Instalable**: iOS Safari (Compartir → Agregar a inicio) / Android Chrome

## Realtime (Supabase)
- Suscripción a `appointments` filtrada por `user_id`
- Invalida Query cache automáticamente en INSERT/UPDATE/DELETE externo
- UI se actualiza sin refresh manual

## Testing
| Suite | Tests | Estado |
|-------|-------|--------|
| Vitest (unit) | 50 | ✅ Passing |
| Playwright (E2E) | 16 flujos críticos | Configurado |

```bash
npm run test       # unit tests
npm run test:e2e   # E2E (requiere .env.test.local)
```

## Instalación y Ejecución Local

### Requisitos
- Node.js **24.x** (ver `.nvmrc`)
- npm ≥ 10
- Cuenta Supabase (proyecto propio)

### Pasos

```bash
# 1. Clonar
git clone https://github.com/fartavia3210-design/nails-studio-vale-v2.git
cd nails-studio-vale-v2

# 2. Instalar dependencias
npm ci

# 3. Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con tus credenciales Supabase:
# VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
# VITE_SUPABASE_PUBLISHABLE_KEY=tu_clave_publicable

# 4. Desarrollo
npm run dev          # http://localhost:5173

# 4b. Preview producción
npm run build && npm run preview   # http://localhost:4173
```

### Variables de entorno requeridas

| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_SUPABASE_URL` | URL del proyecto Supabase | `https://abc.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Clave pública (anon) | `sb_publishable_xxx` |

> **Nota**: Para testing E2E usa `.env.test.local` con credenciales de cuenta QA.

## Scripts Disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor desarrollo (Vite) |
| `npm run build` | Build producción (tsc + Vite) |
| `npm run preview` | Preview build producción |
| `npm run typecheck` | TypeScript strict (tsc -b) |
| `npm run lint` | ESLint flat config |
| `npm run lint:fix` | ESLint auto-fix |
| `npm run test` | Vitest unit tests |
| `npm run test:e2e` | Playwright E2E |
| `npm run gen:types` | Generar tipos TypeScript desde Supabase |

## Deploy
- **Vercel**: `nails-studio-vale-v2` (Node 24.x, framework Vite)
- **Supabase**: Proyecto vinculado `nails-studio-vale-v2-dev`
- **SPA Fallback**: `vercel.json` con rewrite `/(.*)` → `/index.html`

## Licencia
**Uso personal / portfolio** — Ver `LICENSE`.