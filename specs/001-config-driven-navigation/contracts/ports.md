# Contrato: puertos del mecanismo de navegación

Cada puerto es una interfaz + su `InjectionToken` tipado, en
`src/app/core/navigation/ports/<nombre>.port.ts` (principio II). Solo firmas: las
implementaciones se ligan en `provideNavigation()`.

## Salida (de dónde salen los datos)

```ts
// nav-config-source.port.ts
export interface NavConfigSource {
  load(): Observable<readonly NavItemConfig[]>;
}
export const NAV_CONFIG_SOURCE = new InjectionToken<NavConfigSource>('NavConfigSource');

// navigator.port.ts  (adaptador sobre Router)
export type NavigationStatus = 'idle' | 'loading' | 'error';
export interface Navigator {
  readonly url: Signal<string>;
  readonly status: Signal<NavigationStatus>;
  navigate(route: string): void;
  retry(): void;
  /** Parte la URL en segmentos de ruta (sin query ni fragmento). */
  segments(url: string): readonly string[];
}
export const NAV_NAVIGATOR = new InjectionToken<Navigator>('Navigator');

// document-title.port.ts  (adaptador sobre Title)
export interface DocumentTitle {
  set(label: string): void;
}
export const NAV_DOCUMENT_TITLE = new InjectionToken<DocumentTitle>('DocumentTitle');
```

## Extensión (Strategy + Registry)

```ts
// nav-item-handler.port.ts
export interface NavItemHandler<C extends NavItemConfig = NavItemConfig> {
  readonly kind: C['kind'];
  /** Problemas propios del tipo (además de los generales: id duplicado, kind desconocido). */
  validate(item: C): readonly string[];
  /** Construye el nodo del menú; `children` ya viene validado y ordenado. */
  toMenuNode(item: C, children: readonly MenuNode[]): MenuNode;
}
/** multi: true — cada tipo registra su handler en provideNavigation(). */
export const NAV_ITEM_HANDLERS = new InjectionToken<readonly NavItemHandler[]>('NavItemHandlers');

// nav-registry.port.ts
export interface NavRegistry {
  resolve(kind: string): NavItemHandler | undefined;
}
export const NAV_REGISTRY = new InjectionToken<NavRegistry>('NavRegistry');

// invalid-config-policy.port.ts
export interface InvalidConfigPolicy {
  /** true: el shell muestra la pantalla de error (desarrollo). */
  readonly blocksUi: boolean;
  report(issues: readonly ConfigIssue[]): void;
}
export const NAV_INVALID_CONFIG_POLICY = new InjectionToken<InvalidConfigPolicy>(
  'InvalidConfigPolicy',
);
```

## Entrada (lo que la presentación lee y pide)

```ts
// nav-store.port.ts
export interface NavStorePort {
  readonly tree: Signal<readonly MenuNode[]>;
  readonly issues: Signal<readonly ConfigIssue[]>;
  readonly showErrors: Signal<boolean>;
  readonly activeId: Signal<string | null>;
  readonly expanded: Signal<ReadonlySet<string>>;
  readonly status: Signal<NavigationStatus>;
  open(node: MenuNode): void; // navega si tiene ruta
  toggle(groupId: string): void; // expande/colapsa
  retry(): void;
}
export const NAV_STORE = new InjectionToken<NavStorePort>('NavStore');
```

## Raíz de composición

```ts
// navigation.providers.ts — ÚNICO lugar que conoce implementaciones
export function provideNavigation(config: readonly NavItemConfig[]): Provider[];
```

Liga: `NAV_CONFIG_SOURCE` → `StaticNavConfigSource(config)`, `NAV_ITEM_HANDLERS` (multi) →
`PageHandler`, `GroupHandler`, `NAV_REGISTRY` → `HandlerRegistry`, `NAV_NAVIGATOR` →
`RouterNavigator`, `NAV_DOCUMENT_TITLE` → `AngularDocumentTitle`,
`NAV_INVALID_CONFIG_POLICY` → `isDevMode() ? StrictConfigPolicy : LenientConfigPolicy`,
`NAV_STORE` → `NavSignalStore` (con `useFactory: (): NavStorePort => inject(NavSignalStore)`).
