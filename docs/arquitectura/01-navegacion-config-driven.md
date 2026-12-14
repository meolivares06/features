# 01 · Navegación config-driven (menú + área central)

Documenta el mecanismo de la spec `specs/001-config-driven-navigation/spec.md` (con sus
clarificaciones del 2026-12-14) y las reglas de [la constitución](../../.specify/memory/constitution.md)
v2.0.0. Los nombres de tokens y clases son una **propuesta**: se confirman en `/speckit-plan`, y
si cambian se actualiza este documento.

## Idea en una línea

Una config tipada → un registry de handlers (uno por `kind`) → genera **las opciones del menú**.
Cada página apunta a una **ruta que define el proyecto**; el mecanismo navega a ella y marca la
opción activa, pero no crea ni modifica rutas. Todo se inyecta por token; solo
`provideNavigation()` conoce las implementaciones.

## 1. Piezas y dependencias

Las flechas punteadas son "depende del contrato (token)". Las sólidas son "la raíz de composición
liga la implementación al token".

```mermaid
flowchart LR
  subgraph config["Config del menú (fuente de verdad)"]
    CFG["nav.config.ts<br/>NavItemConfig[]<br/>(satisfies)"]
  end

  subgraph project["Proyecto Angular (fuera del mecanismo)"]
    ROUTES["app.routes.ts<br/>rutas, raíz, redirecciones,<br/>'no encontrado'"]
  end

  subgraph ports["Puertos (interfaz + InjectionToken)"]
    P_SRC["NAV_CONFIG_SOURCE<br/>salida: de dónde sale la config"]
    P_HND["NAV_ITEM_HANDLERS<br/>multi: un handler por kind"]
    P_REG["NAV_REGISTRY<br/>resuelve handler por kind"]
    P_STO["NAV_STORE<br/>entrada: árbol del menú + activo"]
  end

  subgraph impl["Implementaciones (solo las conoce provideNavigation)"]
    I_SRC["StaticNavConfigSource<br/>(mañana: HttpNavConfigSource)"]
    I_PAGE["PageHandler"]
    I_GROUP["GroupHandler"]
    I_REG["NavRegistry"]
    I_STO["NavSignalStore"]
  end

  subgraph ui["Presentación"]
    SHELL["ShellComponent<br/>layout menú + centro"]
    MENU["NavMenuComponent<br/>recursivo (Composite)"]
    OUT["router-outlet<br/>área central"]
  end

  ROOT{{"provideNavigation()<br/>raíz de composición"}}

  CFG --> I_SRC
  ROOT ==> I_SRC & I_PAGE & I_GROUP & I_REG & I_STO
  I_SRC -. implementa .-> P_SRC
  I_PAGE & I_GROUP -. implementan .-> P_HND
  I_REG -. implementa .-> P_REG
  I_STO -. implementa .-> P_STO

  I_REG -. inyecta .-> P_HND
  I_STO -. inyecta .-> P_SRC
  I_STO -. inyecta .-> P_REG
  SHELL -. inyecta .-> P_STO
  MENU -. inyecta .-> P_STO
  SHELL --> MENU
  SHELL --> OUT
  ROUTES --> OUT
  CFG -. "route: apunta a una ruta existente" .-> ROUTES
```

| Pieza                   | Patrón             | Responsabilidad única                                                                     |
| ----------------------- | ------------------ | ----------------------------------------------------------------------------------------- |
| `nav.config.ts`         | —                  | Describe las opciones del menú. No tiene lógica.                                          |
| `app.routes.ts`         | —                  | Del proyecto: define todas las rutas. El mecanismo no las toca ni (por ahora) valida.     |
| `NAV_CONFIG_SOURCE`     | Port / Adapter     | Entrega la config (estática hoy, API mañana).                                             |
| `NavItemHandler<K>` × N | Strategy           | Sabe todo de **un** `kind`: cómo se valida, cómo se ve en el menú y qué hace al elegirla. |
| `NAV_REGISTRY`          | Registry + Factory | Indexa los handlers por `kind` y construye el nodo del menú de cada opción.               |
| `NAV_STORE`             | Port de entrada    | Árbol del menú válido, opción activa, grupos expandidos (signals).                        |
| `NavMenuComponent`      | Composite          | Pinta un nodo y se repite para sus hijos. No conoce tipos concretos.                      |
| `ShellComponent`        | —                  | Layout. Solo conoce `NAV_STORE` y el `router-outlet`.                                     |

## 2. Modelo de tipos

El `kind` discrimina; el genérico ata cada `kind` con su forma. Un `kind` no manejado no compila
(chequeo exhaustivo con `never`).

```mermaid
classDiagram
  class NavItemBase~K~ {
    +id: string
    +label: string
    +icon?: string
    +order: number
    +kind: K
  }
  class PageItem {
    +kind: "page"
    +route: string
  }
  class GroupItem {
    +kind: "group"
    +children: NavItemConfig[]
  }
  class NavItemHandler~K~ {
    <<interface>>
    +kind: K
    +validate(item) string[]
    +toMenuNode(item) MenuNode
  }
  class NavRegistry {
    <<interface>>
    +resolve(kind) NavItemHandler | undefined
  }
  NavItemBase <|-- PageItem
  NavItemBase <|-- GroupItem
  GroupItem o-- NavItemBase : children (Composite)
  NavRegistry o-- NavItemHandler : multi-provider
```

`NavItemConfig = PageItem | GroupItem`. `PageItem.route` es una ruta interna que ya existe en
`app.routes.ts`; un grupo no tiene ruta.

## 3. Arranque: de la config al menú

No se generan rutas: el arranque solo valida la config y arma el árbol del menú.

```mermaid
sequenceDiagram
  autonumber
  participant Sto as NAV_STORE
  participant Src as NAV_CONFIG_SOURCE
  participant Reg as NAV_REGISTRY
  participant UI as Shell / menú

  Sto->>Src: load()
  Src-->>Sto: NavItemConfig[]
  loop cada ítem (recursivo en grupos)
    Sto->>Reg: resolve(item.kind)
    alt kind no registrado, id duplicado o grupo sin hijos
      alt desarrollo
        Sto-->>UI: pantalla de error con opción y problema
      else producción
        Sto->>Sto: omite la opción + console.warn(opción, problema)
      end
    else válido
      Reg-->>Sto: handler.toMenuNode(item)
    end
  end
  Note over Sto: grupos sin hijos válidos se omiten;<br/>con ids repetidos se conserva el primero
  Sto-->>UI: árbol del menú (signal)
```

## 4. Clic en una opción y opción activa

```mermaid
sequenceDiagram
  autonumber
  actor U as Usuario
  participant M as NavMenuComponent
  participant S as NAV_STORE
  participant R as Router
  participant O as router-outlet (centro)

  alt kind = group
    U->>M: elige "Reportes"
    M->>S: toggle(expandido)
  else kind = page
    U->>M: elige "Clientes"
    M->>R: navigateByUrl("/clientes")
    R->>O: renderiza lo que define app.routes.ts
    R-->>S: NavigationEnd(url)
    S->>S: activo = opción cuya route es prefijo de url<br/>por segmentos; gana la más específica
    S-->>M: signal: marca activo, expande sus grupos
    O-->>U: foco al contenido + título del documento
  end
```

Ejemplos de la opción activa: en `/clientes/123` queda activa `/clientes`; en
`/reportes/ventas/2026` gana `/reportes/ventas` sobre `/reportes`; `/cliente` no coincide con
`/clientes/123`.

## 5. Agregar un tipo nuevo (OCP)

```mermaid
flowchart LR
  A["1. Definir FooItem<br/>(kind: 'foo')"] --> B["2. Agregarlo a la unión<br/>NavItemConfig"]
  B --> C["3. Crear FooHandler<br/>implements NavItemHandler&lt;'foo'&gt;"]
  C --> D["4. Registrarlo en provideNavigation()<br/>{ provide: NAV_ITEM_HANDLERS,<br/>useClass: FooHandler, multi: true }"]
  D --> E["Menú, shell y registry:<br/>sin cambios"]
```

Agregar una opción de un tipo existente es solo el paso 0: una entrada en `nav.config.ts` que
apunte a una ruta que ya exista en `app.routes.ts`.
