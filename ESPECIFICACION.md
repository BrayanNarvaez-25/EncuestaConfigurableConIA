# ESPECIFICACION.md — Encuesta configurable con IA

> Documento de trabajo para **Claude Code**. Léelo completo antes de hacer cualquier cosa.
> Proyecto del taller *Metodologías de Desarrollo · Semanas 11 y 12 · UISEK*.
> Autor del proyecto: **BrayanNarvaez-25**.

---

## 0. Reglas obligatorias (aplican a TODAS las fases)

### 0.1 Autoría de commits y Pull Requests
1. Todos los commits deben tener como autor y committer **únicamente** a:
   - `user.name`: `BrayanNarvaez-25`
   - `user.email`: `brayann251107g@gmail.com` (confírmalo con Brayan en la Fase 0 antes de configurarlo).
2. Configura la identidad **a nivel de repositorio** (`git config user.name` y `git config user.email`, sin `--global`).
3. **Prohibido** añadir a Claude como colaborador, coautor o firmante:
   - Nada de `Co-Authored-By:` en los mensajes de commit.
   - Nada de "Generated with Claude Code", emojis de robot ni enlaces a claude.ai en commits, PRs ni comentarios.
   - No uses `--author` con otro nombre, ni `--signoff` con otra identidad.
4. Crea `.claude/settings.json` con la atribución vacía para que Claude Code no la añada sola:
   ```json
   { "attribution": { "commit": "", "pr": "" } }
   ```
5. **Verifica después de cada commit** y muestra la salida:
   ```bash
   git log -1 --format='%an <%ae> | %cn <%ce>%n%B'
   ```
   Si aparece `Claude`, `Anthropic` o `Co-Authored-By`, corrige con `git commit --amend` **antes** de hacer push.

### 0.2 Ramas (en inglés, convención `tipo/descripcion-corta`)
- Una rama por fase, creada siempre desde `main` actualizado (`git checkout main && git pull`).
- Prefijos permitidos: `feat/`, `fix/`, `chore/`, `test/`, `ci/`, `docs/`, `refactor/`.
- Minúsculas y palabras separadas por guiones (kebab-case). Los nombres exactos están en cada fase.
- **Nunca** hagas commits directos en `main` después de la Fase 0. Nunca uses `git push --force` sobre `main`.

### 0.3 Commits (Conventional Commits, en inglés)
- Formato: `type(scope): short imperative summary`
  - `type`: `feat`, `fix`, `chore`, `test`, `ci`, `docs`, `refactor`, `build`, `style`.
  - `scope` opcional: `backend`, `frontend`, `docker`, `db`, `api`, `ci`.
  - Resumen en inglés, modo imperativo, minúsculas, sin punto final, ≤ 72 caracteres.
  - Cuerpo opcional (separado por una línea en blanco) que explique **por qué** se hizo el cambio.
- Ejemplos válidos:
  - `feat(api): add endpoint to submit survey responses`
  - `test(backend): add failing test for comment max length`
  - `ci: run backend tests on push and pull request`
- Commits pequeños: uno por unidad lógica, no uno gigante por fase.

### 0.4 Pull Requests
- Al terminar cada fase: push de la rama y PR hacia `main` con `gh pr create`.
- Título del PR en inglés, con el mismo formato de Conventional Commits.
- Cuerpo según `.github/pull_request_template.md` (Fase 0). Las secciones de la plantilla van en español, porque las pide el taller.
- **Claude NO hace merge.** El merge lo hace Brayan en GitHub, después de revisar "Files changed". Espera a que diga "merge hecho" y luego ejecuta `git checkout main && git pull`.

### 0.5 Protocolo de capturas (OBLIGATORIO)
Cuando una fase pida evidencia, **detente** y muestra exactamente este bloque:

```
📸 CAPTURA REQUERIDA — <ID>
Qué debe verse: <elementos exactos que deben aparecer en la imagen>
Dónde tomarla:  <ventana / URL / comando ya ejecutado>
Cómo dejarla lista: <pasos previos: zoom, scroll, pestaña, etc.>
Nombre del archivo: <ID>-<descripcion>.png
Responde: "captura <ID> lista" para continuar.
```

- Después de pedir una captura **no ejecutes ningún comando que cambie el estado** (ni commits, ni instalaciones, ni ediciones, ni contenedores) hasta recibir la confirmación exacta.
- Si la captura necesita algo visible (un servidor encendido, una página abierta), déjalo preparado **antes** de pedirla.
- Brayan guarda las capturas fuera del repositorio, en `C:\proyectos\evidencias-encuesta\`.
- Registra cada captura confirmada en `docs/EVIDENCIAS.md` (tabla: ID, fase, descripción, estado ✅) e inclúyelo en el siguiente commit.

### 0.6 Forma de trabajo con IA (exigida por el taller)
1. Al iniciar cada fase, **propón un plan** (archivos a crear o modificar, comandos y cómo se comprobará) y **espera aprobación** antes de editar.
2. Ejecuta en bloques pequeños. Comprueba cada bloque antes del commit.
3. Si algo falla, explica la causa antes de corregir.
4. Guarda el plan aprobado de cada fase en `PLAN.md` (una sección por fase), porque los PR deben incluirlo.
5. No continúes a la siguiente fase sin el merge de la anterior.

### 0.7 Permisos y límites
- **Permitido:** instalar lo necesario (paquetes de Composer y npm, imágenes Docker y herramientas con `winget` en Windows). Antes de instalar, di qué vas a instalar y por qué en una línea.
- **Prohibido:**
  - `docker compose down -v` (borra los datos).
  - Subir cualquier `.env` real, tokens o contraseñas reales.
  - Reescribir historial publicado (`rebase` o `reset --hard` sobre ramas ya subidas).
  - Borrar archivos del front que no se hayan pedido.
  - Cambiar el diseño visual del front (colores, layout y sidebar se quedan como están).
- Si necesitas que Brayan haga algo interactivo (por ejemplo `gh auth login`), pídeselo y espera.

---

## 1. Contexto del proyecto

### 1.1 Aplicación
Encuesta configurable para personas que quieren abrir un negocio.
- **Administrador** (`/admin`): inicia sesión, crea y edita preguntas con sus opciones, las activa o desactiva y marca cuáles son obligatorias.
- **Participante** (`/encuesta`): responde las preguntas activas. Al elegir una opción ve su **sugerencia** de negocio. Puede añadir un comentario opcional de hasta 500 caracteres.
- Desactivar una pregunta **no borra** el historial de respuestas.

### 1.2 Repositorios
- **Destino (monorepo, vacío):** `https://github.com/BrayanNarvaez-25/EncuestaConfigurableConIA.git`
- **Front ya construido (fuente):** `https://github.com/BrayanNarvaez-25/Front-Encuestas.git`

### 1.3 Estado del front (ya hecho; NO rediseñar)
React 19 + Vite + TypeScript + react-router-dom (HashRouter) + `lucide-react`, con CSS propio en `src/estilos.css`.
```
src/
  tipos.ts                 ← CONTRATO con la API (Pregunta, Opcion, Envio, Respuesta, SesionUsuario…)
  datos/datosIniciales.ts  ← datos quemados: 6 preguntas, 2 cuentas de prueba, envíos iniciales
  servicios/               ← preguntas.ts, envios.ts, sesion.ts (hoy usan localStorage)
  componentes/             ← Layout, Sidebar, TarjetaPregunta, Modal, Aviso
  paginas/                 ← Acceso, Admin, Encuesta
```
- Las pantallas solo usan los servicios. **Para conectar el back solo se reescriben `servicios/`** y se ajusta lo mínimo de `tipos.ts`.
- Cada servicio documenta su endpoint futuro en comentarios. Esos endpoints son el contrato de la sección 3.
- Residuos de Google AI Studio que se deben limpiar en la Fase 1: `@google/genai`, `express`, `dotenv`, `tsx`, `@types/express`, `tailwindcss`, `@tailwindcss/vite`, `autoprefixer`, `esbuild` (si no se usa), `metadata.json`, `bun.lock`, `public/assets/aistudio/` (si no se referencia), el plugin `copy-unbundled-src-assets` de `vite.config.ts` y el `.env.example` con `GEMINI_API_KEY`. Antes de borrar algo, confirma con `grep` que no se usa.
- El script `dev` usa el puerto 3000. Cámbialo al 5173 por defecto, que es el que pide el taller.

### 1.4 Entorno de Brayan
Windows con PowerShell, Docker Desktop (WSL 2), Node LTS, Git, VS Code y Claude Code. **PHP y MariaDB no se instalan en Windows: corren en Docker.**

---

## 2. Arquitectura objetivo

```
EncuestaConfigurableConIA/
├─ backend/                 Laravel 12 (API REST + Sanctum)
│  ├─ Dockerfile
│  └─ .dockerignore         (excluye .env, vendor, node_modules, storage/logs)
├─ frontend/                el front existente
├─ docs/EVIDENCIAS.md
├─ .github/
│  ├─ workflows/ci.yml
│  └─ pull_request_template.md
├─ .claude/settings.json
├─ docker-compose.yml       servicios: db (MariaDB 11.4) y backend (API)
├─ .env.example             variables de Compose (sin secretos reales)
├─ preparar.ps1             levanta todo desde cero
├─ .gitattributes           * text=auto eol=lf · *.ps1 text eol=crlf
├─ .gitignore
├─ ESPECIFICACION.md        este archivo
├─ PLAN.md
├─ CLAUDE.md                resumen de las reglas de la sección 0 para futuras sesiones
└─ README.md
```

- **Frontend:** corre en el host con `npm --prefix frontend run dev` (http://localhost:5173). Vite hace *proxy* de `/api` hacia `http://localhost:8000`, así que no hace falta CORS en desarrollo.
- **Backend:** imagen propia basada en `php:8.3-cli` con `pdo_mysql`, `mbstring`, `zip` y `bcmath`. Sirve en el puerto 8000 con `php artisan serve --host=0.0.0.0 --port=8000`.
- **DB:** `mariadb:11.4` con volumen con nombre `db_data` y *healthcheck*. `backend` depende de `db` con `condition: service_healthy`.
- **Cloud-native:** configuración por variables de entorno, logs a `stderr` (`LOG_CHANNEL=stderr`) y estado solo en MariaDB (volumen).

---

## 3. Contrato de la API

- Prefijo `/api`. JSON en **camelCase**, idéntico a `frontend/src/tipos.ts`.
- **Los `id` se devuelven como string** (con API Resources) para no cambiar los tipos del front.
- Autenticación: **Laravel Sanctum con tokens Bearer** (`php artisan install:api`). Columna `rol` en `users` (`administrador` | `participante`) y middleware `admin` que responde 403 si el rol no es administrador.

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/api/login` | público | `{correo, contrasena}` → `{token, sesion: SesionUsuario}`. Credenciales malas → 422 con mensaje en español. |
| POST | `/api/logout` | auth | Revoca el token actual. |
| GET | `/api/sesion` | auth | Devuelve la `SesionUsuario` del token. |
| GET | `/api/encuesta/preguntas` | público | Solo preguntas **activas**, con opciones ordenadas. |
| POST | `/api/envios` | público | Registra un envío (reglas abajo). 201 → `Envio`. |
| GET | `/api/preguntas` | admin | Todas las preguntas (activas e inactivas). |
| POST | `/api/preguntas` | admin | Crea pregunta + opciones. |
| PUT | `/api/preguntas/{id}` | admin | Edita texto, banderas y opciones (sincroniza: actualiza, crea y elimina). |
| PATCH | `/api/preguntas/{id}` | admin | Cambia solo `activa` y/o `obligatoria`. |
| GET | `/api/envios` | admin | Lista de envíos, del más reciente al más antiguo. |

No existe `DELETE` de preguntas: solo se desactivan.

### 3.1 Reglas de `POST /api/envios` (validación en el servidor con FormRequest)
Entrada: `{ respuestas: [{ preguntaId, opcionId, comentario? }] }`
1. `respuestas` es un arreglo no vacío, sin `preguntaId` repetidos.
2. Cada `preguntaId` existe y está **activa**. Si no lo está → 422.
3. Cada `opcionId` pertenece a su pregunta → si no, 422.
4. Todas las preguntas **activas y obligatorias** tienen respuesta → si falta alguna, 422 con el error en `respuestas` e indicando qué pregunta falta.
5. `comentario` es opcional, string, **máximo 500 caracteres** (esta regla se implementa con **TDD** en la Fase 6, NO antes).
6. El servidor copia `textoPregunta` y `valor` desde la base de datos. **No confía en los textos del cliente.**
7. Todo se guarda dentro de `DB::transaction`: si algo falla, **no queda ningún registro parcial**.
8. Mensajes de error en español.

### 3.2 Reglas de preguntas (admin)
`texto` obligatorio (máximo 255 caracteres), `activa` y `obligatoria` booleanos, `opciones` con al menos 2 elementos, cada una con `texto` y `sugerencia` obligatorios. Son las mismas reglas que ya valida `servicios/preguntas.ts`.

---

## 4. Modelo de datos (MariaDB)

| Tabla | Columnas |
|---|---|
| `users` | estándar de Laravel + `rol` (enum `administrador`/`participante`, por defecto `participante`) |
| `personal_access_tokens` | Sanctum |
| `preguntas` | `id`, `texto`, `activa` (bool, def. true), `obligatoria` (bool, def. false), timestamps |
| `opciones` | `id`, `pregunta_id` (FK cascade), `texto`, `sugerencia` (text), `orden` (int), timestamps |
| `envios` | `id`, `fecha_envio` (datetime), timestamps |
| `respuestas` | `id`, `envio_id` (FK cascade), `pregunta_id` (FK restrict), `opcion_id` (FK nullable, `nullOnDelete`), `texto_pregunta`, `valor`, `comentario` (string 500, nullable), timestamps |

- **Ojo con la pluralización en inglés de Laravel:** el modelo `Opcion` debe declarar `protected $table = 'opciones';`. Revisa también `Pregunta`, `Envio` y `Respuesta`.
- Modelos en español (`Pregunta`, `Opcion`, `Envio`, `Respuesta`), con relaciones `hasMany` y `belongsTo` y `casts` booleanos.
- Seeders:
  - `UserSeeder`: las 2 cuentas de `frontend/src/datos/datosIniciales.ts` (`admin@guianegocio.com`/`admin123` y `participante@guianegocio.com`/`demo123`), con contraseñas en hash. Son **solo de demostración** y se documentan en el README.
  - `PreguntaSeeder`: las 6 preguntas, opciones y sugerencias de `datosIniciales.ts`, copiadas literalmente.
  - (Opcional) `EnvioSeeder` con los envíos iniciales.

---

## 5. Fases

Cada fase sigue este ciclo: **plan → aprobación → bloques pequeños → verificación → commits → capturas → push → PR → merge de Brayan.**

### Fase 0 — Preparación del repositorio · rama: `main` (único trabajo directo en main)
Corresponde a los pasos 1, 2 y 3 del taller.
1. Verifica las herramientas y muestra las versiones: `docker --version`, `docker compose version`, `node -v` (≥ 22), `git --version` y `gh --version`. Instala lo que falte con `winget`. Si `gh` no está autenticado, pide a Brayan que ejecute `gh auth login`.
2. Clona `EncuestaConfigurableConIA` en `C:\proyectos\EncuestaConfigurableConIA` (o usa la carpeta actual si ya es ese repositorio).
3. Confirma con Brayan su correo y configura la identidad local (regla 0.1).
4. Crea: `README.md` mínimo, `.gitignore` raíz, `.gitattributes`, `.claude/settings.json`, `CLAUDE.md` (resumen de la sección 0), `.github/pull_request_template.md` y `docs/EVIDENCIAS.md` vacío. Copia este archivo como `ESPECIFICACION.md`.
5. Plantilla del PR (secciones en español):
   ```markdown
   ## Qué cambia
   ## Prompt usado
   ## Plan propuesto por la IA
   ## Qué corregí del plan o del código
   ## Cómo lo comprobé
   ## Evidencias (IDs de capturas)
   ```
6. Commits: `chore: initialize repository structure` y `docs: add project specification`. Verifica la autoría y haz push a `main`.

📸 **F0-01** — Terminal con las versiones de docker, docker compose, node, git y gh, y la salida de `git config user.name` y `git config user.email`.
📸 **F0-02** — GitHub, página del repositorio en `main`, con `ESPECIFICACION.md`, `README.md` y `.github/` visibles y el último commit a nombre de **BrayanNarvaez-25** (sin coautores).

### Fase 1 — Importar y limpiar el front · rama: `chore/import-frontend`
1. Copia el contenido de `Front-Encuestas` (sin su `.git`) en `frontend/`.
2. Primer commit **sin modificaciones**: `chore(frontend): import prototype from front-encuestas`. Así queda claro qué venía de AI Studio.
3. Limpia los residuos de la sección 1.3 y verifica cada uno con `grep`. Genera `package-lock.json` con `npm install`. Script `dev` en 5173. Añade el proxy de `/api` en `vite.config.ts` y `VITE_API_URL` en `frontend/.env.example`.
   Commits sugeridos: `chore(frontend): remove unused ai studio dependencies`, `build(frontend): use default vite port and api proxy`.
4. Verifica que `npm --prefix frontend run lint` y `npm --prefix frontend run build` pasan.
5. Crea el PR.

📸 **F1-01** — VS Code con el explorador abierto mostrando `frontend/` y, al lado, `frontend/package.json` **sin** `@google/genai`, `express` ni `tailwindcss`.
📸 **F1-02** — Navegador en `http://localhost:5173` con la pantalla de acceso del front y la barra de direcciones visible.
📸 **F1-03** — Pestaña "Files changed" del PR, antes del merge.

### Fase 2 — Esqueleto y Docker · rama: `feat/docker-environment`
Paso 5 del taller.
1. Crea Laravel 12 sin PHP local:
   `docker run --rm -v "${PWD}/backend:/app" -w /app composer:2 create-project laravel/laravel:^12.0 .`
2. Crea `backend/Dockerfile`, `backend/.dockerignore`, `docker-compose.yml` (servicios `db` y `backend`, volumen `db_data`, *healthcheck*, `backend` en el puerto 8000) y `.env.example` en la raíz y en `backend/`, con `DB_CONNECTION=mariadb`, `DB_HOST=db` y `LOG_CHANNEL=stderr`.
3. Crea `preparar.ps1`, idempotente:
   - copia los `.env.example` a `.env` si no existen;
   - `docker compose up -d --build` y espera a que `db` esté *healthy*;
   - `composer install`, `key:generate` (solo si falta) y `migrate --seed` dentro de `backend`;
   - `npm --prefix frontend install`.
4. Verifica con `docker compose ps`, `http://localhost:8000/up` y que `git status` **no** muestra ningún `.env`.
5. Commits sugeridos: `feat(backend): scaffold laravel 12 project`, `build(docker): add compose with mariadb and api`, `chore: add setup script for windows`.

📸 **F2-01** — Terminal con `docker compose ps` mostrando `db` (healthy) y `backend` en estado **Up**.
📸 **F2-02** — Navegador en `http://localhost:8000/up` con la respuesta de salud de Laravel y la URL visible.
📸 **F2-03** — Terminal con `git status` limpio, sin `.env`, después del último commit.

### Fase 3 — Base de datos · rama: `feat/database-schema`
Paso 6, bloque A.
1. Migraciones, modelos y relaciones de la sección 4, `rol` en `users` y seeders.
2. Ejecuta `docker compose exec backend php artisan migrate:fresh --seed`.
3. Verifica las tablas: `docker compose exec db mariadb -u<usuario> -p<clave> <base> -e "SHOW TABLES; SELECT id, texto, activa, obligatoria FROM preguntas;"`.
4. Commits: uno para migraciones, otro para modelos y otro para seeders.

📸 **F3-01** — Terminal con la salida de `migrate:fresh --seed`, donde cada migración y seeder termina en **DONE**.
📸 **F3-02** — Terminal con `SHOW TABLES` y la consulta de `preguntas` mostrando las 6 preguntas sembradas.

### Fase 4 — API · rama: `feat/survey-api`
Paso 6, bloque B.
1. `php artisan install:api` (Sanctum), middleware `admin`, controladores, FormRequests y API Resources (camelCase, `id` como string) según la sección 3. **No** implementes todavía la regla de 500 caracteres (queda para el TDD).
2. Usa bloques separados y espera la aprobación entre ellos: (a) autenticación, (b) endpoints públicos de la encuesta, (c) endpoints de administración.
3. Verifica con `php artisan route:list --path=api` y con peticiones `curl` o Postman.
4. Commits por bloque, por ejemplo `feat(api): add token authentication with sanctum`.

📸 **F4-01** — Terminal con `route:list --path=api` mostrando todas las rutas de la tabla de la sección 3.
📸 **F4-02** — Postman: `POST /api/envios` **sin** una pregunta obligatoria → respuesta **422** con el mensaje de error visible.
📸 **F4-03** — Postman: `POST /api/envios` válido → respuesta **201** con el `Envio` devuelto.
📸 **F4-04** — Postman: `POST /api/preguntas` **sin token** → **401**, y con token de participante → **403**. Pueden ser dos imágenes: F4-04a y F4-04b.

### Fase 5 — Conectar el front · rama: `feat/frontend-api-integration`
Paso 7 del taller.
1. Crea `frontend/src/servicios/clienteApi.ts`: un `fetch` con base `VITE_API_URL` que añade el token Bearer, convierte los 422 en `Error` con el mensaje del servidor y hace logout ante un 401.
2. Reescribe `preguntas.ts`, `envios.ts` y `sesion.ts` para usar la API. **Mantén las mismas firmas** para que las páginas no cambien. Las preferencias de UI (sidebar fijado) siguen en `localStorage`.
3. Ajusta `tipos.ts` solo en lo necesario (añadir `opcionId` a `Respuesta`) y el envío en `Encuesta.tsx`.
4. Elimina el uso de `datosIniciales.ts` en los servicios. Ahora los datos vienen del seeder.
5. Recorre los 4 casos del taller y verifica `lint` y `build`.

📸 **F5-01** — `/admin` con una pregunta **nueva y obligatoria** recién creada y visible en la lista.
📸 **F5-02** — `/encuesta` intentando enviar **sin** responder esa pregunta: el error visible en la tarjeta de la pregunta.
📸 **F5-03** — Confirmación de envío exitoso con el resumen de sugerencias.
📸 **F5-04** — `/encuesta` después de desactivar la pregunta en `/admin`: la pregunta ya no aparece.
📸 **F5-05** — DevTools (F12) → pestaña **Network**, con la petición `POST /api/envios` seleccionada y el estado 201 visible.
📸 **F5-06** — Vista móvil (F12 → Ctrl+Shift+M, 360 px) de `/encuesta` con el menú lateral abierto.

### Fase 6 — Pruebas y TDD · rama: `test/backend-feature-tests`
Paso 8 del taller.
1. Configura `phpunit.xml` con SQLite en memoria (`DB_CONNECTION=sqlite`, `DB_DATABASE=:memory:`) y usa `RefreshDatabase` en las pruebas.
2. Pruebas de funcionalidad de lo que ya existe (`tests/Feature`):
   - un envío válido se guarda con sus respuestas;
   - si falta una obligatoria → 422 y `assertDatabaseCount('envios', 0)` y `('respuestas', 0)`;
   - una pregunta inactiva no aparece en `/api/encuesta/preguntas` y enviarla da 422;
   - sin token → 401 y con participante → 403 en las rutas de administración;
   - el login correcto devuelve un token y el incorrecto da 422.
   Commit: `test(backend): add feature tests for survey submission`.
3. **Ciclo TDD** con la regla "el comentario no puede superar 500 caracteres":
   - **Rojo:** escribe SOLO la prueba (501 caracteres → 422 y nada guardado). Ejecútala y comprueba que falla por la regla faltante. Commit: `test(backend): add failing test for comment max length`.
   - **Verde:** implementación mínima (`max:500` en el FormRequest) y la prueba pasa. Commit: `feat(api): validate comment max length`.
   - **Refactor:** mejora la estructura (por ejemplo, extraer la constante o los mensajes) y vuelve a ejecutar todo. Commit: `refactor(api): extract submission validation rules`.

📸 **F6-01** — Terminal con `php artisan test` mostrando todas las pruebas de lo existente en **PASS**.
📸 **F6-02** — **ROJO:** terminal con `php artisan test --filter=comentario` y la prueba nueva en **FAIL**, con el motivo visible.
📸 **F6-03** — **VERDE:** la misma prueba en **PASS** después de la implementación.
📸 **F6-04** — Suite completa en **PASS** después del refactor.

### Fase 7 — Integración continua · rama: `ci/github-actions`
Paso 11 del taller.
1. `.github/workflows/ci.yml`, disparado en `push` y `pull_request`:
   - job `backend-tests`: `shivammathur/setup-php` (PHP 8.3 con pdo_sqlite), `composer install`, `.env` desde `.env.example`, `key:generate` y `php artisan test` con SQLite;
   - job `frontend-build`: Node 22, `npm ci`, `npm run lint` y `npm run build`.
2. Push y PR. Espera a que los checks terminen en verde antes de pedir el merge.

📸 **F7-01** — Pestaña **Actions** con la ejecución del workflow en ✔ verde y los dos jobs expandidos.
📸 **F7-02** — El PR mostrando "All checks have passed" **antes** del merge.

### Fase 8 — Entrega continua · rama: `ci/docker-image-delivery`
Paso 12, primera parte.
1. Añade al workflow el job `docker-image`, con `needs: [backend-tests, frontend-build]` y `if: github.event_name == 'push' && github.ref == 'refs/heads/main'`:
   `docker build` de `backend/` con la etiqueta `encuesta-api:${{ github.sha }}`, `docker save | gzip` y `actions/upload-artifact`.
2. Confirma que `.dockerignore` excluye `.env`.
3. Este job solo corre en `main`: la evidencia se toma **después del merge**.

📸 **F8-01** — Después del merge: la ejecución en `main` en Actions, en verde, con el job `docker-image` completado.
📸 **F8-02** — Sección **Artifacts** de esa ejecución, con el archivo de la imagen y su nombre con el SHA.

### Fase 9 — Persistencia, README y cierre · rama: `docs/readme-and-persistence`
Pasos 12 y entrega final.
1. **README.md** completo: requisitos, cómo levantar (`preparar.ps1`), cómo probar, usuarios de demostración, rutas del front y de la API, arquitectura, CI/CD y las tres prácticas cloud-native.
2. Prueba de persistencia: registra un envío desde el front y anota su `id`. Luego `docker compose down` (**sin -v**) y `docker compose up -d`, y comprueba que sigue en la base.
3. Completa `docs/EVIDENCIAS.md` y verifica que no falta ninguna captura.
4. Revisa la autoría de todo el historial: `git log --format='%an <%ae>%n%b' | grep -iE "claude|anthropic|co-authored"` **no debe devolver nada**.

📸 **F9-01** — **ANTES:** consulta `SELECT id, fecha_envio FROM envios ORDER BY id DESC LIMIT 3;` mostrando el envío nuevo.
📸 **F9-02** — Terminal con `docker compose down` y `docker compose up -d` ejecutados.
📸 **F9-03** — **DESPUÉS:** la misma consulta con el mismo envío presente.
📸 **F9-04** — Terminal con `docker compose logs backend --tail 20` (logs accesibles, práctica cloud-native).
📸 **F9-05** — GitHub → pestaña **Pull requests** → filtro *Closed*, con todos los PR en estado **Merged**.
📸 **F9-06** — Salida vacía del comando de verificación de autoría del punto 4.

---

## 6. Correspondencia con la rúbrica

| Criterio (pts) | Dónde se cumple | Evidencias |
|---|---|---|
| Aplicativo y datos (3) | Fases 3, 4 y 5 | F3-*, F4-*, F5-* |
| Testing, TDD y CI (2,5) | Fases 6 y 7 | F6-*, F7-* |
| Contenedores y CD (2,5) | Fases 2, 8 y 9 | F2-*, F8-*, F9-01 a F9-04 |
| Desarrollo con IA (1) | Todos los PR (plantilla) + `PLAN.md` | PR enlazados, F1-03 |
| Repositorio, README y PDF (1) | Fase 9 | F9-05, README |

## 7. Definición de terminado
- [ ] 9 PR mergeados (Fases 1 a 9), cada uno con la plantilla completa.
- [ ] `preparar.ps1` levanta todo desde un clon limpio.
- [ ] `php artisan test` en verde en local y en Actions.
- [ ] Artefacto de imagen generado en `main`.
- [ ] Ningún `.env` real en el repositorio y ningún coautor en el historial.
- [ ] Todas las capturas registradas en `docs/EVIDENCIAS.md`.
