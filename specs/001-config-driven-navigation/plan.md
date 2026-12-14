# Implementation Plan: Shell de navegación config-driven

**Branch**: `001-config-driven-navigation` | **Date**: 2026-12-14 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-config-driven-navigation/spec.md`

## Summary

Una configuración tipada (`nav.config.ts`) genera el menú lateral de la app: páginas que apuntan
a rutas que define el proyecto y grupos anidados. El mecanismo vive en
`src/app/core/navigation/` y se compone en `provideNavigation(config)`: un registry de handlers
por `kind` (Strategy, `multi: true`) convierte la config en nodos de menú que traen su propio
componente (OCP sin `switch`), un store de signals deriva la opción activa por segmentos de URL
y los grupos expandidos, y una política inyectada decide qué hacer con la config inválida
(desarrollo: pantalla de error; producción: omitir y registrar). Toda dependencia, incluidos
`Router` y `Title`, se consume por puertos con `InjectionToken` (constitución II).

## Technical Context

**Language/Version**: TypeScript 6.0 (tsconfig estricto: `exactOptionalPropertyTypes`,
`noUncheckedIndexedAccess`, `noPropertyAccessFromIndexSignature`), Angular 22.3 (standalone,
zoneless, OnPush por defecto)

**Primary Dependencies**: `@angular/core`, `@angular/router`, `@angular/common`
(`NgComponentOutlet`), `rxjs`. Nueva devDependency: `@axe-core/playwright` (R10).

**Storage**: N/A (config en código; fuente remota preparada, no implementada)

**Testing**: Vitest + jsdom (`ng test`) para unit; Playwright (puerto 4300) + AXE para e2e

**Target Platform**: navegadores evergreen (Chromium, Firefox, WebKit)

**Project Type**: aplicación web Angular de un solo proyecto (sin backend)

**Performance Goals**: el menú refleja la opción activa en el mismo ciclo de render en que
aparece el contenido (SC-004); expandir/colapsar sin latencia perceptible

**Constraints**: WCAG 2.1 AA y 0 violaciones AXE; sin librerías nuevas de runtime; las rutas las
define el proyecto y el mecanismo no las crea, modifica ni valida

**Scale/Scope**: decenas de opciones, anidación de pocos niveles; 2 tipos iniciales (`page`,
`group`)

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Principio                  | Cómo se cumple                                                                                                                                                                                 | Estado |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| I. Config-Driven           | Única fuente `nav.config.ts`; páginas con `route` a rutas del proyecto; el mecanismo no toca `app.routes.ts`.                                                                                  | ✅     |
| II. Inyección por token    | 7 puertos en `ports/*.port.ts`; `Router`/`Title` detrás de `NAV_NAVIGATOR`/`NAV_DOCUMENT_TITLE`; solo `provideNavigation()` conoce clases.                                                     | ✅     |
| III. SOLID                 | SRP por pieza (config, validación, registry, store, menú, shell); OCP vía `NAV_ITEM_HANDLERS` + componente por nodo; ISP con puertos chicos; DIP por II.                                       | ✅     |
| IV. Patrones con propósito | Ports & Adapters (fuente, router, título), Strategy + Registry (handlers, política), Factory (`toMenuNode`), Composite (grupos). Cada uno con su punto de extensión (ver Complexity Tracking). | ✅     |
| V. TypeScript al máximo    | Unión discriminada `NavItemConfig`, `NavItemHandler<C>` genérico, `satisfies`, `route: \`/${string}\``, tokens genéricos, sin `any`/`as`.                                                      | ✅     |
| VI. Angular moderno        | Standalone, signals/`computed`/`linkedSignal`, `inject()`, `input()`, control de flujo nativo; rutas lazy del proyecto.                                                                        | ✅     |
| VII. Accesibilidad         | Patrón disclosure navigation, `aria-current`, `aria-expanded`, foco a `<main>`, título; AXE en e2e (R8, R10).                                                                                  | ✅     |
| VIII. Calidad verificable  | Unit: validación, opción activa, registry, store con dobles en tokens, handlers. E2E: flujo + AXE. Lint/format/tsc en el hook.                                                                 | ✅     |
| Restricciones              | El shell solo conoce `NAV_STORE`; ninguna implementación se importa fuera de `provideNavigation()`.                                                                                            | ✅     |

**Re-check post Phase 1**: ✅ sin cambios. El diseño de [contracts/ports.md](./contracts/ports.md)
mantiene todos los principios; no hay violaciones que justificar, solo complejidad declarada abajo.

## Project Structure

### Documentation (this feature)

```text
specs/001-config-driven-navigation/
├── plan.md              # Este archivo
├── research.md          # Fase 0
├── data-model.md        # Fase 1
├── quickstart.md        # Fase 1
├── contracts/
│   ├── ports.md         # Puertos + tokens + raíz de composición
│   └── nav-config.md    # Esquema de la config para el integrador
├── checklists/
│   └── requirements.md
└── tasks.md             # Fase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
src/app/
├── core/navigation/                    # El mecanismo (reutilizable)
│   ├── models/
│   │   ├── nav-item.model.ts           # NavItemConfig, PageItemConfig, GroupItemConfig
│   │   ├── menu-node.model.ts          # MenuNode
│   │   └── config-issue.model.ts       # ConfigIssue
│   ├── ports/                          # interfaz + InjectionToken (principio II)
│   │   ├── nav-config-source.port.ts
│   │   ├── nav-item-handler.port.ts
│   │   ├── nav-registry.port.ts
│   │   ├── invalid-config-policy.port.ts
│   │   ├── navigator.port.ts
│   │   ├── document-title.port.ts
│   │   └── nav-store.port.ts
│   ├── domain/                         # funciones puras, sin Angular
│   │   ├── build-menu.ts               # validar + ordenar + construir nodos
│   │   └── find-active.ts              # opción activa por segmentos
│   ├── handlers/
│   │   ├── page.handler.ts  + page-node.component.ts
│   │   └── group.handler.ts + group-node.component.ts
│   ├── adapters/
│   │   ├── static-nav-config-source.ts
│   │   ├── handler-registry.ts
│   │   ├── router-navigator.ts
│   │   ├── angular-document-title.ts
│   │   ├── strict-config-policy.ts
│   │   └── lenient-config-policy.ts
│   ├── store/nav-signal-store.ts
│   ├── ui/
│   │   ├── shell.component.ts          # layout: menú + <main> + estados
│   │   ├── nav-menu.component.ts       # lista recursiva con NgComponentOutlet
│   │   └── config-errors.component.ts  # pantalla de error (desarrollo)
│   └── navigation.providers.ts         # provideNavigation(): raíz de composición
├── demo/                               # Páginas de demostración (contenido simple)
│   ├── inicio.page.ts, clientes.page.ts, cliente-detalle.page.ts
│   ├── ventas.page.ts, stock.page.ts
│   └── not-found.page.ts
├── nav.config.ts                       # Config del menú (integrador)
├── app.routes.ts                       # Rutas del proyecto (lazy), incluida '**'
├── app.config.ts                       # + provideNavigation(navConfig)
└── app.ts / app.html                   # Monta <app-shell>; se quita el placeholder del CLI

e2e/
└── navigation.spec.ts                  # Flujo del menú + AXE (reemplaza example.spec.ts)
```

Los tests unitarios van junto a cada archivo (`*.spec.ts`), como el resto del repo.

**Structure Decision**: proyecto Angular único. El mecanismo vive en `core/navigation/` para
poder reutilizarlo en los escenarios futuros (barra con submenús, dashboard de paneles) sin
mezclarlo con la demo; `demo/`, `nav.config.ts` y `app.routes.ts` son "el proyecto" que lo usa.

## Complexity Tracking

No hay violaciones de la constitución. Se declara la complejidad que la constitución pide
justificar (Gobernanza: "toda complejidad extra se justifica en el plan"):

| Pieza                                            | Por qué se necesita                                                               | Alternativa más simple descartada porque                                          |
| ------------------------------------------------ | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `NAV_NAVIGATOR` y `NAV_DOCUMENT_TITLE`           | Principio II: el store no inyecta clases concretas; permite testear sin `Router`. | Inyectar `Router`/`Title` directo viola II.                                       |
| `NAV_INVALID_CONFIG_POLICY` (2 implementaciones) | Clarificación 5: comportamiento distinto en desarrollo y producción.              | `if (isDevMode())` en el store mezcla entorno con lógica y es difícil de testear. |
| Componente por nodo + `NgComponentOutlet`        | FR-008/SC-002: un tipo nuevo no edita el menú.                                    | `@switch (kind)` en el template obliga a editar el menú por tipo.                 |
| `@axe-core/playwright` (devDependency)           | VII y SC-006 exigen 0 violaciones AXE medibles.                                   | Revisión manual no es verificable.                                                |
