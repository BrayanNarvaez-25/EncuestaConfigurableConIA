import { AlertCircle } from 'lucide-react';
import type { Opcion, Pregunta } from '../tipos';

export const MAX_CARACTERES_COMENTARIO = 500;

interface TarjetaPreguntaProps {
  pregunta: Pregunta;
  numero: number;
  opcionSeleccionadaId: string;
  comentario: string;
  mensajeError?: string;
  onSeleccionarOpcion: (preguntaId: string, opcion: Opcion) => void;
  onCambiarComentario: (preguntaId: string, texto: string) => void;
  asignarRefTarjeta?: (nodo: HTMLElement | null) => void;
  asignarRefPrimerRadio?: (nodo: HTMLInputElement | null) => void;
}

/**
 * Tarjeta interactiva de pregunta para la encuesta del emprendedor.
 * Muestra sugerencia inmediata al elegir opción y admite comentario de hasta 500 caracteres.
 */
export function TarjetaPregunta({
  pregunta,
  numero,
  opcionSeleccionadaId,
  comentario,
  mensajeError,
  onSeleccionarOpcion,
  onCambiarComentario,
  asignarRefTarjeta,
  asignarRefPrimerRadio,
}: TarjetaPreguntaProps) {
  const opcionElegida = pregunta.opciones.find((opcion) => opcion.id === opcionSeleccionadaId);
  const idTitulo = `pregunta-titulo-${pregunta.id}`;
  const idComentario = `comentario-${pregunta.id}`;
  const idError = `error-${pregunta.id}`;

  return (
    <article
      ref={asignarRefTarjeta}
      className={`pregunta-tarjeta${mensajeError ? ' pregunta-tarjeta--error' : ''}`}
      aria-labelledby={idTitulo}
      aria-invalid={mensajeError ? 'true' : undefined}
    >
      <div className="pregunta-encabezado">
        <div className="meta-linea">
          <span className="cifras">Pregunta {numero}</span>
          <span className="meta-separador" aria-hidden="true">
            ·
          </span>
          <span
            className={pregunta.obligatoria ? 'meta-destacado-primario' : undefined}
          >
            {pregunta.obligatoria ? 'Obligatoria' : 'Opcional'}
          </span>
        </div>
        <h2 id={idTitulo} className="pregunta-titulo">
          {pregunta.texto}
        </h2>
      </div>

      <fieldset
        className="pregunta-fieldset"
        aria-describedby={mensajeError ? idError : undefined}
      >
        <legend className="solo-lectores">
          Opciones para: {pregunta.texto}
        </legend>
        {pregunta.opciones.map((opcion, indice) => {
          const seleccionada = opcion.id === opcionSeleccionadaId;
          const idRadio = `radio-${pregunta.id}-${opcion.id}`;
          return (
            <label
              key={opcion.id}
              htmlFor={idRadio}
              className={`opcion-etiqueta${seleccionada ? ' opcion-etiqueta--seleccionada' : ''}`}
            >
              <input
                ref={indice === 0 ? asignarRefPrimerRadio : undefined}
                id={idRadio}
                className="opcion-radio"
                type="radio"
                name={`pregunta-${pregunta.id}`}
                value={opcion.id}
                checked={seleccionada}
                onChange={() => onSeleccionarOpcion(pregunta.id, opcion)}
              />
              <span className="opcion-texto">{opcion.texto}</span>
            </label>
          );
        })}
      </fieldset>

      {mensajeError ? (
        <p id={idError} className="pregunta-error-alerta" role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{mensajeError}</span>
        </p>
      ) : null}

      {opcionElegida ? (
        <div className="sugerencia-caja" aria-live="polite">
          <p className="sugerencia-titulo">Sugerencia para tu respuesta</p>
          <p className="sugerencia-texto">{opcionElegida.sugerencia}</p>
        </div>
      ) : null}

      <div className="campo">
        <label htmlFor={idComentario} className="campo-etiqueta">
          Comentario adicional (opcional)
        </label>
        <textarea
          id={idComentario}
          className="campo-area"
          rows={2}
          maxLength={MAX_CARACTERES_COMENTARIO}
          placeholder="Agrega contexto sobre tu negocio si deseas profundizar en esta respuesta."
          value={comentario}
          onChange={(evento) => onCambiarComentario(pregunta.id, evento.target.value)}
        />
        <div className="campo-pie">
          <span>Máximo {MAX_CARACTERES_COMENTARIO} caracteres</span>
          <span className="cifras">
            {comentario.length} / {MAX_CARACTERES_COMENTARIO}
          </span>
        </div>
      </div>
    </article>
  );
}
