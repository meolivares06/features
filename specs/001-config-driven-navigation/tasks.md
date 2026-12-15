---
description: 'Tareas de implementación: Shell de navegación config-driven'
---

# Tasks: Shell de navegación config-driven

**Input**: Design documents from `/specs/001-config-driven-navigation/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: incluidos. La constitución (principio VIII) exige unit tests (Vitest) del registry,
la validación y la opción activa, y e2e (Playwright + AXE) del flujo del menú. Los tests de cada
historia se escriben primero y deben fallar antes de implementar.

**Organization**: tareas agrupadas por historia de usuario de la spec (US1–US4).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (otro archivo, sin depender de tareas pendientes)
- **[Story]**: historia de la spec (US1, US2, US3, US4)
- Rutas relativas a la raíz del repo. Mecanismo en `src/app/core/navigation/` (ver plan.md).
- Los tests unitarios van junto al archivo (`*.spec.ts`).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: dependencias y estructura de carpetas

- [x] T001 Agregar `@axe-core/playwright` como devDependency en package.json (research.md R10)
- [x] T002 [P] Crear las carpetas `models/`, `ports/`, `domain/`, `handlers/`, `adapters/`, `store/` y `ui/` en src/app/core/navigation/, y src/app/demo/
- [x] T003 [P] Reemplazar el placeholder del CLI en src/app/app.html por un template vacío y quitar la signal `title` de src/app/app.ts; actualizar src/app/app.spec.ts para que no espere el placeholder

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: modelos, puertos y adaptadores que usan todas las historias

**⚠️ CRITICAL**: ninguna historia empieza antes de terminar esta fase

- [x] T004 [P] Crear los tipos de config en src/app/core/navigation/models/nav-item.model.ts según contracts/nav-config.md: `NavItemBase<K>`, `PageItemConfig`, `GroupItemConfig` y la unión `NavItemConfig` (data-model.md `NavItemConfig.id`, `NavItemConfig.label`, `NavItemConfig.icon`, `NavItemConfig.order`, `NavItemConfig.kind`, `PageItemConfig.route` como `` `/${string}` ``, `GroupItemConfig.children`)
- [x] T005 [P] Crear `MenuNode` en src/app/core/navigation/models/menu-node.model.ts (data-model.md `MenuNode.id`, `MenuNode.label`, `MenuNode.route`, `MenuNode.children`, `MenuNode.component`, `MenuNode.inputs`)
- [x] T006 [P] Crear `ConfigIssue` en src/app/core/navigation/models/config-issue.model.ts (data-model.md `ConfigIssue.itemId`, `ConfigIssue.problem`, `ConfigIssue.message`)
- [x] T007 [P] Crear los 7 puertos con su `InjectionToken` tipado en src/app/core/navigation/ports/ (`nav-config-source.port.ts`, `nav-item-handler.port.ts`, `nav-registry.port.ts`, `invalid-config-policy.port.ts`, `navigator.port.ts`, `document-title.port.ts`, `nav-store.port.ts`), con las firmas exactas de contracts/ports.md
- [x] T008 [P] Test de `HandlerRegistry` en src/app/core/navigation/adapters/handler-registry.spec.ts: resuelve por `kind`, devuelve `undefined` para un kind desconocido y lanza error si dos handlers declaran el mismo `kind`
- [x] T009 Implementar `HandlerRegistry` (implementa `NavRegistry`, inyecta `NAV_ITEM_HANDLERS`) en src/app/core/navigation/adapters/handler-registry.ts
- [x] T010 [P] Implementar `StaticNavConfigSource` (devuelve `of(config)` desde un token interno `NAV_STATIC_CONFIG`) en src/app/core/navigation/adapters/static-nav-config-source.ts
- [x] T011 [P] Test de `RouterNavigator` en src/app/core/navigation/adapters/router-navigator.spec.ts: `url` sigue a `NavigationEnd`, `segments()` ignora query y fragmento, y `status` pasa idle → loading → idle/error (research.md R7)
- [x] T012 Implementar `RouterNavigator` (implementa `Navigator`; único archivo del mecanismo que inyecta `Router`) en src/app/core/navigation/adapters/router-navigator.ts
- [x] T013 Crear el esqueleto de `provideNavigation(config)` en src/app/core/navigation/navigation.providers.ts que liga `NAV_STATIC_CONFIG`, `NAV_CONFIG_SOURCE`, `NAV_REGISTRY` y `NAV_NAVIGATOR` (los demás tokens se agregan en cada historia)

**Checkpoint**: modelos, puertos y adaptadores base listos

---

## Phase 3: User Story 1 - Abrir una opción del menú en el área central (Priority: P1) 🎯 MVP

**Goal**: menú plano generado desde la config; al elegir una página se navega a su ruta del
proyecto, el contenido aparece en el centro y la opción queda activa.

**Independent Test**: con las rutas `/inicio` y `/clientes` y una config de 2 páginas, elegir
cada una y verificar URL, contenido, opción activa y atrás del navegador.

### Tests for User Story 1 ⚠️

- [x] T014 [P] [US1] Test de `findActive` en src/app/core/navigation/domain/find-active.spec.ts: `/clientes` y `/clientes/123` activan `/clientes`; `/cliente` no coincide con `/clientes/123`; con `/reportes` y `/reportes/ventas`, la URL `/reportes/ventas/2026` activa la más específica; sin coincidencia devuelve `null` (research.md R4)
- [x] T015 [P] [US1] Test de `buildMenu` (caso válido) en src/app/core/navigation/domain/build-menu.spec.ts: ordena por `order` y ante empate respeta el orden de aparición (data-model.md `NavItemConfig.order`), y construye nodos con el handler resuelto del registry
- [x] T016 [P] [US1] Test de `NavSignalStore` en src/app/core/navigation/store/nav-signal-store.spec.ts con dobles de `NAV_CONFIG_SOURCE`, `NAV_REGISTRY` y `NAV_NAVIGATOR` provistos en sus tokens: `tree` refleja la config, `activeId` sigue a `url`, `open(node)` llama a `navigate(route)` y `retry()` delega en el navigator
- [x] T017 [P] [US1] E2E del flujo plano en e2e/navigation.spec.ts (reemplaza e2e/example.spec.ts): menú con Inicio y Clientes en orden, clic en Clientes cambia URL y contenido y marca `aria-current="page"`, `/clientes/123` mantiene Clientes activa, atrás vuelve a Inicio

### Implementation for User Story 1

- [x] T018 [P] [US1] Implementar `findActive(tree, segments)` en src/app/core/navigation/domain/find-active.ts: compara por segmentos completos contra `MenuNode.route`, gana el de más segmentos y devuelve `{ activeId, ancestorIds }` (data-model.md `NavigationState.activeId`)
- [x] T019 [US1] Implementar `buildMenu(config, registry)` en src/app/core/navigation/domain/build-menu.ts: recorre la config, resuelve el handler por `kind`, ordena hermanos (data-model.md `NavItemConfig.order`) y llama a `toMenuNode(item, children)`; devuelve `{ tree, issues }` con `issues` vacío por ahora
- [x] T020 [P] [US1] Crear `PageNodeComponent` en src/app/core/navigation/handlers/page-node.component.ts: `<a>` con `href` de la ruta, `aria-current="page"` cuando el nodo está activo (lee `NAV_STORE`), icono decorativo con `aria-hidden="true"` (data-model.md `NavItemConfig.icon`); el clic llama a `store.open(node)` y evita la recarga
- [x] T021 [US1] Implementar `PageHandler` (`NavItemHandler<PageItemConfig>`, `kind: 'page'`) en src/app/core/navigation/handlers/page.handler.ts: `toMenuNode` devuelve `route` (data-model.md `PageItemConfig.route`), `children: []` y `component: PageNodeComponent`
- [x] T022 [US1] Implementar `NavSignalStore` (implementa `NavStorePort`) en src/app/core/navigation/store/nav-signal-store.ts: `tree` con `toSignal` sobre `NAV_CONFIG_SOURCE` + `buildMenu`, `activeId` con `computed` + `findActive`, `status`, `open`, `retry` (data-model.md `NavigationState.tree`, `NavigationState.activeId`, `NavigationState.status`)
- [x] T023 [P] [US1] Crear `NavMenuComponent` en src/app/core/navigation/ui/nav-menu.component.ts: recibe `nodes` con `input()`, pinta `<ul>` y cada nodo con `NgComponentOutlet` (`component` + `inputs`), sin `@switch` por tipo (research.md R3)
- [x] T024 [US1] Crear `ShellComponent` en src/app/core/navigation/ui/shell.component.ts: `<nav aria-label="Principal">` con `NavMenuComponent` sobre `store.tree()`, `<main id="contenido" tabindex="-1">` con `<router-outlet>`, estado de carga y error con botón "Reintentar" según `store.status()` (FR-017, FR-018); inyecta solo `NAV_STORE`
- [x] T025 [US1] Ligar `PageHandler` (multi en `NAV_ITEM_HANDLERS`) y `NAV_STORE` (`useFactory: (): NavStorePort => inject(NavSignalStore)`) en src/app/core/navigation/navigation.providers.ts
- [x] T026 [P] [US1] Crear las páginas de demo `InicioPage`, `ClientesPage`, `ClienteDetallePage` y `NotFoundPage` (texto que identifica la vista, `<h1>`) en src/app/demo/
- [x] T027 [US1] Definir las rutas del proyecto en src/app/app.routes.ts con `loadComponent`: `''` → redirect a `inicio`, `inicio`, `clientes`, `clientes/:id`, `**` → `NotFoundPage`
- [x] T028 [US1] Crear src/app/nav.config.ts con Inicio y Clientes (`satisfies readonly NavItemConfig[]`), registrar `provideNavigation(navConfig)` en src/app/app.config.ts y montar `<app-shell />` en src/app/app.html / src/app/app.ts

**Checkpoint**: US1 funciona sola: menú plano, navegación, opción activa por segmentos

---

## Phase 4: User Story 2 - Menú jerárquico y enlaces directos (Priority: P2)

**Goal**: grupos anidados que se expanden y colapsan; un deep link expande los grupos de la
opción activa.

**Independent Test**: con el grupo Reportes (Ventas, Stock), abrir `/reportes/ventas` y ver
Ventas activa y Reportes expandido; clic en Reportes lo colapsa sin cambiar el contenido.

### Tests for User Story 2 ⚠️

- [ ] T029 [P] [US2] Ampliar src/app/core/navigation/domain/find-active.spec.ts: devuelve los `ancestorIds` de la opción activa en grupos anidados de varios niveles
- [ ] T030 [P] [US2] Ampliar src/app/core/navigation/store/nav-signal-store.spec.ts: `expanded` incluye los ancestros del activo al cambiar la URL; `toggle(id)` agrega y quita; un cambio posterior de opción activa vuelve a incluir sus ancestros (research.md R5)
- [ ] T031 [P] [US2] Ampliar e2e/navigation.spec.ts: clic en Reportes expande sin cambiar URL ni contenido; recargar en `/reportes/ventas` muestra Ventas activa y Reportes expandido; `/no-existe` muestra la vista no encontrado con el menú visible y sin opción activa

### Implementation for User Story 2

- [ ] T032 [P] [US2] Crear `GroupNodeComponent` en src/app/core/navigation-ui/group-node.component.ts: `<button aria-expanded aria-controls>` que llama a `store.toggle(id)` y, si está expandido, la lista de hijos con `NavMenuComponent` (Composite); nunca navega (FR-015)
- [ ] T033 [US2] Implementar `GroupHandler` (`NavItemHandler<GroupItemConfig>`, `kind: 'group'`) en src/app/core/navigation/handlers/group.handler.ts: `toMenuNode` con `kind: 'group'`, `route: null` y los `children` recibidos, sin componente (la visual lo pinta por `kind`) (data-model.md `GroupItemConfig.children`, `MenuNode.route`)
- [ ] T034 [US2] Agregar `expanded` (con `signal` y `computed`, sin `linkedSignal`: Angular 17.3 no lo tiene; ancestros del activo más los toggles del usuario) y `toggle(groupId)` a src/app/core/navigation/store/nav-signal-store.ts (data-model.md `NavigationState.expanded`)
- [ ] T035 [US2] Registrar `GroupHandler` (multi) en src/app/core/navigation/navigation.providers.ts y su renderer `group` → `GroupNodeComponent` en src/app/core/navigation-ui/navigation-ui.providers.ts
- [ ] T036 [P] [US2] Crear las páginas de demo `VentasPage` y `StockPage` en src/app/demo/ y sus rutas `reportes/ventas` y `reportes/stock` en src/app/app.routes.ts
- [ ] T037 [US2] Agregar el grupo Reportes (Ventas, Stock) a src/app/nav.config.ts (FR-022)

**Checkpoint**: US1 y US2 funcionan; el menú anidado refleja cualquier URL

---

## Phase 5: User Story 3 - El integrador agrega opciones y tipos sin tocar el núcleo (Priority: P2)

**Goal**: config inválida detectada (pantalla de error en desarrollo, omitir y registrar en
producción) y tipos nuevos sin editar menú, shell, store ni registry.

**Independent Test**: un unit test registra un handler de prueba (`kind: 'test'`) y su opción
aparece en el menú sin cambiar archivos del núcleo; una config con kind desconocido, id
duplicado y grupo vacío produce los 3 problemas con su opción.

### Tests for User Story 3 ⚠️

- [ ] T038 [P] [US3] Ampliar src/app/core/navigation/domain/build-menu.spec.ts: detecta `unknown-kind`, `duplicate-id` (conserva la primera aparición), `empty-group` (también cuando los hijos quedan todos inválidos), etiqueta vacía y los problemas que aporte `handler.validate`; omite opción y sus hijos (data-model.md `ConfigIssue.problem`, `NavItemConfig.id`, `NavItemConfig.label`, `NavItemConfig.kind`, `GroupItemConfig.children`)
- [ ] T039 [P] [US3] Test de extensión (OCP) en src/app/core/navigation/navigation.providers.spec.ts: con `provideNavigation(config)` más un handler de prueba `kind: 'test'` registrado con `multi: true`, la opción de ese tipo aparece en `store.tree()` (SC-002)
- [ ] T040 [P] [US3] Tests de políticas en src/app/core/navigation/adapters/config-policies.spec.ts: `StrictConfigPolicy.blocksUi` es `true`; `LenientConfigPolicy.report` hace `console.warn` con opción y problema por cada issue
- [ ] T041 [P] [US3] Ampliar src/app/core/navigation/store/nav-signal-store.spec.ts: `issues` expone los problemas, `showErrors` es `true` solo con política strict e issues no vacíos, y la política recibe `report(issues)` (data-model.md `NavigationState.issues`, `NavigationState.showErrors`)

### Implementation for User Story 3

- [ ] T042 [US3] Completar la validación de src/app/core/navigation/domain/build-menu.ts: problemas generales (`unknown-kind`, `duplicate-id`, `empty-group`, etiqueta vacía), problemas de `handler.validate`, omisión de opciones inválidas, y `PageHandler.validate` en src/app/core/navigation/handlers/page.handler.ts sin reglas extra (data-model.md `ConfigIssue.problem`, `NavItemConfig.label`, `GroupItemConfig.children`)
- [ ] T043 [P] [US3] Implementar `StrictConfigPolicy` y `LenientConfigPolicy` (implementan `InvalidConfigPolicy`) en src/app/core/navigation/adapters/strict-config-policy.ts y src/app/core/navigation/adapters/lenient-config-policy.ts (research.md R2)
- [ ] T044 [US3] Agregar `issues`, `showErrors` y la llamada a `policy.report(issues)` en src/app/core/navigation/store/nav-signal-store.ts
- [ ] T045 [P] [US3] Crear `ConfigErrorsComponent` en src/app/core/navigation-ui/config-errors.component.ts: lista cada `ConfigIssue` con opción y mensaje, con `role="alert"` y encabezado
- [ ] T046 [US3] Mostrar `ConfigErrorsComponent` en src/app/core/navigation-ui/shell.component.ts cuando `store.showErrors()` es `true`
- [ ] T047 [US3] Ligar `NAV_INVALID_CONFIG_POLICY` con `isDevMode() ? StrictConfigPolicy : LenientConfigPolicy` en src/app/core/navigation/navigation.providers.ts

**Checkpoint**: config inválida controlada en ambos modos; extensión por tipo verificada

---

## Phase 6: User Story 4 - Navegación accesible y adaptable (Priority: P2)

**Goal**: foco y título al abrir una opción, menú colapsable en pantalla chica, 0 violaciones
AXE.

**Independent Test**: recorrer el flujo solo con teclado; al abrir una opción el foco está en
`<main>` y el título cambia; bajo 768 px el botón "Menú" abre y cierra el menú; AXE sin
violaciones.

### Tests for User Story 4 ⚠️

- [ ] T048 [P] [US4] Ampliar src/app/core/navigation/store/nav-signal-store.spec.ts con un doble de `NAV_DOCUMENT_TITLE`: al cambiar la opción activa se llama `set(label)` con la etiqueta (data-model.md `NavItemConfig.label`)
- [ ] T049 [P] [US4] E2E de accesibilidad en e2e/navigation.a11y.spec.ts: recorrido solo con teclado (Tab, Enter, Espacio), foco en `#contenido` tras navegar, título del documento, viewport < 768 px con botón "Menú" (`aria-expanded`), y AXE con `@axe-core/playwright` sin violaciones en `/inicio`, `/reportes/ventas` y con el menú móvil abierto

### Implementation for User Story 4

- [ ] T050 [P] [US4] Implementar `AngularDocumentTitle` (implementa `DocumentTitle`, único archivo que inyecta `Title`) en src/app/core/navigation/adapters/angular-document-title.ts y ligarlo a `NAV_DOCUMENT_TITLE` en src/app/core/navigation/navigation.providers.ts
- [ ] T051 [US4] En src/app/core/navigation/store/nav-signal-store.ts, actualizar el título con la etiqueta de la opción activa cuando cambia (FR-019)
- [ ] T052 [US4] En src/app/core/navigation-ui/shell.component.ts, mover el foco a `<main id="contenido">` tras cada navegación terminada (`afterNextRender` al cambiar `store.activeId`/URL), agregar el enlace "Saltar al contenido" y el botón "Menú" con `aria-expanded`/`aria-controls` y estado local; cerrar el menú al navegar en pantalla chica (research.md R8, R9)
- [ ] T053 [US4] Estilos del shell en src/app/core/navigation-ui/shell.component.ts (o su `.scss`): layout menú + centro, breakpoint `48rem`, foco visible y contraste AA en estado activo (`aria-current`) y hover

**Checkpoint**: todas las historias funcionan y cumplen accesibilidad

---

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T054 [P] Actualizar docs/arquitectura/01-navegacion-config-driven.md si los nombres finales difieren de la propuesta (puertos `NAV_NAVIGATOR`, `NAV_DOCUMENT_TITLE`, `NAV_INVALID_CONFIG_POLICY`)
- [ ] T055 [P] Verificar que ninguna clase concreta del mecanismo se importe para inyectar fuera de src/app/core/navigation/navigation.providers.ts (grep de `inject(` contra clases; constitución, Restricciones)
- [ ] T056 Correr la verificación automática de quickstart.md (lint, tsc app y e2e, `ng test --watch=false`, `npm run e2e`) y la verificación manual de specs/001-config-driven-navigation/quickstart.md

---

## Phase 8: Refactor, núcleo sin visual (hacer antes de US2)

**Purpose**: el mecanismo se aportará a onesystem (Angular 17.3) y debe inyectarse en cualquier visual. El núcleo (`src/app/core/navigation/`) no contiene componentes ni APIs posteriores a Angular 17.3; la visual por defecto vive aparte en `src/app/core/navigation-ui/` y elige el componente por `kind`. Los permisos quedan fuera, con el punto de extensión abierto.

- [ ] T057 [P] Ampliar src/app/core/navigation/domain/build-menu.spec.ts y src/app/core/navigation/store/nav-signal-store.spec.ts: los nodos del árbol traen `kind`, `icon`, `route` y `children`, y no traen `component` ni `inputs` (data-model.md `MenuNode`)
- [ ] T058 [P] Test de arquitectura en src/app/core/navigation/navigation.arquitectura.spec.ts: ningún archivo del núcleo (salvo los `*.spec.ts`) contiene `@Component`, `@Service`, `linkedSignal`, `NgComponentOutlet` ni `Type<unknown>`; leer los fuentes con `import.meta.glob` en modo `?raw` o el mecanismo equivalente que ya exista en el proyecto
- [ ] T059 [P] Test de la visual en src/app/core/navigation-ui/nav-menu.component.spec.ts: `NavMenuComponent` pinta cada nodo con el componente registrado para su `kind` en `NAV_NODE_RENDERERS` y omite sin error un `kind` sin renderer
- [ ] T060 Quitar `component` e `inputs` de `MenuNode` en src/app/core/navigation/models/menu-node.model.ts, agregar `kind` e `icon`, y ajustar `PageHandler` en src/app/core/navigation/handlers/page.handler.ts
- [ ] T061 Crear src/app/core/navigation-ui/: mover ahí `ui/nav-menu.component.ts`, `ui/shell.component.ts`, sus estilos y `handlers/page-node.component.ts`; crear el token `NAV_NODE_RENDERERS` (`Record<string, Type<unknown>>`) y `provideNavigationUi()` en src/app/core/navigation-ui/navigation-ui.providers.ts con el renderer `page`; `NavMenuComponent` resuelve el componente por `kind`; registrar `provideNavigationUi()` en src/app/app.config.ts
- [ ] T062 [P] Reemplazar `@Service({ autoProvided: false })` por `@Injectable()` en `HandlerRegistry`, `RouterNavigator`, `StaticNavConfigSource`, `PageHandler` y `NavSignalStore` (compatibilidad con Angular 17.3)
- [ ] T063 [P] Actualizar docs/arquitectura/01-navegacion-config-driven.md: núcleo sin visual, capa `navigation-ui` y cómo conectar un menú propio a `NAV_STORE`

**Checkpoint**: el núcleo no depende de ningún componente; la visual es reemplazable.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias
- **Foundational (Phase 2)**: depende de Setup; bloquea todas las historias
- **US1 (Phase 3)**: depende de Foundational
- **Refactor (Phase 8)**: depende de US1; **se hace antes de US2** (núcleo sin visual, Angular 17.3)
- **US2, US3, US4 (Phases 4–6)**: dependen del refactor (usan el store y la visual que deja); entre sí son independientes
- **Polish (Phase 7)**: después de las historias que se quieran entregar

### Dentro de cada historia

- Tests primero (deben fallar), luego dominio → handlers/componentes → store → shell → providers → demo
- `nav-signal-store.ts`, `shell.component.ts`, `navigation.providers.ts`, `nav-signal-store.spec.ts` y `e2e/navigation.spec.ts` se tocan en varias historias: no paralelizar tareas que comparten archivo

### Parallel Opportunities

- Phase 2: T004, T005, T006, T007 en paralelo; luego T008/T010/T011 en paralelo
- US1: tests T014–T017 en paralelo; T018, T020, T023, T026 en paralelo
- US2, US3 y US4 pueden avanzar en paralelo tras US1, coordinando los archivos compartidos

---

## Parallel Example: User Story 1

```bash
# Tests de US1 juntos:
Task: "Test de findActive en src/app/core/navigation/domain/find-active.spec.ts"
Task: "Test de buildMenu en src/app/core/navigation/domain/build-menu.spec.ts"
Task: "Test de NavSignalStore en src/app/core/navigation/store/nav-signal-store.spec.ts"
Task: "E2E del flujo plano en e2e/navigation.spec.ts"

# Piezas independientes de US1 juntas:
Task: "findActive en src/app/core/navigation/domain/find-active.ts"
Task: "PageNodeComponent en src/app/core/navigation/handlers/page-node.component.ts"
Task: "NavMenuComponent en src/app/core/navigation/ui/nav-menu.component.ts"
Task: "Páginas de demo en src/app/demo/"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 + Phase 2
2. Phase 3 (US1): menú plano que navega a rutas del proyecto
3. **Validar** con su e2e y los pasos 1–3 y 7 de quickstart.md

### Incremental Delivery

1. Setup + Foundational
2. US1 → MVP
3. US2 → menú anidado y deep links
4. US3 → validación y extensión por tipo
5. US4 → foco, título, móvil y AXE
6. Polish → quickstart completo

---

## Notes

- Commit por tarea o grupo lógico; el hook de husky corre ESLint y Prettier
- Ningún `any`, `as` para silenciar ni `!` sin justificar (constitución V)
- Ningún `switch`/`if` por `kind` fuera de los handlers (constitución III)
