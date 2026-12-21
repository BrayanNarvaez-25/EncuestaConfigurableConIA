import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type TipoAviso = 'exito' | 'error' | 'info';

interface AvisoProps {
  tipo: TipoAviso;
  mensaje: string;
  onCerrar?: () => void;
}

/**
 * Mensaje de retroalimentación accesible para confirmaciones, alertas y errores.
 */
export function Aviso({ tipo, mensaje, onCerrar }: AvisoProps) {
  const icono =
    tipo === 'exito' ? (
      <CheckCircle2 size={18} aria-hidden="true" />
    ) : tipo === 'error' ? (
      <AlertCircle size={18} aria-hidden="true" />
    ) : (
      <Info size={18} aria-hidden="true" />
    );

  return (
    <div
      className={`aviso-banner aviso-banner--${tipo}`}
      role={tipo === 'error' ? 'alert' : 'status'}
      aria-live={tipo === 'error' ? 'assertive' : 'polite'}
    >
      <div className="aviso-contenido">
        <span className="aviso-icono">{icono}</span>
        <span>{mensaje}</span>
      </div>
      {onCerrar ? (
        <button
          type="button"
          className="aviso-cerrar"
          onClick={onCerrar}
          aria-label="Cerrar aviso"
        >
          <X size={16} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
