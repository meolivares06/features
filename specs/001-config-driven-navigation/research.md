# Research: Shell de navegación config-driven

Fase 0 del plan. Cada punto resuelve una incógnita técnica del contexto o una regla de la
constitución v2.0.0 que necesitaba una decisión concreta.

## R1. Cómo cumplir "siempre una abstracción por token" con servicios de Angular

- **Decision:** el código del mecanismo no inyecta `Router` ni `Title` directamente. Dos puertos
  pequeños los envuelven: `NAV_NAVIGATOR` (URL actual como signal, estado de navegación,
  `navigate`, `retry`) y `NAV_DOCUMENT_TITLE` (`set(label)`). Sus adaptadores
  (`RouterNavigator`, `AngularDocumentTitle`) son las únicas clases que tocan esas APIs.
  `DestroyRef`, `DOCUMENT` y similares ya son tokens del framework y se inyectan tal cual.
- **Rationale:** el principio II pide que componentes, servicios y stores inyecten solo tokens. Con
  los puertos, el store se testea sin `Router` real (dobles en el mismo token, principio VIII).
- **Alternatives considered:** inyectar `Router` directo (más simple, pero viola II y obliga a
  `RouterTestingHarness` en tests del store); un único puerto "plataforma" con todo (viola ISP).

## R2. Validación de la config: desarrollo frente a producción

- **Decision:** la validación es una función pura que devuelve el árbol válido y la lista de
  problemas. Qué hacer con los problemas lo decide un puerto Strategy,
  `NAV_INVALID_CONFIG_POLICY`, con dos implementaciones: `StrictConfigPolicy` (desarrollo: expone
  los problemas para la pantalla de error) y `LenientConfigPolicy` (producción: omite y registra
  con `console.warn`). `provideNavigation()` elige con `isDevMode()`.
- **Rationale:** la clarificación 5 exige dos comportamientos; es un punto de extensión real
  (principio IV) y deja el `isDevMode()` en la raíz de composición, no repartido.
- **Alternatives considered:** `if (isDevMode())` dentro del store (condicional por entorno en
  lógica de negocio, difícil de testear); lanzar excepción siempre (rompe producción).

## R3. Cómo renderiza el menú tipos que no conoce (OCP)

- **Decision:** cada handler produce un `MenuNode` con el **componente** que lo pinta y sus
  inputs. `NavMenuComponent` recorre nodos y usa `NgComponentOutlet`; no hay `@switch` por
  `kind`. `PageNodeComponent` pinta un enlace; `GroupNodeComponent` pinta el botón de
  despliegue y vuelve a usar la lista para sus hijos (Composite).
- **Rationale:** un tipo nuevo trae su propio componente de nodo; menú, shell y registry no
  cambian (FR-008, SC-002).
- **Alternatives considered:** `@switch (node.kind)` en el template (cada tipo nuevo edita el
  menú); `TemplateRef` registrados (más ceremonioso, igual resultado).

## R4. Opción activa por segmentos

- **Decision:** función pura `findActive(tree, url)`: se parsea la URL con el `UrlTree` del
  router (sin query ni fragmento), se compara por segmentos completos contra la `route` de cada
  página y gana la de más segmentos. Devuelve el id activo y la cadena de grupos ancestros.
- **Rationale:** clarificación 4 (corregida): `/clientes/123` marca `/clientes`; `/cliente` no
  coincide; gana la más específica.
- **Alternatives considered:** `routerLinkActive` (no resuelve "gana la más específica" entre
  opciones; marcaría `/reportes` y `/reportes/ventas` a la vez); comparar strings con
  `startsWith` (falla con `/cliente`).

## R5. Grupos expandidos

- **Decision:** `expanded` es un `linkedSignal` que parte de los ancestros de la opción activa y
  acepta `toggle(id)` del usuario. Cuando cambia la opción activa, vuelve a incluir sus
  ancestros.
- **Rationale:** cubre FR-012 (deep link expande) y FR-015 (el usuario expande/colapsa) sin
  `effect` que escriba signals.
- **Alternatives considered:** `effect` sincronizando dos signals (patrón desaconsejado);
  expandir todo (no cumple el comportamiento pedido).

## R6. Carga de la config (local hoy, API mañana)

- **Decision:** `NavConfigSource.load(): Observable<readonly NavItemConfig[]>`. Hoy
  `StaticNavConfigSource` devuelve `of(config)`; mañana un `HttpNavConfigSource` usa
  `HttpClient`. El store la consume con `toSignal`.
- **Rationale:** `Observable` es el contrato natural de `HttpClient`; cambiar de fuente es cambiar
  un provider (FR-004).
- **Alternatives considered:** `Promise` (obliga a convertir en el adaptador HTTP); `resource()`
  en el puerto (acopla el contrato a una API de Angular).

## R7. Estado de carga y error del contenido (lazy)

- **Decision:** el adaptador `RouterNavigator` traduce eventos del router a
  `status: Signal<'idle' | 'loading' | 'error'>`: `NavigationStart` → loading,
  `NavigationEnd`/`NavigationCancel` → idle, `NavigationError` → error y guarda la URL fallida
  para `retry()`. El shell muestra el estado en el área central.
- **Rationale:** las rutas son del proyecto, pero el estado de navegación es observable sin
  tocarlas (FR-018).
- **Alternatives considered:** manejar errores en cada `loadComponent` del proyecto (repite
  código y no lo controla el mecanismo).

## R8. Accesibilidad del menú

- **Decision:** patrón WAI-ARIA "disclosure navigation": `<nav aria-label>` con listas; las
  páginas son `<a>` con `aria-current="page"` cuando están activas; los grupos son `<button
aria-expanded aria-controls>`. No se usa `role="menu"` (es para menús de aplicación tipo
  escritorio y exige teclado con flechas). Tras `NavigationEnd` se mueve el foco a
  `<main tabindex="-1">` y se actualiza el título.
- **Rationale:** es el patrón recomendado por WAI-ARIA APG para navegación de sitio; cumple el
  principio VII y FR-019/FR-021 con HTML nativo y Tab/Enter/Espacio.
- **Alternatives considered:** `role="menu"`/`menuitem` (anuncia un menú de aplicación y obliga a
  manejar flechas; peor experiencia con lector de pantalla para navegación).

## R9. Pantalla chica

- **Decision:** breakpoint `48rem` (768 px) en CSS. Por debajo, el menú se oculta y aparece un
  botón "Menú" con `aria-expanded`/`aria-controls`; el estado abierto es un signal local del
  shell. Al navegar en pantalla chica el menú se cierra.
- **Rationale:** el proyecto no tenía breakpoint; 768 px es el corte móvil/tablet más común.
  Sin dependencias nuevas (no hay CDK instalado).
- **Alternatives considered:** `BreakpointObserver` de `@angular/cdk` (dependencia nueva para una
  media query).

## R10. Auditoría AXE automática

- **Decision:** agregar `@axe-core/playwright` (devDependency) y correr AXE en el e2e del flujo
  completo.
- **Rationale:** la constitución (VII) y SC-006 exigen "0 violaciones AXE"; es la forma estándar
  de medirlo en el navegador real.
- **Alternatives considered:** solo revisión manual (no es verificable en CI).

## R11. Icono

- **Decision:** `icon` es un texto opcional (por ejemplo un emoji o un carácter) que se pinta con
  `aria-hidden="true"` antes de la etiqueta. No se agrega librería de iconos.
- **Rationale:** la spec lo pide opcional y sin sistema de iconos definido; una librería es
  alcance no pedido.
- **Alternatives considered:** Material Icons / SVG sprite (dependencia y decisiones de diseño que
  nadie pidió).
