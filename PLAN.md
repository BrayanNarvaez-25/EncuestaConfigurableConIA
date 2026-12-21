# PLAN.md

Planes aprobados por fase.

## Fase 0 — Preparación del repositorio (aprobado el 2026-12-20)

**Ajuste sobre la especificación:** el front se queda en `Front-Encuestas/` y el back irá en `Back-Encuestas/`. El código va en español.

1. Configurar nombre y correo solo en este repositorio.
2. Crear `README.md`, `.gitignore`, `.gitattributes`, `.claude/settings.json`, `CLAUDE.md`, `PLAN.md`, `.github/pull_request_template.md` y `docs/EVIDENCIAS.md`.
3. Copiar la especificación sin cambios como `ESPECIFICACION.md`.
4. Dos commits (`chore: initialize repository structure` y `docs: add project specification`), sin incluir todavía `Front-Encuestas/`.
5. Verificar la autoría, subir a `main` y tomar las capturas F0-01 y F0-02.

**Aviso para la Fase 1:** `Front-Encuestas/` tiene su propio `.git`. Se propone moverlo a una copia de respaldo fuera del proyecto, sin borrarlo.
