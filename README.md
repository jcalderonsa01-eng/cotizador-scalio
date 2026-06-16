# Cotizador Scalio

Herramienta web (SPA) para armar **cotizaciones de servicios** de una agencia digital en
**soles peruanos (PEN)**. Permite construir la cotización con *packs* listos o con un
**configurador rápido**, editar cada línea a mano, aplicar **IGV 18%** opcional y **exportar a
Excel (.xlsx) y PDF**. Todo corre en el navegador: no hay backend ni base de datos, y los
borradores se guardan automáticamente en `localStorage`.

> Aplicación 100% cliente (client-side). El resultado de `build` son archivos estáticos
> listos para cualquier hosting de sitios estáticos.

---

## Tabla de contenido

- [Funcionalidades](#funcionalidades)
- [Stack y versiones](#stack-y-versiones)
- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Cómo ejecutar el proyecto](#cómo-ejecutar-el-proyecto)
- [Scripts disponibles](#scripts-disponibles)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Arquitectura y funcionamiento](#arquitectura-y-funcionamiento)
- [Configuración de precios y packs](#configuración-de-precios-y-packs)
- [Persistencia de datos](#persistencia-de-datos)
- [Despliegue](#despliegue)
- [Notas de entorno (pnpm / core-js)](#notas-de-entorno-pnpm--core-js)

---

## Funcionalidades

- **Packs listos**: insertan en un clic un paquete predefinido (sitio web, landing,
  portafolio, etc.) como una o varias líneas editables.
- **Configurador rápido**: arma una propuesta pieza por pieza (tipo de diseño, páginas
  extra, formulario de contacto, integración WhatsApp, hosting, dominio, mantenimiento
  mensual) y muestra un total sugerido en tiempo real.
- **Edición de líneas**: descripción, cantidad y precio unitario editables; agregar líneas
  en blanco y eliminar líneas.
- **Datos de la cotización**: cliente, proyecto, fecha, validez (días) y notas.
- **IGV 18% opcional**, calculado sobre el subtotal.
- **Datos de contacto de la agencia** (nombre, email, teléfono) incluidos en los exports.
- **Exportación a Excel (.xlsx)** con formato (ExcelJS) y a **PDF** con tabla (jsPDF +
  jspdf-autotable). Los nombres de archivo se generan con el cliente y la fecha.
- **Guardado automático** del borrador en `localStorage`.
- Formato monetario localizado en **es-PE** (`Intl.NumberFormat`, moneda PEN).

---

## Stack y versiones

Toolchain verificado en este entorno:

| Herramienta | Versión |
|---|---|
| Node.js | 24.16.0 (requiere 20+) |
| pnpm | 11.6.0 |
| npm | 11.13.0 (alternativa) |

Dependencias de producción (versiones instaladas):

| Paquete | Versión | Uso |
|---|---|---|
| `react` | 19.2.7 | Librería de UI |
| `react-dom` | 19.2.7 | Render en el DOM |
| `zustand` | 5.0.14 | Estado global + persistencia (`localStorage`) |
| `exceljs` | 4.4.0 | Generación del archivo Excel (.xlsx) |
| `jspdf` | 4.2.1 | Generación del PDF |
| `jspdf-autotable` | 5.0.8 | Tabla de líneas dentro del PDF |

Dependencias de desarrollo (versiones instaladas):

| Paquete | Versión | Uso |
|---|---|---|
| `vite` | 8.0.16 | Bundler / servidor de desarrollo |
| `typescript` | 6.0.3 | Tipado y chequeo (rango `~6.0.2`) |
| `@vitejs/plugin-react` | 6.0.2 | Soporte React (Fast Refresh, JSX) |
| `tailwindcss` | 4.3.1 | CSS utilitario (v4) |
| `@tailwindcss/vite` | 4.3.1 | Plugin de Tailwind v4 para Vite |
| `@types/react` | 19.2.17 | Tipos de React |
| `@types/react-dom` | 19.2.3 | Tipos de React DOM |

> Los rangos declarados están en [`package.json`](package.json). Las versiones exactas
> quedan fijadas en `pnpm-lock.yaml` (y también existe `package-lock.json` para npm).

---

## Requisitos

- **Node.js 20 o superior** (probado con 24.16.0).
- Un gestor de paquetes: **pnpm** (recomendado, hay `pnpm-lock.yaml`) o **npm**.

Instalar pnpm si no lo tienes:

```bash
npm install -g pnpm
```

---

## Instalación

```bash
pnpm install
```

> Con npm: `npm install`.

---

## Cómo ejecutar el proyecto

### Desarrollo (con recarga en caliente)

```bash
pnpm dev
```

Vite levanta el servidor en **http://localhost:5173/**. Abre esa URL en el navegador.

### Producción (build + previsualización local)

```bash
pnpm build      # type-check con tsc + bundle de Vite -> carpeta dist/
pnpm preview    # sirve dist/ localmente para verificar el resultado
```

El build estático queda en **`dist/`**.

> Con npm, reemplaza `pnpm` por `npm run` (p. ej. `npm run dev`).

---

## Scripts disponibles

Definidos en [`package.json`](package.json):

| Script | Comando | Qué hace |
|---|---|---|
| `dev` | `vite` | Servidor de desarrollo en `http://localhost:5173`. |
| `build` | `tsc && vite build` | Chequeo de tipos con TypeScript y build de producción en `dist/`. |
| `preview` | `vite preview` | Sirve el contenido de `dist/` para previsualizar el build. |

---

## Estructura del proyecto

```
cotizador-agencia/
├── index.html                 # HTML raíz (monta /src/main.tsx, carga fuente DM Sans)
├── package.json               # Scripts y dependencias
├── pnpm-workspace.yaml         # Config de pnpm (ver nota de entorno más abajo)
├── tsconfig.json              # Configuración de TypeScript (strict, bundler resolution)
├── vite.config.ts             # Plugins: React + Tailwind v4
├── public/                    # Estáticos servidos tal cual (favicon.svg, icons.svg)
├── dist/                      # Salida del build (generada por `pnpm build`)
└── src/
    ├── main.tsx               # Punto de entrada: createRoot + <App/> en StrictMode
    ├── App.tsx                # Layout raíz, renderiza <QuoteBuilder/>
    ├── index.css              # Tailwind v4 (@import) + tema y estilos base
    ├── vite-env.d.ts          # Tipos de Vite
    ├── components/
    │   └── QuoteBuilder.tsx   # UI principal: packs, configurador, tabla y exports
    ├── store/
    │   └── quoteStore.ts      # Estado global (Zustand) + persistencia en localStorage
    ├── data/
    │   └── catalog.ts         # QUICK_PRICES (precios) y PACKS (paquetes)
    ├── lib/
    │   ├── totals.ts          # Cálculo de subtotal, IGV (18%) y total
    │   ├── formatPen.ts       # Formato de moneda PEN y slug para nombres de archivo
    │   ├── quoteSnapshot.ts   # Arma el "snapshot" inmutable para exportar
    │   ├── exportExcel.ts     # Exportación a .xlsx con ExcelJS
    │   └── exportPdf.ts       # Exportación a PDF con jsPDF + autotable
    ├── types/
    │   └── quote.ts           # Tipos: LineItem, ServicePack, QuoteSnapshot, etc.
    └── assets/                # Imágenes/íconos usados por la app
```

---

## Arquitectura y funcionamiento

- **Render**: `main.tsx` monta `<App/>` (que solo renderiza `<QuoteBuilder/>`) sobre el
  `#root` de `index.html`, dentro de `<StrictMode>`.
- **Estado global** ([`src/store/quoteStore.ts`](src/store/quoteStore.ts)): un store de
  **Zustand** con middleware `persist`. Guarda cliente, proyecto, fecha, validez, notas,
  flag de IGV, datos de la agencia y las líneas. Expone acciones (`addLine`, `addFromPack`,
  `addBlankLine`, `updateLine`, `removeLine`, `clearQuote`, etc.) que validan/normalizan
  valores (cantidades y precios nunca negativos). Los IDs de línea se generan con
  `crypto.randomUUID()`.
- **UI** ([`src/components/QuoteBuilder.tsx`](src/components/QuoteBuilder.tsx)): incluye los
  packs, el configurador rápido (estado local con `useState`), la tabla de líneas editable
  y los botones de exportar. Antes de exportar valida que haya al menos una línea, con
  descripción y cantidad > 0. Los módulos de export se cargan con **import dinámico**, así
  ExcelJS/jsPDF no entran al bundle inicial.
- **Cálculo** ([`src/lib/totals.ts`](src/lib/totals.ts)): `subtotal = Σ cantidad × precio`,
  `IGV = subtotal × 0.18` (si está activado), `total = subtotal + IGV`, todo redondeado a 2
  decimales.
- **Exportación**: `quoteSnapshot.ts` arma un objeto `QuoteSnapshot` inmutable que reciben
  `exportExcel.ts` (ExcelJS → blob `.xlsx`) y `exportPdf.ts` (jsPDF + jspdf-autotable). Los
  nombres de archivo usan `slugifyFilenamePart(cliente)` + fecha
  (`Cotizacion_Scalio_<cliente>_<fecha>.(xlsx|pdf)`).
- **Estilos**: Tailwind CSS **v4** vía `@tailwindcss/vite`. El CSS se importa con
  `@import "tailwindcss"` en `src/index.css`, donde también se define el tema (`@theme`) y
  el fondo/tipografía base. La fuente **DM Sans** se carga desde Google Fonts en
  `index.html`.

---

## Configuración de precios y packs

Edita [`src/data/catalog.ts`](src/data/catalog.ts):

- **`QUICK_PRICES`**: precios del configurador rápido (diseño plantilla/medida, página
  extra, formulario, WhatsApp, hosting, dominio, mantenimiento 30h/60h al mes).
- **`PACKS`**: arreglo de paquetes; cada pack tiene una o más `lineas` con su
  `precioUnitario`. `packPrecioTotal()` calcula el total mostrado del pack.

Cualquier valor se puede seguir ajustando línea por línea en la app antes de exportar.

Otros ajustes:

- **Datos de la agencia por defecto** (nombre, email, teléfono): en `defaultAgency` dentro
  de [`src/store/quoteStore.ts`](src/store/quoteStore.ts). También son editables desde la UI
  (sección "Datos de contacto en export").
- **IGV**: activable/desactivable desde la UI; la tasa (18%) está en `src/lib/totals.ts`.

---

## Persistencia de datos

El borrador se guarda automáticamente en `localStorage` bajo la clave
**`scalio-cotizador-v1`** (configurada en el middleware `persist` de Zustand). El botón
**"Nueva cotización"** limpia cliente, proyecto y líneas (conserva los datos de contacto de
la agencia). No hay servidor: nada sale del navegador salvo los archivos que tú exportas.

---

## Despliegue

`pnpm build` genera estáticos en `dist/`, listos para **Vercel**, **Netlify**,
**Cloudflare Pages**, GitHub Pages, etc.

- **Comando de build**: `pnpm build` (o `npm run build`)
- **Carpeta de salida**: `dist`

---

## Notas de entorno (pnpm / core-js)

`exceljs` arrastra `core-js`, que tiene un *script de postinstall* (solo muestra un mensaje
de financiamiento; no es necesario en tiempo de ejecución). En este entorno, pnpm bloquea
por defecto los scripts de instalación no aprobados y falla con
`ERR_PNPM_IGNORED_BUILDS`. Por eso [`pnpm-workspace.yaml`](pnpm-workspace.yaml) aprueba
explícitamente ese build:

```yaml
allowBuilds:
  core-js: true
onlyBuiltDependencies:
  - core-js
```

Si en otra máquina vuelve a aparecer ese error, ejecuta `pnpm approve-builds` o mantén esta
configuración.
