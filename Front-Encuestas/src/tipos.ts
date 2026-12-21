/**
 * Tipos de dominio para la encuesta configurable de emprendedores.
 * Diseñados para corresponderse directamente con futuras respuestas JSON de una API Laravel.
 */

export type RolUsuario = 'administrador' | 'participante';

export interface Opcion {
  id: string;
  texto: string;
  sugerencia: string;
}

export interface Pregunta {
  id: string;
  texto: string;
  activa: boolean;
  obligatoria: boolean;
  opciones: Opcion[];
}

export interface Respuesta {
  preguntaId: string;
  /** Opción elegida; es null en el historial si esa opción se eliminó después. */
  opcionId: string | null;
  /** Copia literal del texto de la pregunta al momento de responder para preservar el historial. */
  textoPregunta: string;
  /** Texto de la opción seleccionada. */
  valor: string;
  comentario?: string;
}

export interface Envio {
  id: string;
  fechaEnvio: string;
  respuestas: Respuesta[];
}

export interface DatosPreguntaEntrada {
  texto: string;
  activa: boolean;
  obligatoria: boolean;
  opciones: Array<{
    id?: string;
    texto: string;
    sugerencia: string;
  }>;
}

export interface ResumenAdmin {
  total: number;
  activas: number;
  obligatorias: number;
  envios: number;
}

export interface CuentaPrueba {
  correo: string;
  contrasena: string;
  nombre: string;
  iniciales: string;
  rol: RolUsuario;
  etiquetaRol: string;
}

export interface SesionUsuario {
  activa: boolean;
  nombre: string;
  iniciales: string;
  correo: string;
  rol: RolUsuario;
  iniciadaEn: string;
}
