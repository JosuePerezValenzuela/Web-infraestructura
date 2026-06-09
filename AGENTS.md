# Directrices del Repositorio (AGENTS.md)

Este documento centraliza las reglas de arquitectura, diseño, estructura y estándares del proyecto. Todos los agentes deben leer y respetar estrictamente estas directrices.

---

## 1. Sobre el Proyecto y Arquitectura (Resumen de ARCHITECTURE.md)

El proyecto es el frontend para gestionar la infraestructura universitaria (Campus, Facultades, Bloques, Ambientes y Activos).
- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript estricto.
- **Flujo de Datos (Ports & Adapters):** El UI interactúa únicamente con el backend NestJS a través de la utilidad centralizada `apiFetch` en `src/lib/api.ts` bajo la variable de entorno `NEXT_PUBLIC_API_BASE_URL`.
- **Formularios y Validaciones:** Se utiliza React Hook Form en conjunto con esquemas de validación Zod (`schema.ts` local en cada feature).
- **Scope Rule (Global vs Local):**
  - **GLOBAL:** Si una pieza se utiliza en 2 o más features, se ubica en `src/components`, `src/lib`, `src/config` o `src/hooks`.
  - **LOCAL:** Si es exclusiva de un dominio, se confina a `src/features/<dominio>` y su ruta de visualización en `src/app/dashboard/<dominio>`. Las páginas en `src/app/dashboard` solo montan UI global y sus componentes locales.

---

## 2. Sistema de Diseño y globals.css (Uso Obligatorio)

Los estilos visuales están centralizados en `src/app/globals.css`. Está terminantemente prohibido duplicar clases o usar valores hardcodeados de Tailwind si ya existen utilidades definidas.

### Resumen de Tokens y Colores:
- **Colores UMSS:** Azul institucional (`--primary` / `#003770`) y Rojo institucional (`--secondary` / `#BC000C`).
- **Fondos Layout:** `--umss-nav-bg` y `--umss-side-bg`.
- **Layout Adaptativo (Móvil / Tablet / Desktop):**
  - Padding de Página: `var(--umss-padding-page)`
  - Padding Interno: `var(--umss-padding-container)`
  - Gap de Layout: `var(--umss-gap-layout)`
  - Bordes Sutiles: `var(--umss-border-subtle)`

### Utilidades `@utility` Universales:
Para mantener la homogeneidad visual, se debe hacer uso de las siguientes utilidades:
- **Botones:**
  - `umss-btn-primary`: Botón azul primario con hover y feedback activo.
  - `umss-btn-outline`: Botón con borde azul/blanco y fondo traslúcido.
  - `umss-btn-danger`: Botón rojo de acción destructiva.
- **Formularios (Inputs y Selects):**
  - `umss-input`: Input estándar consistente, borde sutil, tipografía compacta y modo oscuro.
  - `umss-select`: Select estándar homogeneizado con la misma altura (`h-9`) y fuentes del input.
- **Contenedores:**
  - `umss-page-padding`: Aplica paddings dinámicos según el viewport.
  - `umss-container-padding`: Aplica espaciado interno adaptativo a cards y forms.
  - `umss-gap-layout`: Aplica espaciado vertical automático entre elementos hijos directos (`margin-top`).

---

## 3. Registro de Componentes Compartidos (GLOBAL)

Ubicados en `src/components/`, estos componentes resuelven necesidades transversales:

### Componentes de Infraestructura de la Aplicación:
- `app-shell.tsx`: Orquesta el layout y estructura principal del dashboard.
- `app-sidebar.tsx`: Menú lateral responsivo que lee los accesos de `src/config/nav.ts`.
- `top-header.tsx`: Barra de herramientas superior (breadcrumbs, selector de tema claro/oscuro y perfil de usuario).
- `theme-provider.tsx`: Proveedor encargado de la alternancia de temas del sistema.

### Componentes de Presentación de Datos:
- `data-table.tsx`: Wrapper centralizado de TanStack Table. Soporta ordenamiento, visibilidad de columnas y cálculo interno del `take` óptimo (dinámico).
  - **Estabilización del Take Dinámico:** Para evitar bucles de renderizado y peticiones duplicadas infinitas (oscilación) por barras de scroll o cambios menores de layout, la medición del espacio disponible para calcular el `take` óptimo se realiza **únicamente** en el primer asentamiento del layout tras el montaje (`!loading`) y cuando ocurre un redimensionamiento real (`resize`) de la ventana. No se debe recalcular en cargas normales de datos ni en paginación para evitar que el usuario sea devuelto a la página 1.
  - **Evitar Scrollbar Vertical Interno:** Para que las filas no desborden el contenedor de la tabla y no generen scrollbar vertical interno, el alto estimado de cada fila se calcula usando `53px` para densidad `compact` (en lugar de 48px) y `68px` para densidad `comfortable` (en lugar de 64px), absorbiendo paddings de celdas e iconos de acción. La cantidad de filas debe redondearse estrictamente hacia abajo usando `Math.floor`.
- `data-table-column-header.tsx`: Cabecera ordenable, accesible y extensible.
- `data-table-view-options.tsx`: Selector desplegable para ocultar/mostrar columnas en tiempo real.

### Selectores y Buscadores Avanzados:
- `catalog-search-select.tsx`: Select con búsqueda local en memoria, útil para asignar entidades asociadas en formularios grandes (ej. Facultades, Bloques).

### Componentes de Interfaz de Usuario UI (`src/components/ui/`):
Componentes atómicos basados en shadcn/ui y estilizados para el proyecto:
- `accordion.tsx` (Secciones colapsables).
- `alert-dialog.tsx` (Modales críticos de confirmación para eliminar).
- `badge.tsx` (Etiquetas de estados / activos / tipos).
- `button.tsx` (Botones base extendidos).
- `card.tsx` (Contenedores visuales estructurados).
- `checkbox.tsx` (Casillas de verificación accesibles).
- `dialog.tsx` (Modales estándar para formularios de creación y edición).
- `form.tsx` (Wrapper integrado de react-hook-form con validaciones Zod).
- `input.tsx` (Componente de entrada con props `label` y `containerClassName` nativos).
- `label.tsx` (Etiquetas consistentes con los campos).
- `pagination.tsx` (Controles inferiores de avance/retroceso de páginas).
- `report-layout.tsx` (Layout de impresión estructurado y optimizado).
- `scroll-area.tsx` (Scrollbar personalizado para responsive).
- `searchable-select.tsx` (Select reactivo con filtro integrado en filtros de listados).
- `select.tsx` (Dropdown selector simple).
- `sheet.tsx` (Paneles flotantes laterales).
- `sonner.tsx` (Contenedor de notificaciones toast centralizado).
- `table.tsx` (Estructura de tabla nativa estilizada).
- `textarea.tsx` (Campos multilínea).
- `tooltip.tsx` (Globos de ayuda interactivos).

---

## 4. Comandos de Ejecución y Reglas de Desarrollo

> [!IMPORTANT]
> **ENTORNO DE EJECUCIÓN OBLIGATORIO:**
> NADA relacionado al programa (ejecución, dependencias, compilación, lints, tests, etc.) se debe ejecutar en la máquina host. Todo se ejecuta OBLIGATORIAMENTE dentro del contenedor de desarrollo docker (`web-infraestructura_devcontainer-app-1`).
---

## 5. Reglas Inquebrantables del Repositorio (RULES)

- **Funcionalidad Concreta:** NUNCA escribimos código sin una funcionalidad concreta o requerimiento directo.
- **TDD / Testing:** NUNCA implementamos sin pruebas fallidas previas (si la tarea requiere testing).
- **Atribución de IA:** NUNCA mencionamos a la IA en los mensajes de commit, descripciones de PR o comentarios de código. Usar únicamente formato de Commits Convencionales.
- **Estilo de Código:** SIEMPRE aplicamos `pnpm lint` (ESLint + Prettier) para asegurar que el código no tenga advertencias ni errores de formato.
- **Respeto del Scope:** SIEMPRE respetamos la Scope Rule (Global vs Local).
- **Validación robusta:** SIEMPRE declaramos schemas Zod y validamos antes de armar formularios.
- **Centralización API:** SIEMPRE usamos `apiFetch` para peticiones de mutación y GETs comunes.
- **Homogeneización Visual:** SIEMPRE usamos las clases de utilidad `@utility` de `globals.css` en lugar de agregar estilos ad-hoc.

---

## 6. Pendientes de Implementación

- **Take Dinámico en Listados:** Actualmente, las vistas de **Ambientes** (`src/app/dashboard/ambientes/list/page.tsx`), **Bloques** (`src/app/dashboard/bloques/list/page.tsx`), **Facultades** (`src/app/dashboard/facultades/list/page.tsx`) y **Campus** (`src/app/dashboard/campus/list/page.tsx`) tienen totalmente integrado el cálculo del `take` dinámico de la tabla en base al viewport. Está **PENDIENTE** replicar este patrón en las demás páginas de listado del dashboard (Activos, Tipos de ambiente, etc.) para que reaccionen al evento de resize y actualicen la URL.