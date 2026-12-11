# 02 · Spec Kit (pendiente)

Siguiente paso, después de [01-herramientas-de-desarrollo.md](./01-herramientas-de-desarrollo.md).

## Plan

1. Inicializar Spec Kit en el repo (`specify init`) y hacer commit aparte
   (`chore: initialize spec kit`).
2. Ejecutar `/speckit.constitution` y escribir **reglas, no instalación**:
   - Todo código pasa `npm run format:check` y `npm run lint` sin errores.
   - Reglas de `CLAUDE.md`: TypeScript estricto, standalone, signals, AXE/WCAG AA.
3. Primera feature con el flujo SDD: `specify → plan → tasks → implement`.
   Incluir `lint` y `format:check` como paso de verificación de cada feature.

## Notas

- Esta guía se completa cuando se ejecute el paso 1; aún no se ha hecho.
