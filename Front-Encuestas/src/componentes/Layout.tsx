import { useEffect, useState, type ReactNode } from 'react';
import { Menu } from 'lucide-react';
import { guardarSidebarFijado, obtenerSidebarFijado } from '../servicios/sesion';
import type { SesionUsuario } from '../tipos';
import { Sidebar } from './Sidebar';

interface LayoutProps {
  sesion: SesionUsuario;
  onCerrarSesion: () => void;
  children: ReactNode;
}

/**
 * Contenedor general para vistas autenticadas con barra superior móvil y sidebar terracota.
 */
export function Layout({ sesion, onCerrarSesion, children }: LayoutProps) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [sidebarFijado, setSidebarFijado] = useState(false);

  useEffect(() => {
    let activo = true;
    const cargarPreferencia = async () => {
      const fijadoGuardado = await obtenerSidebarFijado();
      if (activo) {
        setSidebarFijado(fijadoGuardado);
      }
    };
    void cargarPreferencia();
    return () => {
      activo = false;
    };
  }, []);

  const alternarFijado = () => {
    setSidebarFijado((previo) => {
      const siguiente = !previo;
      void guardarSidebarFijado(siguiente);
      return siguiente;
    });
  };

  return (
    <div
      className={`app-contenedor${sidebarFijado ? ' app-contenedor--sidebar-fijado' : ''}`}
    >
      <header className="barra-movil">
        <div className="barra-movil-izq">
          <button
            type="button"
            className="boton-menu-movil"
            onClick={() => setMenuAbierto(true)}
            aria-label="Abrir menú de navegación"
            aria-expanded={menuAbierto}
          >
            <Menu size={22} aria-hidden="true" />
          </button>
          <span className="marca-texto">Guía de Negocio</span>
        </div>
      </header>

      <Sidebar
        abiertoMovil={menuAbierto}
        onCerrarMovil={() => setMenuAbierto(false)}
        fijado={sidebarFijado}
        onAlternarFijado={alternarFijado}
        sesion={sesion}
        onCerrarSesion={onCerrarSesion}
      />

      <main className="app-contenido">{children}</main>
    </div>
  );
}
