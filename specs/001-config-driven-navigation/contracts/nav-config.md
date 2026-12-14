# Contrato: configuración del menú (lo que escribe el integrador)

Archivo de la app: `src/app/nav.config.ts`. Se pasa a `provideNavigation()` en `app.config.ts`.

```ts
interface NavItemBase<K extends string> {
  readonly id: string;
  readonly label: string;
  readonly icon?: string;
  readonly order: number;
  readonly kind: K;
}

export interface PageItemConfig extends NavItemBase<'page'> {
  /** Ruta interna absoluta que ya existe en app.routes.ts. */
  readonly route: `/${string}`;
}

export interface GroupItemConfig extends NavItemBase<'group'> {
  readonly children: readonly NavItemConfig[];
}

export type NavItemConfig = PageItemConfig | GroupItemConfig;
```

## Ejemplo (demo)

```ts
export const navConfig = [
  { id: 'inicio', label: 'Inicio', order: 1, kind: 'page', route: '/inicio' },
  { id: 'clientes', label: 'Clientes', order: 2, kind: 'page', route: '/clientes' },
  {
    id: 'reportes',
    label: 'Reportes',
    order: 3,
    kind: 'group',
    children: [
      { id: 'ventas', label: 'Ventas', order: 1, kind: 'page', route: '/reportes/ventas' },
      { id: 'stock', label: 'Stock', order: 2, kind: 'page', route: '/reportes/stock' },
    ],
  },
] as const satisfies readonly NavItemConfig[];
```

## Reglas

| Regla                                    | Dónde se detecta                    |
| ---------------------------------------- | ----------------------------------- |
| Campo faltante / tipo incorrecto         | Compilación (`satisfies`)           |
| `route` que no empieza con `/`           | Compilación (template literal)      |
| `kind` sin handler registrado            | Runtime, al cargar (`unknown-kind`) |
| `id` repetido                            | Runtime (`duplicate-id`)            |
| Grupo sin hijos (o sin hijos válidos)    | Runtime (`empty-group`)             |
| `route` que no existe en `app.routes.ts` | No se valida (mejora futura)        |

## Agregar un tipo nuevo

1. Definir `FooItemConfig extends NavItemBase<'foo'>` y sumarlo a la unión `NavItemConfig`.
2. Crear `FooHandler implements NavItemHandler<FooItemConfig>` y su componente de nodo.
3. Registrarlo en `provideNavigation()`:
   `{ provide: NAV_ITEM_HANDLERS, useClass: FooHandler, multi: true }`.

Menú, shell, store y registry no cambian.
