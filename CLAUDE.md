# CLAUDE.md

Lee `ESPECIFICACION.md` antes de trabajar. Este archivo resume sus reglas obligatorias (sección 0) y los ajustes acordados.

## Ajustes acordados (prevalecen sobre la especificación)
- El front vive en `Front-Encuestas/` (no `frontend/`) y el back en `Back-Encuestas/` (no `backend/`).
- El código, los comentarios, los mensajes y los nombres de las pruebas van en español, como en el front.
- Todo se hace dentro de `C:\EncuestaConfigurableConIA`; no se usa `C:\proyectos`.
- Desde la Fase 2, Claude hace los merges (commit de merge, `--author-email brayann251107g@gmail.com`), abre Docker Desktop y avanza sin esperar aprobación del plan. Las capturas las sigue tomando Brayan.

## Autoría
- Autor y committer: únicamente `BrayanNarvaez-25 <brayann251107g@gmail.com>`, configurado en el repositorio (sin `--global`).
- Prohibido `Co-Authored-By:`, "Generated with Claude Code" y enlaces a claude.ai en commits, PRs y comentarios.
- Tras cada commit: `git log -1 --format='%an <%ae> | %cn <%ce>%n%B'`.

## Ramas, commits y PR
- Una rama por fase desde `main` actualizado, en inglés y kebab-case (`feat/`, `fix/`, `chore/`, `test/`, `ci/`, `docs/`, `refactor/`).
- Solo la Fase 0 trabaja en `main`. Nunca `git push --force` sobre `main`.
- Conventional Commits en inglés, imperativo, minúsculas, sin punto final, máximo 72 caracteres.
- PR con `gh pr create` y la plantilla. Merge según los ajustes acordados.

## Forma de trabajo
- Antes de cada fase: escribir el plan en `PLAN.md` y mostrarlo.
- Bloques pequeños, verificados antes del commit. Explicar la causa antes de corregir un fallo.
- No avanzar de fase sin el merge de la anterior.

## Capturas
- Mostrar el bloque `📸 CAPTURA REQUERIDA — <ID>` y no cambiar nada hasta recibir "captura <ID> lista".
- Registrar cada una en `docs/EVIDENCIAS.md`. Las imágenes se guardan en `evidencias-encuesta\` (ignorada por Git).

## Límites
- Prohibido: `docker compose down -v`, subir `.env` reales o secretos, reescribir historial publicado, borrar archivos del front no pedidos y cambiar su diseño visual.
- Antes de instalar algo, decir qué y por qué en una línea.
