# Quickstart: validar el shell de navegación

Guía para comprobar la feature de punta a punta. Detalle de tipos en
[contracts/nav-config.md](./contracts/nav-config.md) y [data-model.md](./data-model.md).

## Requisitos

- `npm install` hecho; navegadores de Playwright instalados (`npx playwright install`).

## Verificación automática

```bash
npm run lint
npx tsc -p tsconfig.app.json --noEmit
npx tsc -p tsconfig.e2e.json --noEmit
npx ng test --watch=false   # unit: validación, opción activa, registry, store, handlers
npm run e2e                 # e2e: flujo del menú + AXE (levanta la app en el puerto 4300)
```

Esperado: todo en verde; el e2e incluye 0 violaciones AXE.

## Verificación manual (`npm start`)

| #   | Paso                                                                                 | Resultado esperado                                                                              |
| --- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| 1   | Abrir `/`                                                                            | Menú: Inicio, Clientes, Reportes. Centro: lo que define la ruta raíz del proyecto.              |
| 2   | Clic en "Clientes"                                                                   | URL `/clientes`, contenido de Clientes, opción activa, foco en el contenido, título "Clientes". |
| 3   | Abrir `/clientes/123`                                                                | "Clientes" sigue activa.                                                                        |
| 4   | Clic en "Reportes"                                                                   | Se expande; el contenido no cambia.                                                             |
| 5   | Recargar en `/reportes/ventas`                                                       | "Ventas" activa y "Reportes" expandido.                                                         |
| 6   | Abrir `/no-existe`                                                                   | Vista "no encontrado" del proyecto, menú visible, ninguna opción activa.                        |
| 7   | Atrás/adelante del navegador                                                         | Menú y contenido sincronizados.                                                                 |
| 8   | Solo teclado (Tab, Enter, Espacio)                                                   | Se recorre el menú, se expanden grupos y se abren opciones.                                     |
| 9   | Ventana < 768 px                                                                     | Menú oculto; botón "Menú" lo abre y cierra; al navegar se cierra.                               |
| 10  | En `nav.config.ts`, cambiar un `kind` a `'xxx'` (con un cast temporal) y `npm start` | Pantalla de error que nombra la opción y "kind no registrado".                                  |
| 11  | Mismo cambio con `npm run build` y servir `dist/`                                    | La app funciona sin esa opción; `console.warn` con la opción y el problema.                     |
