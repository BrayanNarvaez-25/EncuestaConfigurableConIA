import type { CuentaPrueba, SesionUsuario } from '../tipos';
import { borrarToken, guardarToken, obtenerToken, peticion } from './clienteApi';

const CLAVE_SIDEBAR_FIJADO = 'guia_negocio_sidebar_fijado_v1';

/** Cuentas de demostración que crea el seeder del back; se muestran en la pantalla de acceso. */
const CUENTAS_DEMOSTRACION: CuentaPrueba[] = [
  {
    correo: 'admin@guianegocio.com',
    contrasena: 'admin123',
    nombre: 'Administrador General',
    iniciales: 'AG',
    rol: 'administrador',
    etiquetaRol: 'Administrador',
  },
  {
    correo: 'participante@guianegocio.com',
    contrasena: 'demo123',
    nombre: 'Emprendedor Demo',
    iniciales: 'ED',
    rol: 'participante',
    etiquetaRol: 'Participante',
  },
];

export async function listarCuentasPrueba(): Promise<CuentaPrueba[]> {
  return CUENTAS_DEMOSTRACION.map((cuenta) => ({ ...cuenta }));
}

/** Devuelve la sesión del token guardado, o null si no hay o ya no es válido. GET /api/sesion */
export async function obtenerSesion(): Promise<SesionUsuario | null> {
  if (!obtenerToken()) {
    return null;
  }

  try {
    return await peticion<SesionUsuario>('/sesion', { sinRedireccion: true });
  } catch {
    return null;
  }
}

/** Inicia sesión y guarda el token. POST /api/login */
export async function iniciarSesion(
  correo: string,
  contrasena: string,
): Promise<SesionUsuario> {
  const correoLimpio = correo.trim().toLowerCase();
  const contrasenaLimpia = contrasena.trim();

  if (correoLimpio.length === 0 || contrasenaLimpia.length === 0) {
    throw new Error('Ingresa tu correo electrónico y contraseña para continuar.');
  }

  const { token, sesion } = await peticion<{ token: string; sesion: SesionUsuario }>('/login', {
    metodo: 'POST',
    cuerpo: { correo: correoLimpio, contrasena: contrasenaLimpia },
  });

  guardarToken(token);
  return sesion;
}

/** Cierra la sesión activa. POST /api/logout */
export async function cerrarSesion(): Promise<void> {
  try {
    await peticion('/logout', { metodo: 'POST', sinRedireccion: true });
  } catch {
    // Aunque el servidor no responda, la sesión se cierra en este navegador
  } finally {
    borrarToken();
  }
}

/** Lee la preferencia de barra lateral fijada en escritorio. */
export async function obtenerSidebarFijado(): Promise<boolean> {
  try {
    return window.localStorage.getItem(CLAVE_SIDEBAR_FIJADO) === 'true';
  } catch {
    return false;
  }
}

/** Guarda la preferencia de barra lateral fijada en escritorio. */
export async function guardarSidebarFijado(fijado: boolean): Promise<void> {
  window.localStorage.setItem(CLAVE_SIDEBAR_FIJADO, fijado ? 'true' : 'false');
}
