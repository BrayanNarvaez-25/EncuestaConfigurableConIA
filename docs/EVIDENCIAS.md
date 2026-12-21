# Evidencias

| ID | Fase | Descripción | Estado |
|---|---|---|---|
| F0-01 | 0 | Versiones de las herramientas e identidad de Git | ✅ |
| F0-02 | 0 | Repositorio inicial en GitHub | ✅ |
| F1-01 | 1 | Front importado y `package.json` sin restos de AI Studio | ✅ |
| F1-02 | 1 | Pantalla de acceso en `http://localhost:5173` | ✅ |
| F1-03 | 1 | Archivos cambiados del PR #1 antes del merge | ✅ |
| F2-01 | 2 | Contenedores `db` (healthy) y `backend` en marcha | ✅ |
| F2-02 | 2 | Respuesta de salud en `http://localhost:8000/up` | ✅ |
| F2-03 | 2 | `git status` limpio, sin `.env` | ✅ |
| F3-01 | 3 | `migrate:fresh --seed` completo | ✅ |
| F3-02 | 3 | Tablas y 6 preguntas sembradas | ✅ |
| F4-01 | 4 | Rutas de la API | ✅ |
| F4-02 | 4 | Envío sin pregunta obligatoria (422) | ✅ |
| F4-03 | 4 | Envío válido (201) | ✅ |
| F4-04a | 4 | Crear pregunta sin token (401) | ✅ |
| F4-04b | 4 | Crear pregunta como participante (403) | ✅ |
| F5-01 | 5 | Pregunta obligatoria nueva en `/admin` | ✅ |
| F5-02 | 5 | Error al enviar sin la pregunta obligatoria | ✅ |
| F5-03 | 5 | Envío exitoso con sugerencias | ✅ |
| F5-04 | 5 | Pregunta desactivada ya no aparece | ✅ |
| F5-05 | 5 | `POST /api/envios` con estado 201 en Network | ✅ |
| F5-06 | 5 | Vista móvil con el menú abierto | ✅ |
| F6-01 | 6 | Pruebas de lo existente en PASS | ✅ |
| F6-02 | 6 | TDD rojo: comentario de 501 caracteres en FAIL | ✅ |
| F6-03 | 6 | TDD verde: la misma prueba en PASS | ✅ |
| F6-04 | 6 | Suite completa en PASS tras el refactor | ✅ |
| F7-01 | 7 | Workflow en verde con los dos trabajos | ✅ |
| F7-02 | 7 | Checks del PR en verde antes del merge | ✅ |
| F8-01 | 8 | Ejecución en `main` con el trabajo `docker-image` | ✅ |
| F8-02 | 8 | Artefacto de la imagen con el SHA | ✅ |
| F9-01 | 9 | Envío antes de apagar | ✅ |
| F9-02 | 9 | `docker compose down` y `up -d` | ✅ |
| F9-03 | 9 | El mismo envío después de levantar | ✅ |
| F9-04 | 9 | Logs de la API | ✅ |
| F9-05 | 9 | Pull Requests 1 a 9 fusionados | ✅ |
| F9-06 | 9 | Historial sin coautores | ✅ |
