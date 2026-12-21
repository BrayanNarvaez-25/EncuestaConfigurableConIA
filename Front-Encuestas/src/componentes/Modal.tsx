import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  abierto: boolean;
  titulo: string;
  onCerrar: () => void;
  children: ReactNode;
  pie?: ReactNode;
}

/**
 * Diálogo modal accesible que cierra con la tecla Escape o al hacer clic en el fondo.
 */
export function Modal({ abierto, titulo, onCerrar, children, pie }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) {
      return;
    }

    const manejarTecla = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') {
        onCerrar();
      }
    };

    const desbordamientoAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', manejarTecla);

    const temporizador = window.setTimeout(() => {
      const primerControl = panelRef.current?.querySelector<HTMLElement>(
        'input, textarea, select, button',
      );
      primerControl?.focus();
    }, 20);

    return () => {
      window.clearTimeout(temporizador);
      document.body.style.overflow = desbordamientoAnterior;
      document.removeEventListener('keydown', manejarTecla);
    };
  }, [abierto, onCerrar]);

  if (!abierto) {
    return null;
  }

  const tituloId = 'modal-titulo-activo';

  return (
    <div
      className="modal-fondo"
      role="presentation"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) {
          onCerrar();
        }
      }}
    >
      <div
        ref={panelRef}
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
      >
        <div className="modal-encabezado">
          <h2 id={tituloId} className="modal-titulo">
            {titulo}
          </h2>
          <button
            type="button"
            className="modal-cerrar"
            onClick={onCerrar}
            aria-label="Cerrar ventana"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="modal-cuerpo">{children}</div>
        {pie ? <div className="modal-pie">{pie}</div> : null}
      </div>
    </div>
  );
}
