import { CUENTAS_PRUEBA } from '../datos/datosIniciales';
import type { CuentaPrueba, SesionUsuario } from '../tipos';

const CLAVE_SESION = 'guia_negocio_sesion_v2';
const CLAVE_SIDEBAR_FIJADO = 'guia_negocio_sidebar_fijado_v1';

/**
 * Valida que el objeto recuperado de localStorage corresponda a una sesión válida.
 */
function esSesionValida(valor: unknown): valor is SesionUsuario {
  if (typeof valor !== 'object' || valor === null) {
    return false;
  }
  const candidato = valor as Partial<SesionUsuario>;
  return (
    candidato.activa === true &&
    typeof candidato.nombre === 'string' &&
    typeof candidato.iniciales === 'string' &&
    typeof candidato.correo === 'string' &&
    (candidato.rol === 'administrador' || candidato.rol === 'participante') &&
    typeof candidato.iniciadaEn === 'string'
  );
}

/**
 * Devuelve las cuentas de prueba disponibles para mostrar en la pantalla de acceso.
 * En una fase posterior, esto se eliminará al conectar con autenticación real en Laravel.
 */
export async function listarCuentasPrueba(): Promise<CuentaPrueba[]> {
  return CUENTAS_PRUEBA.map((cuenta) => ({ ...cuenta }));
}

/**
 * Consulta si existe una sesión activa en localStorage.
 * En una fase posterior, se reemplazará por: GET /api/sesion
 */
export async function obtenerSesion(): Promise<SesionUsuario | null> {
  try {
    const crudo = window.localStorage.getItem(CLAVE_SESION);
    if (!crudo) {
      return null;
    }
    const analizado: unknown = JSON.parse(crudo);
    return esSesionValida(analizado) ? analizado : null;
  } catch {
    return null;
  }
}

/**
 * Inicia sesión validando correo y contraseña contra las cuentas de prueba.
 * En una fase posterior, se reemplazará por: POST /api/login
 */
export async function iniciarSesion(
  correo: string,
  contrasena: string,
): Promise<SesionUsuario> {
  const correoLimpio = correo.trim().toLowerCase();
  const contrasenaLimpia = contrasena.trim();

  if (correoLimpio.length === 0 || contrasenaLimpia.length === 0) {
    throw new Error('Ingresa tu correo electrónico y contraseña para continuar.');
  }

  const cuenta = CUENTAS_PRUEBA.find(
    (item) =>
      item.correo.toLowerCase() === correoLimpio && item.contrasena === contrasenaLimpia,
  );

  if (!cuenta) {
    throw new Error(
      'Correo o contraseña incorrectos. Verifica los datos o usa una cuenta de prueba.',
    );
  }

  const sesion: SesionUsuario = {
    activa: true,
    nombre: cuenta.nombre,
    iniciales: cuenta.iniciales,
    correo: cuenta.correo,
    rol: cuenta.rol,
    iniciadaEn: new Date().toISOString(),
  };

  window.localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  return { ...sesion };
}

/**
 * Cierra la sesión activa.
 * En una fase posterior, se reemplazará por: POST /api/logout
 */
export async function cerrarSesion(): Promise<void> {
  window.localStorage.removeItem(CLAVE_SESION);
}

/**
 * Lee la preferencia de barra lateral fijada en escritorio.
 */
export async function obtenerSidebarFijado(): Promise<boolean> {
  try {
    return window.localStorage.getItem(CLAVE_SIDEBAR_FIJADO) === 'true';
  } catch {
    return false;
  }
}

/**
 * Guarda la preferencia de barra lateral fijada en escritorio.
 */
export async function guardarSidebarFijado(fijado: boolean): Promise<void> {
  window.localStorage.setItem(CLAVE_SIDEBAR_FIJADO, fijado ? 'true' : 'false');
}
