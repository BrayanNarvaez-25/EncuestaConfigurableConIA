/**
 * Cliente HTTP de la API: agrega el token, traduce los errores a mensajes legibles
 * y cierra la sesión cuando el servidor ya no reconoce el token.
 */

const URL_BASE: string = import.meta.env.VITE_API_URL ?? '/api';
const CLAVE_TOKEN = 'guia_negocio_token_v1';

interface OpcionesPeticion {
  metodo?: 'GET' | 'POST' | 'PUT' | 'PATCH';
  cuerpo?: unknown;
  /** Evita volver a la pantalla de acceso si el token ya no sirve. */
  sinRedireccion?: boolean;
}

export function obtenerToken(): string | null {
  return window.localStorage.getItem(CLAVE_TOKEN);
}

export function guardarToken(token: string): void {
  window.localStorage.setItem(CLAVE_TOKEN, token);
}

export function borrarToken(): void {
  window.localStorage.removeItem(CLAVE_TOKEN);
}

export async function peticion<T>(ruta: string, opciones: OpcionesPeticion = {}): Promise<T> {
  const { metodo = 'GET', cuerpo, sinRedireccion = false } = opciones;
  const token = obtenerToken();

  const cabeceras: Record<string, string> = { Accept: 'application/json' };
  if (cuerpo !== undefined) {
    cabeceras['Content-Type'] = 'application/json';
  }
  if (token) {
    cabeceras.Authorization = `Bearer ${token}`;
  }

  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_BASE}${ruta}`, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor.');
  }

  if (respuesta.ok) {
    return (await respuesta.json()) as T;
  }

  const datos = (await respuesta.json().catch(() => null)) as { message?: string } | null;

  if (respuesta.status === 401) {
    borrarToken();
    if (token && !sinRedireccion) {
      // Al recargar, la aplicación vuelve a comprobar la sesión y pide acceso
      window.location.hash = '#/acceso';
      window.location.reload();
    }
  }

  // Los errores del servidor no muestran detalles internos a la persona usuaria
  const mensaje = respuesta.status < 500 ? datos?.message : undefined;
  throw new Error(mensaje ?? 'Ocurrió un error en el servidor. Intenta nuevamente.');
}
