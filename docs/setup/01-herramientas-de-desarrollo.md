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

## Decidido no hacer (por ahora)

- **husky + lint-staged** (hooks pre-commit): útil, pero es opcional. Añadir cuando haya más
  de una persona o aparezcan commits sin formatear.
- **Reglas ESLint propias**: se parte de las recomendadas; se ajustan cuando duela.
