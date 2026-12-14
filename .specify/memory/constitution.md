# Features Constitution

App Angular 22 (standalone, signals, zoneless/OnPush por defecto) con TypeScript estricto.

## Core Principles

### I. Config-Driven (NO NEGOCIABLE)

El menú se define en una configuración tipada, no en código. A partir de una única fuente de
configuración el sistema genera las opciones del menú (etiqueta, icono, orden, jerarquía).

- Cada opción navegable apunta a una ruta destino que define el proyecto; al hacer clic se navega
  a esa ruta y el área central muestra lo que el proyecto renderiza en ella.
- Las rutas son responsabilidad del proyecto: el mecanismo no las crea ni las modifica, y el
  desarrollador mantiene la configuración alineada con ellas (validar que cada ruta destino exista
  es una mejora futura).
- Agregar una opción que apunta a una ruta existente DEBE requerir solo una entrada de
  configuración (y, si es un tipo nuevo, registrar su handler), sin tocar el shell ni el menú.

**Razón:** una sola fuente de verdad para el menú, sin acoplar el mecanismo al router del proyecto.

### II. Inyección por token: siempre una abstracción (NO NEGOCIABLE)

- Toda dependencia se inyecta como contrato: una interfaz (puerto) + su `InjectionToken` tipado,
  definidos juntos en `ports/<nombre>.port.ts`.
- Componentes, servicios y stores inyectan SOLO tokens (`inject(MENU_REGISTRY)`), nunca una clase
  concreta.
- Puertos de entrada (lo que la presentación lee y pide, ej. store/estado del menú) y puertos de
  salida (de dónde salen los datos, ej. fuente de la config) se separan.
- Cada feature expone una función `provide<Feature>()` como raíz de composición: es el ÚNICO lugar
  que conoce implementaciones y las liga a sus tokens (`useFactory: (): Puerto => inject(Impl)`
  tipado, o `useExisting`).
- Cambiar una implementación (ej. config estática → config desde API) DEBE significar cambiar solo
  el provider; el resto del código no cambia.
- Las extensiones (handlers por tipo de ítem) se registran con tokens `multi: true`, nunca editando
  el registry.

**Razón:** el código depende de contratos, no de implementaciones; se sustituyen sin cambios en
cascada y se testean proveyendo dobles en el mismo token.

### III. SOLID

- **SRP:** cada pieza tiene una sola razón de cambio: la config describe, el registry resuelve, la
  factory construye, el menú pinta, el shell aloja.
- **OCP:** el sistema se extiende registrando tipos nuevos vía providers; prohibido agregar
  `switch`/`if` por tipo en el menú, el shell o el router.
- **LSP:** todo tipo de ítem cumple el mismo contrato y es intercambiable donde se espere el
  contrato base.
- **ISP:** puertos pequeños y específicos (navegable, renderizable, con hijos), no interfaces
  gordas.
- **DIP:** se cumple vía el principio II: todo depende de puertos inyectados por token.

### IV. Patrones con propósito

Se usan explícitamente:

- **Ports & Adapters:** contratos por token, implementaciones intercambiables.
- **Factory:** crear el nodo del menú desde la config.
- **Strategy + Registry:** un handler por tipo de ítem, resuelto por su discriminante `kind` y
  registrado con multi-provider.
- **Composite:** menú jerárquico; un ítem puede tener hijos.

Cada patrón DEBE justificarse por un punto de extensión real; no se agregan capas "por si acaso".

**Razón:** los patrones sirven a la extensibilidad del principio I; sin un punto de extensión real
son solo complejidad.

### V. TypeScript al máximo

- Uniones discriminadas por `kind` para los tipos de ítem; el compilador DEBE detectar un tipo no
  manejado (chequeo exhaustivo con `never`).
- Genéricos para vincular cada tipo de ítem con su payload y su componente
  (ej. `MenuItemConfig<K extends string, P>`), sin casts.
- Polimorfismo vía contratos (interfaces/clases abstractas), no vía condicionales.
- Todo `InjectionToken` es genérico con su puerto (`InjectionToken<MenuRegistry>`).
- Prohibido `any`, `as` para silenciar errores y `!` no justificado; se respeta el tsconfig estricto
  del repo (`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`,
  `noPropertyAccessFromIndexSignature`).
- La config se valida en tiempo de compilación (`satisfies`) y, si viene de fuera, en runtime en el
  borde.

### VI. Angular moderno

Standalone, signals/`computed` para estado, `inject()`, rutas lazy (`loadComponent`) definidas por
el proyecto, control de flujo nativo, `input()`/`output()`. Se siguen `CLAUDE.md` y `AGENTS.md` del
repo; ante conflicto, mandan ellos.

### VII. Accesibilidad

El menú y el área central DEBEN pasar AXE y WCAG AA: navegación por teclado, roles/ARIA de menú,
foco gestionado al abrir una opción (el foco va al contenido cargado) y estado activo anunciado.

### VIII. Calidad verificable

- Unit tests (Vitest) para registry, factories, resolución de la opción activa (coincidencia por
  segmentos, gana la más específica) y validación de la config, incluido el caso
  "kind no registrado". Los tests sustituyen implementaciones proveyendo dobles en los mismos
  tokens, nunca parcheando clases.
- E2E (Playwright) para el flujo: elegir opción del menú → cambia la URL → se renderiza el hijo
  correcto en el centro.
- Lint, Prettier y `tsc` sin errores antes de cada commit (husky + lint-staged).

## Restricciones

- Una sola fuente de verdad para el menú: la config. No se declaran opciones del menú fuera de
  ella.
- Las rutas de la app las define el proyecto; el mecanismo no crea, modifica ni (por ahora) valida
  rutas.
- El shell (layout menú + centro) no conoce tipos concretos de ítems ni implementaciones: solo
  puertos.
- Fuera de `provide<Feature>()` no se importa ninguna implementación concreta para inyectarla.

## Flujo de desarrollo y quality gates

- Cada plan (`/speckit-plan`) incluye un Constitution Check contra los principios I–VIII.
- Cada PR verifica: tokens en lugar de clases concretas, ausencia de condicionales por `kind` fuera
  de los handlers, tests unitarios y e2e del flujo afectado, lint/format/tsc en verde.
- Toda complejidad extra (patrón, capa, abstracción) se justifica en el plan.

## Governance

- Esta constitución prevalece sobre otras prácticas, salvo `CLAUDE.md`/`AGENTS.md` del repo en
  temas de estilo Angular.
- Cada plan/PR verifica cumplimiento; las desviaciones se documentan y justifican en el plan.
- Enmiendas: se documentan en este archivo con versionado semántico (MAJOR quita/redefine
  principios, MINOR agrega o amplía, PATCH aclara redacción).
- Guía de desarrollo en runtime: `CLAUDE.md` y `AGENTS.md`.

**Version**: 2.0.0 | **Ratified**: 2026-12-14 | **Last Amended**: 2026-12-14
