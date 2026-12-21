import type { Envio, Respuesta } from '../tipos';
import { peticion } from './clienteApi';

/** Lista los envíos del más reciente al más antiguo. GET /api/envios */
export async function listarEnvios(): Promise<Envio[]> {
  return peticion<Envio[]>('/envios');
}

/**
 * Registra un envío de la encuesta. POST /api/envios
 * Solo viajan los identificadores: los textos los copia el servidor.
 */
export async function registrarEnvio(respuestas: Respuesta[]): Promise<Envio> {
  if (respuestas.length === 0) {
    throw new Error('Debes responder al menos una pregunta antes de enviar la encuesta.');
  }

  return peticion<Envio>('/envios', {
    metodo: 'POST',
    cuerpo: {
      respuestas: respuestas.map(({ preguntaId, opcionId, comentario }) => ({
        preguntaId,
        opcionId,
        comentario: comentario?.trim() || undefined,
      })),
    },
  });
}
