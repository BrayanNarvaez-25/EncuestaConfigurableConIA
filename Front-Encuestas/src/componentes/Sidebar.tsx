import { useEffect, useState, type FocusEvent, type MouseEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  ClipboardList,
  History,
  LayoutGrid,
  ListChecks,
  LogOut,
  PanelLeft,
  PanelLeftClose,
  X,
} from 'lucide-react';
import type { SesionUsuario } from '../tipos';

interface SidebarProps {
  abiertoMovil: boolean;
  onCerrarMovil: () => void;
  fijado: boolean;
  onAlternarFijado: () => void;
  sesion: SesionUsuario;
  onCerrarSesion: () => void;
}

/**
 * Barra lateral en terracota guiada por el diseño de referencia.
 * - En escritorio inicia contraída (72px) y se expande por hover, navegación con teclado (:focus-visible)
 *   o al activar «Fijar navegación». Al hacer clic en un enlace, pierde el foco para no quedarse bloqueada abierta.
 * - En móvil opera como panel deslizable con fondo cerrable.
 */
export function Sidebar({
  abiertoMovil,
  onCerrarMovil,
  fijado,
  onAlternarFijado,
  sesion,
  onCerrarSesion,
}: SidebarProps) {
  const ubicacion = useLocation();
  const [hoverActivo, setHoverActivo] = useState(false);
  const [focoTeclado, setFocoTeclado] = useState(false);
  const [grupoGestionAbierto, setGrupoGestionAbierto] = useState(true);

  const parametros = new URLSearchParams(ubicacion.search);
  const enHistorial = ubicacion.pathname === '/admin' && parametros.get('vista') === 'historial';
  const enPreguntas = ubicacion.pathname === '/admin' && !enHistorial;
  const enEncuesta = ubicacion.pathname === '/encuesta';

  const expandido = fijado || hoverActivo || focoTeclado;
  const esAdmin = sesion.rol === 'administrador';

  useEffect(() => {
    if (!abiertoMovil) {
      return;
    }

    const manejarEscape = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') {
        onCerrarMovil();
      }
    };

    document.addEventListener('keydown', manejarEscape);
    return () => {
      document.removeEventListener('keydown', manejarEscape);
    };
  }, [abiertoMovil, onCerrarMovil]);

  const manejarFoco = (evento: FocusEvent<HTMLElement>) => {
    const objetivo = evento.target;
    if (objetivo instanceof HTMLElement && objetivo.matches(':focus-visible')) {
      setFocoTeclado(true);
    }
  };

  const manejarDesenfoque = (evento: FocusEvent<HTMLElement>) => {
    const siguiente = evento.relatedTarget;
    if (!(siguiente instanceof Node) || !evento.currentTarget.contains(siguiente)) {
      setFocoTeclado(false);
    }
  };

  const manejarClicEnlace = (evento: MouseEvent<HTMLElement>) => {
    onCerrarMovil();
    evento.currentTarget.blur();
    if (!fijado) {
      setHoverActivo(false);
      setFocoTeclado(false);
    }
  };

  const clasesSidebar = [
    'sidebar',
    abiertoMovil ? 'sidebar--abierto' : '',
    expandido ? 'sidebar--expandido' : '',
    fijado ? 'sidebar--fijado' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <div
        className={`sidebar-fondo${abiertoMovil ? ' sidebar-fondo--visible' : ''}`}
        aria-hidden="true"
        onClick={onCerrarMovil}
      />

      <aside
        className={clasesSidebar}
        aria-label="Navegación principal"
        onMouseEnter={() => setHoverActivo(true)}
        onMouseLeave={() => setHoverActivo(false)}
        onFocus={manejarFoco}
        onBlur={manejarDesenfoque}
      >
        <div className="sidebar-encabezado">
          <div className="sidebar-marca">
            <span className="sidebar-emblema" aria-hidden="true">
              G
            </span>
            <div className="sidebar-marca-info">
              <span className="sidebar-marca-nombre">GUÍA DE NEGOCIO</span>
              <span className="sidebar-marca-rol">Consultoría de inicio</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-cerrar-movil"
            onClick={onCerrarMovil}
            aria-label="Cerrar menú"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar-nav">
          {esAdmin ? (
            <>
              <div className="sidebar-grupo">
                <button
                  type="button"
                  className="sidebar-grupo-boton"
                  aria-expanded={grupoGestionAbierto}
                  onClick={(evento) => {
                    if (!expandido && !abiertoMovil) {
                      setHoverActivo(true);
                      setGrupoGestionAbierto(true);
                    } else {
                      setGrupoGestionAbierto((valor) => !valor);
                    }
                    evento.currentTarget.blur();
                  }}
                >
                  <span className="sidebar-grupo-izq">
                    <span className="sidebar-grupo-icono" aria-hidden="true">
                      <LayoutGrid size={16} />
                    </span>
                    <span className="sidebar-etiqueta">GESTIÓN DE ENCUESTA</span>
                  </span>
                  <span
                    className={`sidebar-grupo-flecha${
                      grupoGestionAbierto ? ' sidebar-grupo-flecha--abierta' : ''
                    }`}
                    aria-hidden="true"
                  >
                    <ChevronDown size={16} />
                  </span>
                </button>

                {grupoGestionAbierto ? (
                  <div className="sidebar-sublista">
                    <Link
                      to="/admin"
                      onClick={manejarClicEnlace}
                      className={`sidebar-enlace${enPreguntas ? ' sidebar-enlace--activo' : ''}`}
                      title="Preguntas"
                    >
                      <span className="sidebar-icono" aria-hidden="true">
                        <ListChecks size={19} />
                      </span>
                      <span className="sidebar-etiqueta">Preguntas</span>
                    </Link>

                    <Link
                      to="/admin?vista=historial"
                      onClick={manejarClicEnlace}
                      className={`sidebar-enlace${enHistorial ? ' sidebar-enlace--activo' : ''}`}
                      title="Historial de envíos"
                    >
                      <span className="sidebar-icono" aria-hidden="true">
                        <History size={19} />
                      </span>
                      <span className="sidebar-etiqueta">Historial de envíos</span>
                    </Link>
                  </div>
                ) : null}
              </div>

              <Link
                to="/encuesta"
                onClick={manejarClicEnlace}
                className={`sidebar-enlace${enEncuesta ? ' sidebar-enlace--activo' : ''}`}
                title="Vista Encuesta"
              >
                <span className="sidebar-icono" aria-hidden="true">
                  <ClipboardList size={20} />
                </span>
                <span className="sidebar-etiqueta">Encuesta</span>
              </Link>
            </>
          ) : (
            <Link
              to="/encuesta"
              onClick={manejarClicEnlace}
              className={`sidebar-enlace${enEncuesta ? ' sidebar-enlace--activo' : ''}`}
              title="Mi Encuesta"
            >
              <span className="sidebar-icono" aria-hidden="true">
                <ClipboardList size={20} />
              </span>
              <span className="sidebar-etiqueta">Mi Encuesta</span>
            </Link>
          )}
        </nav>

        <div className="sidebar-pie">
          <button
            type="button"
            className="sidebar-fijar"
            onClick={(evento) => {
              onAlternarFijado();
              evento.currentTarget.blur();
            }}
            aria-pressed={fijado}
            title={fijado ? 'Soltar navegación' : 'Fijar navegación'}
          >
            <span className="sidebar-fijar-izq">
              <span className="sidebar-icono" aria-hidden="true">
                {fijado ? <PanelLeftClose size={19} /> : <PanelLeft size={19} />}
              </span>
              <span className="sidebar-etiqueta">
                {fijado ? 'Soltar navegación' : 'Fijar navegación'}
              </span>
            </span>
            <span
              className={`sidebar-fijar-marca${fijado ? ' sidebar-fijar-marca--activa' : ''}`}
              aria-hidden="true"
            />
          </button>

          <div className="sidebar-perfil">
            <div className="sidebar-perfil-izq">
              <span className="sidebar-avatar" aria-hidden="true">
                {sesion.iniciales}
              </span>
              <div className="sidebar-perfil-info">
                <span className="sidebar-perfil-nombre">{sesion.nombre}</span>
                <span className="sidebar-perfil-rol">
                  {esAdmin ? 'Administrador' : 'Participante'}
                </span>
              </div>
            </div>
            <button
              type="button"
              className="sidebar-salir-btn"
              onClick={(evento) => {
                evento.currentTarget.blur();
                onCerrarMovil();
                onCerrarSesion();
              }}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <LogOut size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
