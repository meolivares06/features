# Data Model: Shell de navegación config-driven

Entidades del mecanismo. Los contratos TypeScript están en [contracts/](./contracts/).

## NavItemConfig (configuración, escrita por el integrador)

Unión discriminada por `kind`: `PageItemConfig | GroupItemConfig`.

| Campo   | Tipo     | Obligatorio | Regla                                                     |
| ------- | -------- | ----------- | --------------------------------------------------------- |
| `id`    | `string` | Sí          | Único en todo el árbol (validación en runtime).           |
| `label` | `string` | Sí          | No vacío. Es el texto del menú y el título del documento. |
| `icon`  | `string` | No          | Decorativo (`aria-hidden`).                               |
| `order` | `number` | Sí          | Orden entre hermanos; empate → orden de aparición.        |
| `kind`  | `string` | Sí          | Debe tener un handler registrado.                         |

**PageItemConfig** (`kind: 'page'`)

| Campo   | Tipo     | Regla                                                                                                   |
| ------- | -------- | ------------------------------------------------------------------------------------------------------- |
| `route` | `string` | Ruta interna absoluta (empieza con `/`). Debe existir en `app.routes.ts`; no se valida (mejora futura). |

**GroupItemConfig** (`kind: 'group'`)

| Campo      | Tipo                       | Regla                   |
| ---------- | -------------------------- | ----------------------- |
| `children` | `readonly NavItemConfig[]` | Al menos 1 hijo válido. |

Errores de forma (campo faltante, tipo incorrecto) los detecta el compilador con `satisfies`.

## ConfigIssue (resultado de validar)

| Campo     | Tipo                                                          | Descripción                                                 |
| --------- | ------------------------------------------------------------- | ----------------------------------------------------------- |
| `itemId`  | `string`                                                      | Opción con el problema.                                     |
| `problem` | `'unknown-kind' \| 'duplicate-id' \| 'empty-group' \| string` | Código del problema; los handlers pueden aportar los suyos. |
| `message` | `string`                                                      | Texto legible para la pantalla de error y la consola.       |

Reglas de producción (política lenient):

- Opción con problema → se omite (con todos sus hijos).
- Id duplicado → se conserva la primera aparición (recorrido en profundidad).
- Grupo que queda sin hijos válidos → se omite y se reporta `empty-group`.

## MenuNode (modelo del nodo, producido por un handler; sin visual)

| Campo      | Tipo                  | Descripción                                        |
| ---------- | --------------------- | -------------------------------------------------- |
| `id`       | `string`              | Id de la opción.                                   |
| `label`    | `string`              | Etiqueta.                                          |
| `route`    | `string \| null`      | Ruta destino si es navegable; `null` en grupos.    |
| `children` | `readonly MenuNode[]` | Hijos ya validados y ordenados (vacío en páginas). |
| `kind`     | `string`              | Tipo de opción; la visual decide cómo pintarlo.    |
| `icon`     | `string               | undefined`                                         | Nombre del icono, si la opción lo tiene. |

## NavigationState (estado del store, derivado)

| Campo        | Tipo                                     | Origen                                                                                                   |
| ------------ | ---------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `tree`       | `Signal<readonly MenuNode[]>`            | Config → validación → handlers → orden.                                                                  |
| `issues`     | `Signal<readonly ConfigIssue[]>`         | Validación; la política decide si se muestran.                                                           |
| `showErrors` | `Signal<boolean>`                        | `true` solo con política strict y `issues` no vacío.                                                     |
| `activeId`   | `Signal<string \| null>`                 | `findActive(tree, url)`: prefijo por segmentos, gana la más específica.                                  |
| `expanded`   | `WritableSignal<ReadonlySet<string>>`    | `signal` + `computed` (sin `linkedSignal`, compatible con Angular 17.3): ancestros del activo + toggles. |
| `status`     | `Signal<'idle' \| 'loading' \| 'error'>` | Del puerto `NAV_NAVIGATOR`.                                                                              |

### Transiciones

```text
URL cambia ──► activeId recalculado ──► expanded = expanded ∪ ancestros(activeId)
                                    └─► título = label del activo (si hay)
toggle(groupId) ──► expanded con groupId agregado o quitado
navegación: idle ──Start──► loading ──End/Cancel──► idle
                                   └──Error──► error ──retry()──► loading
```
