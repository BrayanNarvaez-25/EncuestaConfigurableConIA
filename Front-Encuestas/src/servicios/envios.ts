import { ENVIOS_INICIALES } from '../datos/datosIniciales';
import type { Envio, Respuesta } from '../tipos';

const CLAVE_ALMACENAMIENTO = 'guia_negocio_envios_v1';

function generarIdEnvio(): string {
  const aleatorio = Math.random().toString(36).slice(2, 8);
  return `env-${Date.now()}-${aleatorio}`;
}

function clonarEnvios(envios: Envio[]): Envio[] {
  return envios.map((envio) => ({
    ...envio,
    respuestas: envio.respuestas.map((respuesta) => ({ ...respuesta })),
  }));
}

function leerEnviosLocales(): Envio[] {
  try {
    const crudo = window.localStorage.getItem(CLAVE_ALMACENAMIENTO);
    if (!crudo) {
      const iniciales = clonarEnvios(ENVIOS_INICIALES);
      guardarEnviosLocales(iniciales);
      return iniciales;
    }

    const analizado: unknown = JSON.parse(crudo);
    if (!Array.isArray(analizado)) {
      return clonarEnvios(ENVIOS_INICIALES);
    }

    return analizado as Envio[];
  } catch {
    return clonarEnvios(ENVIOS_INICIALES);
  }
}

function guardarEnviosLocales(envios: Envio[]): void {
  window.localStorage.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify(envios));
}

/**
 * Lista todos los envíos guardados en orden del más reciente al más antiguo.
 * En una fase posterior, se reemplazará por: GET /api/envios
 */
export async function listarEnvios(): Promise<Envio[]> {
  return clonarEnvios(leerEnviosLocales()).sort(
    (a, b) => new Date(b.fechaEnvio).getTime() - new Date(a.fechaEnvio).getTime(),
  );
}

/**
 * Registra un nuevo envío de la encuesta conservando la copia literal del enunciado de cada pregunta.
 * En una fase posterior, se reemplazará por: POST /api/envios
 */
export async function registrarEnvio(respuestas: Respuesta[]): Promise<Envio> {
  if (respuestas.length === 0) {
    throw new Error('Debes responder al menos una pregunta antes de enviar la encuesta.');
  }

  const respuestasLimpias: Respuesta[] = respuestas.map((respuesta) => {
    const comentarioLimpio = respuesta.comentario?.trim();
    if (comentarioLimpio && comentarioLimpio.length > 0) {
      return {
        preguntaId: respuesta.preguntaId,
        textoPregunta: respuesta.textoPregunta,
        valor: respuesta.valor,
        comentario: comentarioLimpio.slice(0, 500),
      };
    }
    return {
      preguntaId: respuesta.preguntaId,
      textoPregunta: respuesta.textoPregunta,
      valor: respuesta.valor,
    };
  });

  const nuevoEnvio: Envio = {
    id: generarIdEnvio(),
    fechaEnvio: new Date().toISOString(),
    respuestas: respuestasLimpias,
  };

  const envios = leerEnviosLocales();
  guardarEnviosLocales([nuevoEnvio, ...envios]);

  return {
    ...nuevoEnvio,
    respuestas: nuevoEnvio.respuestas.map((respuesta) => ({ ...respuesta })),
  };
}
