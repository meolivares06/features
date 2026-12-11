# 01 · Herramientas de desarrollo (Prettier, ESLint, EditorConfig)

Se hace **antes** de usar Spec Kit y **fuera** del flujo SDD: es un `chore`, no una feature
(no tiene comportamiento de producto que especificar). Spec Kit solo referencia estas reglas
desde la constitución (ver [02-spec-kit.md](./02-spec-kit.md)).

## Estado inicial

El proyecto ya traía `.editorconfig`, `.prettierrc` y `prettier` instalado. Faltaban:
scripts de formato, linter y `.prettierignore`.

## Pasos

### 1. Agregar ESLint con el schematic oficial

```bash
npx ng add angular-eslint --skip-confirmation
```

Crea `eslint.config.js`, agrega el target `lint` en `angular.json`, el script `lint` y las
dependencias (`eslint`, `typescript-eslint`, `angular-eslint`, `@eslint/js`).
Incluye las reglas de accesibilidad de plantillas (`templateAccessibility`), que apoyan
el requisito AXE/WCAG AA de `CLAUDE.md`.

### 2. Scripts de formato en `package.json`

```json
"format": "prettier --write .",
"format:check": "prettier --check ."
```

### 3. `.prettierignore`

Excluye lo generado o de terceros: `/dist`, `/.angular`, `/node_modules`, `package-lock.json`,
`.agents`, `.claude`, `skills-lock.json`.

### 4. `endOfLine: "auto"` en `.prettierrc`

En Windows con `core.autocrlf` los archivos se extraen con CRLF y Prettier 3 (que espera LF)
marcaba **todos** los archivos. `auto` respeta el final de línea existente.

### 5. Formatear el código existente

```bash
npm run format
```

Cambió 7 archivos (`app.*`, `index.html`, `main.ts`, `tsconfig*.json`). Va en un commit
separado para que el diff de configuración sea legible.

## Verificación

```bash
npm run format:check   # All matched files use Prettier code style!
npm run lint           # All files pass linting.
```

## Commits

1. `chore: add ESLint and format scripts`: configuración
2. `style: format codebase with prettier`: solo formato

### 6. Hooks pre-commit (husky + lint-staged)

```bash
npm i -D husky lint-staged
npx husky init
```

- `.husky/pre-commit` ejecuta `npx lint-staged`. Se reemplazó el `npm test` que crea
  `husky init` por defecto: correr toda la suite en cada commit es lento.
- `lint-staged` en `package.json`: `*.{ts,html}` → `eslint --fix` + `prettier --write`;
  `*.{json,md,scss,css,js}` → `prettier --write`. Solo toca los archivos en stage.
- El script `prepare: husky` activa los hooks con `npm install` en un clon nuevo.
- Probado: un `.ts` con una variable sin usar bloquea el commit.
- Saltar el hook en una emergencia: `git commit --no-verify` (evitarlo).

### 7. TypeScript más estricto (tomado de `meolivares06/front-end-challenge`)

Referencia: rama `feat/isrc-tracks`, carpeta `frontend/`. Se tomó **solo lo que no impone
arquitectura**; no se copiaron los `paths` (`@shared`, `@features`) ni las reglas de fronteras
de `eslint.config.js`.

| Opción                           | Qué hace                                                                  |
| -------------------------------- | ------------------------------------------------------------------------- |
| `strict`                         | Explícito (TS 6 ya lo activa por defecto; así queda a la vista).          |
| `noUncheckedIndexedAccess`       | `arr[0]` y `obj[key]` pasan a `T \| undefined`.                           |
| `exactOptionalPropertyTypes`     | `a?: string` no acepta `undefined` explícito.                             |
| `verbatimModuleSyntax`           | Obliga a `import type` para los tipos.                                    |
| `strictTemplates` (Angular)      | Verificación estricta de tipos en plantillas.                             |
| ESLint `consistent-type-imports` | Auto-corrige a `import { type X }`; necesaria por `verbatimModuleSyntax`. |

`ng lint --fix` convirtió los imports de tipos en `app.config.ts` y `app.routes.ts`.
Verificado: `lint`, `format:check`, `ng build` y `ng test` pasan.

## Decidido no hacer (por ahora)

- **Reglas ESLint propias**: se parte de las recomendadas; se ajustan cuando duela.
- **Tests en el hook**: pertenecen a CI, no al pre-commit.
