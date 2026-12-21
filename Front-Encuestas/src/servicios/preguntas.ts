import { PREGUNTAS_INICIALES } from '../datos/datosIniciales';
import type { DatosPreguntaEntrada, Opcion, Pregunta } from '../tipos';

const CLAVE_ALMACENAMIENTO = 'guia_negocio_preguntas_v1';

/** Genera un identificador único legible para preguntas y opciones. */
function generarId(prefijo: string): string {
  const aleatorio = Math.random().toString(36).slice(2, 8);
  return `${prefijo}-${Date.now()}-${aleatorio}`;
}

/** Clona en profundidad una lista de preguntas para evitar mutaciones accidentales. */
function clonarPreguntas(preguntas: Pregunta[]): Pregunta[] {
  return preguntas.map((pregunta) => ({
    ...pregunta,
    opciones: pregunta.opciones.map((opcion) => ({ ...opcion })),
  }));
}

/** Lee y asegura la integridad mínima de las preguntas persistidas en localStorage. */
function leerPreguntasLocales(): Pregunta[] {
  try {
    const crudo = window.localStorage.getItem(CLAVE_ALMACENAMIENTO);
    if (!crudo) {
      const iniciales = clonarPreguntas(PREGUNTAS_INICIALES);
      guardarPreguntasLocales(iniciales);
      return iniciales;
    }

    const analizado: unknown = JSON.parse(crudo);
    if (!Array.isArray(analizado)) {
      const iniciales = clonarPreguntas(PREGUNTAS_INICIALES);
      guardarPreguntasLocales(iniciales);
      return iniciales;
    }

    return analizado as Pregunta[];
  } catch {
    return clonarPreguntas(PREGUNTAS_INICIALES);
  }
}

function guardarPreguntasLocales(preguntas: Pregunta[]): void {
  window.localStorage.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify(preguntas));
}

function normalizarOpciones(opciones: DatosPreguntaEntrada['opciones']): Opcion[] {
  return opciones.map((opcion) => ({
    id: opcion.id && opcion.id.trim() !== '' ? opcion.id : generarId('opt'),
    texto: opcion.texto.trim(),
    sugerencia: opcion.sugerencia.trim(),
  }));
}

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

/**
 * Obtiene todas las preguntas configuradas (activas e inactivas).
 * En una fase posterior, se reemplazará por: GET /api/preguntas
 */
export async function listarPreguntas(): Promise<Pregunta[]> {
  return clonarPreguntas(leerPreguntasLocales());
}

/**
 * Obtiene únicamente las preguntas activas para el participante.
 * En una fase posterior, se reemplazará por: GET /api/encuesta/preguntas
 */
export async function listarPreguntasActivas(): Promise<Pregunta[]> {
  return clonarPreguntas(leerPreguntasLocales().filter((pregunta) => pregunta.activa));
}

/**
 * Crea una nueva pregunta validada.
 * En una fase posterior, se reemplazará por: POST /api/preguntas
 */
export async function crearPregunta(entrada: DatosPreguntaEntrada): Promise<Pregunta> {
  validarEntradaPregunta(entrada);

  const preguntas = leerPreguntasLocales();
  const nuevaPregunta: Pregunta = {
    id: generarId('preg'),
    texto: entrada.texto.trim(),
    activa: entrada.activa,
    obligatoria: entrada.obligatoria,
    opciones: normalizarOpciones(entrada.opciones),
  };

  guardarPreguntasLocales([...preguntas, nuevaPregunta]);
  return {
    ...nuevaPregunta,
    opciones: nuevaPregunta.opciones.map((opcion) => ({ ...opcion })),
  };
}

/**
 * Actualiza el texto, opciones o banderas de una pregunta existente.
 * En una fase posterior, se reemplazará por: PUT /api/preguntas/:id
 */
export async function actualizarPregunta(
  id: string,
  entrada: DatosPreguntaEntrada,
): Promise<Pregunta> {
  validarEntradaPregunta(entrada);

  const preguntas = leerPreguntasLocales();
  const indice = preguntas.findIndex((pregunta) => pregunta.id === id);

  if (indice === -1) {
    throw new Error('No se encontró la pregunta que intentas editar.');
  }

  const actualizada: Pregunta = {
    id,
    texto: entrada.texto.trim(),
    activa: entrada.activa,
    obligatoria: entrada.obligatoria,
    opciones: normalizarOpciones(entrada.opciones),
  };

  const siguientes = [...preguntas];
  siguientes[indice] = actualizada;
  guardarPreguntasLocales(siguientes);

  return {
    ...actualizada,
    opciones: actualizada.opciones.map((opcion) => ({ ...opcion })),
  };
}

/**
 * Cambia el estado activo/inactivo de una pregunta sin eliminarla ni afectar el historial.
 * En una fase posterior, se reemplazará por: PATCH /api/preguntas/:id
 */
export async function cambiarEstadoPregunta(id: string, activa: boolean): Promise<Pregunta> {
  const preguntas = leerPreguntasLocales();
  const indice = preguntas.findIndex((pregunta) => pregunta.id === id);

  if (indice === -1) {
    throw new Error('No se encontró la pregunta solicitada.');
  }

  const actualizada: Pregunta = {
    ...preguntas[indice],
    activa,
  };

  const siguientes = [...preguntas];
  siguientes[indice] = actualizada;
  guardarPreguntasLocales(siguientes);

  return {
    ...actualizada,
    opciones: actualizada.opciones.map((opcion) => ({ ...opcion })),
  };
}

/**
 * Cambia si una pregunta es obligatoria u opcional.
 * En una fase posterior, se reemplazará por: PATCH /api/preguntas/:id
 */
export async function cambiarObligatoriedadPregunta(
  id: string,
  obligatoria: boolean,
): Promise<Pregunta> {
  const preguntas = leerPreguntasLocales();
  const indice = preguntas.findIndex((pregunta) => pregunta.id === id);

  if (indice === -1) {
    throw new Error('No se encontró la pregunta solicitada.');
  }

  const actualizada: Pregunta = {
    ...preguntas[indice],
    obligatoria,
  };

  const siguientes = [...preguntas];
  siguientes[indice] = actualizada;
  guardarPreguntasLocales(siguientes);

  return {
    ...actualizada,
    opciones: actualizada.opciones.map((opcion) => ({ ...opcion })),
  };
}
