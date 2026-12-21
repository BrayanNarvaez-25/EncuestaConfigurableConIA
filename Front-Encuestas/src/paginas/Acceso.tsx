import { useEffect, useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Eye,
  EyeOff,
  History,
  ShieldCheck,
} from 'lucide-react';
import { Aviso } from '../componentes/Aviso';
import { listarCuentasPrueba } from '../servicios/sesion';
import type { CuentaPrueba, SesionUsuario } from '../tipos';

interface AccesoProps {
  sesion: SesionUsuario | null;
  onIniciarSesion: (correo: string, contrasena: string) => Promise<SesionUsuario>;
}

/**
 * Pantalla de inicio de sesión con diseño dividido (panel informativo oscuro y formulario claro).
 * Permite iniciar sesión como administrador o participante usando credenciales de prueba.
 */
export function Acceso({ sesion, onIniciarSesion }: AccesoProps) {
  const navegar = useNavigate();
  const [cuentasPrueba, setCuentasPrueba] = useState<CuentaPrueba[]>([]);
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [mostrarClave, setMostrarClave] = useState(false);
  const [ingresando, setIngresando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    const cargarCuentas = async () => {
      const lista = await listarCuentasPrueba();
      if (activo) {
        setCuentasPrueba(lista);
      }
    };
    void cargarCuentas();
    return () => {
      activo = false;
    };
  }, []);

  if (sesion) {
    const destino = sesion.rol === 'administrador' ? '/admin' : '/encuesta';
    return <Navigate to={destino} replace />;
  }

  const manejarEnvio = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    setError(null);
    setIngresando(true);
    try {
      const sesionCreada = await onIniciarSesion(correo, contrasena);
      const destino = sesionCreada.rol === 'administrador' ? '/admin' : '/encuesta';
      navegar(destino, { replace: true });
    } catch (errorCapturado) {
      setError(
        errorCapturado instanceof Error
          ? errorCapturado.message
          : 'No se pudo iniciar sesión. Intenta nuevamente.',
      );
    } finally {
      setIngresando(false);
    }
  };

  const autocompletarCuenta = (cuenta: CuentaPrueba) => {
    setCorreo(cuenta.correo);
    setContrasena(cuenta.contrasena);
    setError(null);
  };

  return (
    <main className="acceso-pantalla">
      {/* Panel izquierdo oscuro cálido */}
      <section className="acceso-lado-oscuro" aria-label="Presentación de Guía de Negocio">
        <div className="acceso-marca">
          <span className="acceso-marca-emblema" aria-hidden="true">
            G
          </span>
          <span className="acceso-marca-texto">Guía de Negocio</span>
        </div>

        <div className="acceso-hero">
          <h1 className="acceso-titular">
            Decisiones claras,
            <span className="acceso-titular-destacado">antes de abrir.</span>
          </h1>
          <p className="acceso-bajada">
            Plataforma de orientación para personas que desean iniciar un negocio. Configura las
            preguntas como administrador y ofrece recomendaciones concretas por cada respuesta.
          </p>

          <ul className="acceso-lista-beneficios">
            <li className="acceso-beneficio">
              <span className="acceso-beneficio-icono" aria-hidden="true">
                <ClipboardList size={16} />
              </span>
              <span>Encuesta configurable con preguntas activas, inactivas y obligatorias.</span>
            </li>
            <li className="acceso-beneficio">
              <span className="acceso-beneficio-icono" aria-hidden="true">
                <CheckCircle2 size={16} />
              </span>
              <span>Sugerencia práctica e inmediata al elegir cada opción de respuesta.</span>
            </li>
            <li className="acceso-beneficio">
              <span className="acceso-beneficio-icono" aria-hidden="true">
                <ShieldCheck size={16} />
              </span>
              <span>Dos perfiles independientes: administrador y participante.</span>
            </li>
            <li className="acceso-beneficio">
              <span className="acceso-beneficio-icono" aria-hidden="true">
                <History size={16} />
              </span>
              <span>Historial de envíos preservado aunque se desactiven preguntas.</span>
            </li>
          </ul>
        </div>

        <p className="acceso-pie-nota">Prototipo con datos simulados · Guía de Negocio</p>
      </section>

      {/* Panel derecho claro con formulario de acceso */}
      <section className="acceso-lado-claro" aria-labelledby="titulo-iniciar-sesion">
        <div className="acceso-formulario-caja">
          <div className="acceso-form-cabeza">
            <h2 id="titulo-iniciar-sesion" className="acceso-form-titulo">
              Iniciar sesión
            </h2>
            <p className="acceso-form-subtitulo">
              Ingresa con tu correo y contraseña para continuar.
            </p>
          </div>

          {error ? <Aviso tipo="error" mensaje={error} onCerrar={() => setError(null)} /> : null}

          <form className="acceso-form" onSubmit={(evento) => void manejarEnvio(evento)} noValidate>
            <div className="campo">
              <label htmlFor="acceso-correo" className="campo-etiqueta">
                Correo electrónico
              </label>
              <input
                id="acceso-correo"
                type="email"
                autoComplete="username"
                className="campo-entrada"
                placeholder="admin@guianegocio.com"
                value={correo}
                onChange={(evento) => setCorreo(evento.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="acceso-contrasena" className="campo-etiqueta">
                Contraseña
              </label>
              <div className="acceso-clave-envoltura">
                <input
                  id="acceso-contrasena"
                  type={mostrarClave ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="campo-entrada"
                  placeholder="Ingresa tu contraseña"
                  value={contrasena}
                  onChange={(evento) => setContrasena(evento.target.value)}
                />
                <button
                  type="button"
                  className="acceso-clave-toggle"
                  onClick={() => setMostrarClave((valor) => !valor)}
                  aria-label={mostrarClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {mostrarClave ? (
                    <EyeOff size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="boton boton-primario acceso-boton-ingresar"
              disabled={ingresando}
            >
              {ingresando ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>

          <div className="acceso-credenciales" aria-label="Credenciales de prueba">
            <p className="acceso-credenciales-titulo">Credenciales de prueba</p>
            <div className="acceso-credenciales-lista">
              {cuentasPrueba.map((cuenta) => (
                <div key={cuenta.correo} className="acceso-credencial-fila">
                  <div className="acceso-credencial-datos">
                    <span className="acceso-credencial-rol">{cuenta.etiquetaRol}</span>
                    <span className="acceso-credencial-linea">
                      <span className="acceso-credencial-correo">{cuenta.correo}</span>
                      {' / '}
                      <span>{cuenta.contrasena}</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    className="boton boton-secundario boton-compacto"
                    onClick={() => autocompletarCuenta(cuenta)}
                  >
                    Usar
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
