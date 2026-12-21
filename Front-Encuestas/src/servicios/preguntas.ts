import type { DatosPreguntaEntrada, Pregunta } from '../tipos';
import { peticion } from './clienteApi';

/** Revisa los datos antes de enviarlos; el servidor aplica las mismas reglas. */
function validarEntradaPregunta(entrada: DatosPreguntaEntrada): void {
  if (entrada.texto.trim().length === 0) {
    throw new Error('El enunciado de la pregunta no puede estar vacío.');
  }

  if (entrada.opciones.length < 2) {
    throw new Error('Debes incluir al menos 2 opciones de respuesta.');
  }

  entrada.opciones.forEach((opcion, indice) => {
    if (opcion.texto.trim().length === 0) {
      throw new Error(`El texto de la opción ${indice + 1} es obligatorio.`);
    }
    if (opcion.sugerencia.trim().length === 0) {
      throw new Error(`La sugerencia de la opción ${indice + 1} es obligatoria.`);
    }
  });
}

/** Obtiene todas las preguntas configuradas (activas e inactivas). GET /api/preguntas */
export async function listarPreguntas(): Promise<Pregunta[]> {
  return peticion<Pregunta[]>('/preguntas');
}

/** Obtiene únicamente las preguntas activas. GET /api/encuesta/preguntas */
export async function listarPreguntasActivas(): Promise<Pregunta[]> {
  return peticion<Pregunta[]>('/encuesta/preguntas');
}

/** Crea una nueva pregunta validada. POST /api/preguntas */
export async function crearPregunta(entrada: DatosPreguntaEntrada): Promise<Pregunta> {
  validarEntradaPregunta(entrada);
  return peticion<Pregunta>('/preguntas', { metodo: 'POST', cuerpo: entrada });
}

/** Actualiza el texto, opciones o banderas de una pregunta. PUT /api/preguntas/:id */
export async function actualizarPregunta(
  id: string,
  entrada: DatosPreguntaEntrada,
): Promise<Pregunta> {
  validarEntradaPregunta(entrada);
  return peticion<Pregunta>(`/preguntas/${id}`, { metodo: 'PUT', cuerpo: entrada });
}

/** Activa o desactiva una pregunta sin eliminarla. PATCH /api/preguntas/:id */
export async function cambiarEstadoPregunta(id: string, activa: boolean): Promise<Pregunta> {
  return peticion<Pregunta>(`/preguntas/${id}`, { metodo: 'PATCH', cuerpo: { activa } });
}

/** Cambia si una pregunta es obligatoria u opcional. PATCH /api/preguntas/:id */
export async function cambiarObligatoriedadPregunta(
  id: string,
  obligatoria: boolean,
): Promise<Pregunta> {
  return peticion<Pregunta>(`/preguntas/${id}`, { metodo: 'PATCH', cuerpo: { obligatoria } });
}
