# Encuesta configurable con IA

Encuesta configurable para personas que quieren abrir un negocio. El administrador gestiona las preguntas y cada participante recibe una sugerencia según la opción que elige.

Proyecto del taller *Metodologías de Desarrollo · Semanas 11 y 12 · UISEK*.

## Requisitos

- Windows con PowerShell
- Docker Desktop (WSL 2), en ejecución
- Node.js 22 o superior
- Git

PHP, Composer y MariaDB no se instalan en Windows: corren en Docker.

## Cómo levantarlo

```powershell
git clone https://github.com/BrayanNarvaez-25/EncuestaConfigurableConIA.git
cd EncuestaConfigurableConIA
powershell -ExecutionPolicy Bypass -File .\preparar.ps1
npm --prefix Front-Encuestas run dev
```

`preparar.ps1` crea los `.env`, levanta los contenedores, instala dependencias, genera la clave, crea las tablas con los datos iniciales e instala el front. Se puede ejecutar varias veces.

| Servicio | Dirección |
|---|---|
| Front | http://localhost:5173 |
| API | http://localhost:8000/api |
| Salud de la API | http://localhost:8000/up |

Para detenerlo: `docker compose down`. **No uses `-v`**, porque borra la base de datos.

## Usuarios de demostración

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@guianegocio.com` | `admin123` |
| Participante | `participante@guianegocio.com` | `demo123` |

Son cuentas y claves solo para desarrollo local.

## Cómo probarlo

```powershell
docker compose exec backend php artisan test   # pruebas del back (SQLite en memoria)
npm --prefix Front-Encuestas run lint          # revisión de tipos
npm --prefix Front-Encuestas run build         # compilación del front
```

## Rutas del front

| Ruta | Acceso | Pantalla |
|---|---|---|
| `/#/acceso` | público | Inicio de sesión |
| `/#/encuesta` | con sesión | Responder la encuesta |
| `/#/admin` | administrador | Gestionar preguntas y ver envíos |

## Rutas de la API

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/api/login` | público | Devuelve el token y la sesión |
| POST | `/api/logout` | con token | Revoca el token |
| GET | `/api/sesion` | con token | Sesión actual |
| GET | `/api/encuesta/preguntas` | público | Preguntas activas |
| POST | `/api/envios` | público | Registra un envío |
| GET | `/api/preguntas` | administrador | Todas las preguntas |
| POST | `/api/preguntas` | administrador | Crea una pregunta |
| PUT | `/api/preguntas/{id}` | administrador | Edita una pregunta y sus opciones |
| PATCH | `/api/preguntas/{id}` | administrador | Activa o marca como obligatoria |
| GET | `/api/envios` | administrador | Historial de envíos |

Las preguntas no se eliminan: se desactivan, y así se conserva el historial.

## Arquitectura

```
Navegador ──► Vite (5173) ──/api──► Laravel 12 (8000) ──► MariaDB 11.4
                                    contenedor backend     contenedor db + volumen db_data
```

| Carpeta | Contenido |
|---|---|
| `Front-Encuestas/` | React 19, Vite y TypeScript. Las pantallas solo hablan con `src/servicios/` |
| `Back-Encuestas/` | API REST en Laravel 12 con Sanctum |
| `.github/` | Workflow de CI/CD y plantilla de PR |
| `docs/` | Registro de evidencias |

El envío de la encuesta se valida en el servidor y se guarda dentro de una transacción. Los textos de la pregunta y la opción se copian desde la base, no desde el cliente.

## Integración y entrega continua

El workflow [ci.yml](.github/workflows/ci.yml) se ejecuta en cada `push` y `pull_request`:

1. **Pruebas del back:** PHP 8.3 y `php artisan test`.
2. **Compilación del front:** `npm ci`, `lint` y `build`.
3. **Imagen Docker de la API** (solo en `main`, si lo anterior pasa): publica `encuesta-api-<sha>.tar.gz` como artefacto.

La imagen descargada se carga con `docker load -i encuesta-api-<sha>.tar.gz`. No incluye ningún `.env`: al ejecutarla hay que pasarle `APP_KEY` y las variables `DB_*`.

## Prácticas cloud-native

1. **Configuración por variables de entorno:** credenciales y conexión llegan desde `docker-compose.yml` y `.env`, fuera del código.
2. **Logs a `stderr`:** se consultan con `docker compose logs backend`.
3. **Estado fuera del contenedor:** los datos viven en MariaDB, en el volumen `db_data`; el contenedor de la API se puede recrear sin perderlos. La base tiene *healthcheck* y la API espera a que esté sana.

## Desarrollo con IA

El proyecto se construyó con Claude Code siguiendo [ESPECIFICACION.md](ESPECIFICACION.md). Los planes por fase están en [PLAN.md](PLAN.md), las reglas de trabajo en [CLAUDE.md](CLAUDE.md), las capturas en [docs/EVIDENCIAS.md](docs/EVIDENCIAS.md) y cada Pull Request describe el prompt, el plan y las correcciones.
