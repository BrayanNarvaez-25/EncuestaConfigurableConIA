# PLAN.md

Planes aprobados por fase.

## Fase 0 — Preparación del repositorio (aprobado el 2026-12-20)

**Ajuste sobre la especificación:** el front se queda en `Front-Encuestas/` y el back irá en `Back-Encuestas/`. El código va en español.

1. Configurar nombre y correo solo en este repositorio.
2. Crear `README.md`, `.gitignore`, `.gitattributes`, `.claude/settings.json`, `CLAUDE.md`, `PLAN.md`, `.github/pull_request_template.md` y `docs/EVIDENCIAS.md`.
3. Copiar la especificación sin cambios como `ESPECIFICACION.md`.
4. Dos commits (`chore: initialize repository structure` y `docs: add project specification`), sin incluir todavía `Front-Encuestas/`.
5. Verificar la autoría, subir a `main` y tomar las capturas F0-01 y F0-02.

**Aviso para la Fase 1:** `Front-Encuestas/` tiene su propio `.git`. Se propone moverlo a una copia de respaldo, sin borrarlo.

## Fase 1 — Importar y limpiar el front · `chore/import-frontend` (aprobado el 2026-12-20)

**Ajuste pedido:** todo queda dentro de `C:\EncuestaConfigurableConIA`; el respaldo en `respaldos/` y las capturas en `evidencias-encuesta/`, ambas ignoradas por Git.

1. Mover `Front-Encuestas/.git` a `respaldos/front-encuestas.git`.
2. Commit del front sin modificaciones: `chore(frontend): import prototype from front-encuestas`.
3. Quitar `@google/genai`, `express`, `@types/express`, `dotenv`, `tsx`, `tailwindcss`, `@tailwindcss/vite`, `autoprefixer`, `esbuild`, el script `clean`, el plugin de `src/assets`, `DISABLE_HMR`, `metadata.json`, `bun.lock` y `public/assets/aistudio/`; dejar `VITE_API_URL=/api` en `.env.example`.
4. Puerto 5173 y proxy de `/api` hacia `http://localhost:8000`.
5. Regenerar `package-lock.json` y comprobar `lint`, `build` y la pantalla.
6. Push, PR y capturas F1-01 a F1-03.

## Fase 2 — Esqueleto y Docker · `feat/docker-environment` (2026-12-20)

**Ajuste pedido:** Claude hace los merges, abre Docker Desktop y avanza sin esperar aprobación.

1. Crear Laravel 12 en `Back-Encuestas/` con la imagen `composer:2`, fijando PHP 8.3 en Composer.
2. `Dockerfile`, `.dockerignore`, `docker-compose.yml` (`db` con healthcheck y volumen `db_data`; `backend` en el puerto 8000) y los `.env.example`.
3. `preparar.ps1` idempotente.
4. Forzar SQLite en `phpunit.xml` para que las pruebas nunca borren la base de desarrollo.
5. Comprobar `docker compose ps`, `/up` y que `git status` no muestre ningún `.env`.
6. Push, PR, capturas F2-01 a F2-03 y merge.

## Fase 3 — Base de datos · `feat/database-schema` (2026-12-20)

1. Migraciones: `rol` en `users` y tablas `preguntas`, `opciones`, `envios`, `respuestas`.
2. Modelos `Pregunta`, `Opcion`, `Envio`, `Respuesta` con relaciones y casts.
3. `UserSeeder` (2 cuentas de demostración) y `PreguntaSeeder` (6 preguntas copiadas de `datosIniciales.ts`), repetibles sin duplicar. No hay envíos iniciales que sembrar.
4. Comprobar con `migrate:fresh --seed`, comparar los textos con el front, repetir el seed y consultar las tablas.
5. Commits separados, PR, capturas F3-01 y F3-02 y merge.

## Fase 4 — API · `feat/survey-api` (2026-12-20)

Sin regla de 500 caracteres: queda para el TDD de la Fase 6.

1. **Autenticación:** Sanctum (`install:api`), middleware `admin`, `login`, `logout`, `sesion` y mensajes en español.
2. **Encuesta pública:** preguntas activas y `POST /api/envios` con FormRequest y transacción.
3. **Administración:** crear, editar y cambiar banderas de preguntas, y listar envíos.
4. JSON en camelCase con `id` como texto (API Resources), según la sección 3.
5. Comprobar con `route:list` y peticiones reales; PR, capturas F4-01 a F4-04 y merge.

## Fase 5 — Conectar el front · `feat/frontend-api-integration` (2026-12-20)

1. `clienteApi.ts` con token Bearer, mensajes de error del servidor y cierre de sesión ante 401.
2. Reescribir `preguntas.ts`, `envios.ts` y `sesion.ts` con las mismas firmas; dejan de usar `datosIniciales.ts`.
3. Añadir `opcionId` a `Respuesta` y enviarlo desde `Encuesta.tsx`. El diseño no cambia.
4. `lint`, `build` y recorrido de los 4 casos en un navegador automatizado.
5. PR, capturas F5-01 a F5-06 y merge.

## Fase 6 — Pruebas y TDD · `test/backend-feature-tests` (2026-12-20)

1. Pruebas de funcionalidad de lo existente, con SQLite en memoria y `RefreshDatabase`: envíos, preguntas inactivas, permisos y login.
2. **Rojo:** solo la prueba del comentario de 501 caracteres, con su commit.
3. **Verde:** `max:500` en el FormRequest.
4. **Refactor:** extraer el límite y los mensajes, y correr toda la suite.
5. PR, capturas F6-01 a F6-04 (una en cada paso) y merge.

## Fase 7 — Integración continua · `ci/github-actions` (2026-12-20)

1. `.github/workflows/ci.yml` en cada `push` y `pull_request`.
2. Trabajo `backend-tests`: PHP 8.3, Composer y `php artisan test` con SQLite.
3. Trabajo `frontend-build`: Node 22, `npm ci`, `lint` y `build`.
4. PR, esperar los checks en verde, capturas F7-01 y F7-02 y merge.

## Fase 8 — Entrega continua · `ci/docker-image-delivery` (2026-12-21)

1. Trabajo `docker-image`, solo en `push` a `main` y después de pruebas y compilación.
2. Construir `encuesta-api:<sha>`, exportarla comprimida y subirla como artefacto.
3. Confirmar que la imagen no contiene `.env`.
4. PR, merge y, con la ejecución de `main` en verde, capturas F8-01 y F8-02.

## Fase 9 — Persistencia, README y cierre · `docs/readme-and-persistence` (2026-12-21)

1. Probar `preparar.ps1` desde un clon limpio y escribir el README completo.
2. Registrar un envío desde el front, apagar sin `-v`, levantar y comprobar que sigue.
3. Capturas F9-01 a F9-04, PR y merge.
4. Capturas F9-05 y F9-06 (necesitan todo fusionado) y un PR breve para registrarlas.
