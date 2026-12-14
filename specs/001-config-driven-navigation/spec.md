# Feature Specification: Shell de navegación config-driven (menú lateral + área central)

**Feature Branch**: `001-config-driven-navigation`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "Shell de navegación config-driven: a partir de una configuración
tipada se genera la opción del menú, la URL que se carga al hacer clic y el contenido del área
central. Tipos iniciales page, group, external, embed; agregar un tipo nuevo sin tocar el núcleo."

## Clarifications

### Session 2026-12-14

- Q: ¿Qué sitios externos se pueden mostrar embebidos dentro del área central? → A: Ninguno.
  Todas las opciones apuntan a rutas internas de la app; se eliminan los tipos enlace externo y
  embebido.
- Q: ¿Qué escenarios cubre esta feature (1: menú principal que abre módulos; 2: barra de menú con
  submenús dentro de un módulo; 3: página con paneles y subpaneles con gráficas)? → A: Solo el
  escenario 1. Los escenarios 2 y 3 serán features futuras.
- Q: ¿Quién define las rutas de la app y qué pasa al abrir la URL de un grupo? → A: Las rutas las
  define el proyecto Angular, no el mecanismo. La configuración del menú referencia rutas que ya
  existen; el desarrollador es responsable de que coincidan. Lo que pasa en cualquier URL
  (incluida la de un grupo, la raíz y las desconocidas) lo deciden las rutas del proyecto. La
  validación de que cada ruta destino exista queda para una versión futura.
- Q: Si el usuario está en una subruta de un módulo (ej. `/clientes/123`), ¿la opción "Clientes"
  queda activa? → A: Sí. Una opción queda activa si la URL actual es su ruta destino o una subruta
  de ella; si varias coinciden, gana la más específica.
- Q: Cuando la configuración del menú es inválida, ¿qué ve el usuario final en producción? → A: En
  producción la app arranca igual y omite las opciones inválidas, con el detalle en la consola. En
  desarrollo se muestra una pantalla de error con el detalle.

## User Scenarios & Testing _(mandatory)_

Actores:

- **Usuario final:** navega la app con el menú lateral.
- **Integrador:** el desarrollador del proyecto que define las rutas de la app, escribe las
  opciones del menú en la configuración y agrega tipos de opción nuevos.

### User Story 1 - Abrir una opción del menú en el área central (Priority: P1)

El usuario ve un menú lateral con las opciones definidas en la configuración. Al elegir una
opción de tipo página, la app navega a su ruta destino, el contenido de esa ruta se abre en el
área central y la dirección del navegador refleja la opción elegida.

**Why this priority**: es el núcleo del producto: sin esto no hay app navegable. Por sí sola ya
demuestra que la configuración genera el menú y lo conecta con las rutas de la app.

**Independent Test**: con dos rutas del proyecto y una configuración de 2 páginas que las
referencia, elegir cada opción y verificar que cambia la URL y el contenido central.

**Acceptance Scenarios**:

1. **Given** una configuración con las páginas "Inicio" y "Clientes", **When** el usuario abre la
   app, **Then** ve ambas opciones en el menú en el orden configurado y, en el centro, lo que el
   proyecto muestra en la ruta inicial.
2. **Given** la app abierta, **When** el usuario elige "Clientes", **Then** la URL pasa a la ruta
   destino de "Clientes", su contenido aparece en el centro y la opción queda marcada como activa.
3. **Given** el usuario en "Clientes", **When** usa "atrás" del navegador, **Then** vuelve a
   "Inicio" con el menú y el contenido sincronizados.

---

### User Story 2 - Menú jerárquico y enlaces directos (Priority: P2)

Las opciones pueden agruparse en grupos anidados. Una URL abierta directamente (compartida o
recargada) muestra su contenido y el menú indica dónde está el usuario.

**Why this priority**: las apps reales tienen más opciones que las que caben en una lista plana,
y los enlaces compartidos deben funcionar.

**Independent Test**: con un grupo "Reportes" con 2 hijas, abrir directamente la ruta destino de
una hija y verificar contenido, opción activa y grupo expandido.

**Acceptance Scenarios**:

1. **Given** un grupo "Reportes" con las páginas "Ventas" y "Stock", **When** el usuario elige
   el grupo, **Then** el grupo se expande y muestra sus hijas, sin cambiar el contenido central.
2. **Given** la ruta destino de "Ventas", **When** el usuario la abre o recarga, **Then** ve el
   contenido de "Ventas", con "Ventas" activa y "Reportes" expandido.
3. **Given** una URL que no coincide con ninguna opción del menú, **When** el usuario la abre,
   **Then** ve en el centro lo que el proyecto define para esa URL (por ejemplo, su vista "no
   encontrado"), con el menú visible, usable y sin opción activa.

---

### User Story 3 - El integrador agrega opciones y tipos sin tocar el núcleo (Priority: P2)

El integrador agrega una opción nueva escribiendo solo su entrada en la configuración, apuntando a
una ruta que el proyecto ya define. Para un tipo de opción nuevo, define su configuración y
registra su comportamiento, sin modificar el menú, el layout ni la navegación existentes. Una
configuración inválida se detecta antes de que el usuario vea una pantalla rota.

**Why this priority**: es el valor diferencial del sistema (config-driven) y la regla central de
la constitución.

**Independent Test**: agregar una página a la config que apunte a una ruta existente y comprobar
que aparece y navega; agregar un tipo de demostración y comprobar que los archivos del núcleo no
cambiaron; cargar una config con un tipo no registrado y comprobar el error claro.

**Acceptance Scenarios**:

1. **Given** la configuración de demo y una ruta ya definida por el proyecto, **When** el
   integrador agrega una entrada de tipo página que apunta a esa ruta, **Then** la opción aparece
   en el menú y abre su contenido, sin otros cambios.
2. **Given** un tipo nuevo, **When** el integrador define su configuración y registra su
   comportamiento, **Then** funciona en el menú sin modificar el núcleo.
3. **Given** una configuración con un tipo no registrado, ids duplicados o un grupo sin hijos,
   **When** arranca la app en desarrollo, **Then** se muestra una pantalla de error que nombra la
   opción y el problema.
4. **Given** la misma configuración inválida, **When** arranca la app en producción, **Then** la
   app funciona, el menú omite las opciones inválidas y la consola registra cada una con su
   problema.
5. **Given** una configuración escrita a mano con un error de forma (campo faltante o de tipo
   incorrecto), **When** el integrador la escribe, **Then** el error se detecta antes de ejecutar
   la app.

---

### User Story 4 - Navegación accesible y adaptable (Priority: P2)

Todo el flujo se puede usar solo con teclado y lector de pantalla, y el menú se adapta a
pantallas chicas.

**Why this priority**: la constitución exige WCAG AA; un menú inaccesible bloquea a usuarios.

**Independent Test**: recorrer el menú, expandir/colapsar grupos y abrir opciones solo con
teclado; verificar foco, anuncios y la auditoría automática de accesibilidad.

**Acceptance Scenarios**:

1. **Given** el menú, **When** el usuario navega con teclado, **Then** puede recorrer opciones,
   expandir y colapsar grupos y activar opciones.
2. **Given** que el usuario abre una opción, **When** el contenido carga, **Then** el foco pasa al
   contenido, el título del documento cambia a la etiqueta de la opción y la opción activa se
   anuncia como actual.
3. **Given** una pantalla chica, **When** el usuario abre la app, **Then** el menú está colapsado
   y se puede abrir y cerrar con un control accesible.

---

### Edge Cases

- El contenido de una ruta tarda en cargar: se muestra un estado de carga en el centro.
- El contenido de una ruta falla al cargar (ej. sin red): se muestra un error con la opción de
  reintentar; el menú sigue usable.
- Una opción apunta a una ruta que el proyecto no define: el resultado es el que defina el
  proyecto para URLs desconocidas; el mecanismo no lo valida en esta versión.
- La URL de un grupo, la raíz de la app y las URLs desconocidas: las resuelven las rutas del
  proyecto; el menú solo refleja si alguna opción coincide.
- En producción, un grupo que queda sin hijos válidos tras omitir los inválidos se omite también.
- Ids duplicados en producción: se conserva la primera opción con ese id y se omiten las
  siguientes.
- La configuración está vacía (o todas sus opciones son inválidas): el menú muestra un estado vacío claro en lugar de un panel en
  blanco.
- El usuario entra a una subruta de un módulo (ej. el detalle `/clientes/123`): la opción
  "Clientes" sigue activa.
- Dos opciones cuyas rutas destino se contienen (ej. `/reportes` y `/reportes/ventas`) y la URL
  es `/reportes/ventas/2026`: queda activa la más específica, `/reportes/ventas`.
- Una ruta destino que solo comparte el comienzo del texto (ej. `/cliente` frente a
  `/clientes/123`) no cuenta como coincidencia: se compara por segmentos completos de la URL.
- Dos opciones con el mismo orden: se mantiene el orden en que aparecen en la configuración.
- Grupos anidados en varios niveles: el menú respeta toda la jerarquía.
- La fuente de la configuración (en el futuro, remota) falla al cargar: error claro en el arranque.

## Requirements _(mandatory)_

### Functional Requirements

**Configuración**

- **FR-001**: El sistema MUST obtener todas las opciones del menú de una única configuración; no
  existen opciones del menú definidas fuera de ella.
- **FR-002**: Cada opción MUST tener: identificador único, etiqueta, icono opcional, orden y tipo;
  y, según su tipo, su ruta destino o sus hijos.
- **FR-003**: La configuración MUST permitir anidar grupos en varios niveles.
- **FR-004**: La fuente de la configuración MUST ser reemplazable (local hoy, remota en el futuro)
  sin cambiar el menú ni el layout.
- **FR-005**: El sistema MUST detectar en el arranque las opciones inválidas: tipo no registrado,
  identificador duplicado o grupo sin hijos. En desarrollo MUST mostrar una pantalla de error que
  nombre cada opción y su problema. En producción MUST omitir esas opciones del menú, seguir
  funcionando y registrar en la consola cada opción omitida con su problema.
- **FR-006**: Los errores de forma de una configuración escrita a mano MUST detectarse antes de
  ejecutar la app.

**Tipos de opción**

- **FR-007**: El sistema MUST soportar los tipos: página (navega a su ruta destino) y grupo (solo
  agrupa hijos, sin ruta propia). Toda ruta destino es una ruta interna de la app; no hay URLs
  externas.
- **FR-008**: Agregar un tipo nuevo MUST requerir solo definir su configuración y registrar su
  comportamiento, sin modificar el menú, el layout ni el registro de tipos.
- **FR-009**: Agregar una opción de un tipo existente MUST requerir solo una entrada nueva en la
  configuración, siempre que su ruta destino ya exista en el proyecto.

**Navegación y rutas**

- **FR-010**: Las rutas de la app (incluidas la raíz, la vista "no encontrado" y cualquier
  redirección) MUST definirlas el proyecto; el mecanismo no crea, modifica ni valida rutas.
- **FR-011**: Elegir una opción de tipo página MUST navegar a su ruta destino.
- **FR-012**: Abrir o recargar cualquier URL MUST marcar como activa la opción cuya ruta destino
  es la URL actual o un prefijo de ella por segmentos completos (ej. `/clientes` para
  `/clientes/123`) y expandir los grupos que la contienen. Si varias coinciden, MUST quedar activa
  la de ruta más específica (más segmentos). Si ninguna coincide, ninguna queda activa.
- **FR-013**: Los botones atrás/adelante del navegador MUST mantener sincronizados menú y
  contenido.

**Menú**

- **FR-014**: El menú MUST mostrar las opciones y grupos según la configuración, ordenados por su
  orden.
- **FR-015**: Elegir un grupo MUST expandirlo o colapsarlo, sin cambiar el contenido central.
- **FR-016**: En pantallas chicas el menú MUST mostrarse colapsado y poder abrirse y cerrarse.

**Área central**

- **FR-017**: El área central MUST mostrar lo que el proyecto renderiza en la ruta actual, con el
  menú siempre visible.
- **FR-018**: Mientras carga el contenido de una ruta MUST mostrarse un estado de carga; si falla,
  un error con opción de reintentar.
- **FR-019**: Al abrir una opción, el foco MUST pasar al contenido cargado y el título del
  documento MUST cambiar a la etiqueta de la opción.

**Accesibilidad**

- **FR-020**: Menú y área central MUST cumplir WCAG 2.1 AA y pasar la auditoría automática de
  accesibilidad sin violaciones.
- **FR-021**: Todo el flujo (recorrer, expandir/colapsar, activar) MUST poder hacerse solo con
  teclado, y la opción activa MUST anunciarse como la actual.

**Demo**

- **FR-022**: La app MUST incluir rutas de demostración y una configuración que las referencie con
  al menos 2 páginas y 1 grupo con 2 páginas hijas.

### Key Entities

- **Opción del menú**: una entrada de la configuración. Atributos comunes: id, etiqueta, icono,
  orden, tipo. Atributos propios según su tipo.
- **Tipo de opción**: define cómo se muestra una opción en el menú y qué hace al elegirla. Tipos
  iniciales: página y grupo.
- **Página**: opción con una ruta destino, que es una ruta ya definida por el proyecto.
- **Grupo**: opción que contiene otras opciones (incluidos otros grupos). No tiene ruta propia.
- **Fuente de configuración**: de dónde se obtiene la configuración (local o remota).
- **Estado de navegación**: opción activa y grupos expandidos, derivados de la URL actual.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Agregar una opción que apunta a una ruta existente toma un solo cambio en la
  configuración y menos de 5 minutos, sin tocar ningún otro archivo.
- **SC-002**: Agregar un tipo de opción nuevo no modifica ninguno de los archivos del menú, el
  layout ni el registro de tipos (verificable en el diff).
- **SC-003**: El 100% de los casos inválidos de FR-005 se detecta: en desarrollo, con un error que
  nombra la opción y el problema; en producción, con la opción omitida y registrada en la consola.
  Ninguno produce una pantalla en blanco.
- **SC-004**: El menú marca la opción activa en el mismo momento en que aparece su contenido, sin
  estados intermedios incorrectos visibles.
- **SC-005**: El 100% de las rutas destino de la demo, abiertas directamente, muestran el
  contenido correcto con la opción activa y su grupo expandido.
- **SC-006**: Todo el flujo de la demo se completa solo con teclado, y la auditoría automática de
  accesibilidad reporta 0 violaciones.

## Assumptions

- Las rutas son responsabilidad del proyecto Angular; el desarrollador mantiene la configuración
  del menú alineada con ellas. Validar que cada ruta destino exista es una mejora futura.
- Elegir un grupo lo expande o colapsa; no navega a ninguna ruta.
- El orden de las opciones es un número; ante empate se respeta el orden de aparición.
- La configuración inicial es local; la fuente remota queda preparada pero no se implementa.
- Las etiquetas están en un solo idioma (español); i18n queda fuera.
- No hay permisos ni roles: todas las opciones son visibles para todos.
- No se persisten preferencias del menú (grupos abiertos, menú colapsado) entre visitas.
- No hay búsqueda en el menú.
- Fuera de alcance (features futuras): barra de menú con submenús dentro de un módulo y página que
  compone paneles y subpaneles con gráficas desde la configuración.
- Los contenidos de las rutas de la demo son simples (texto que identifica la opción); su objetivo
  es demostrar el mecanismo.
- "Pantalla chica" sigue el breakpoint móvil habitual del proyecto.
- Arquitectura de referencia para el plan: `docs/arquitectura/01-navegacion-config-driven.md`.
