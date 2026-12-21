import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, RotateCcw, Send, SlidersHorizontal } from 'lucide-react';
import { Aviso } from '../componentes/Aviso';
import { TarjetaPregunta } from '../componentes/TarjetaPregunta';
import { registrarEnvio } from '../servicios/envios';
import { listarPreguntasActivas } from '../servicios/preguntas';
import type { Envio, Opcion, Pregunta, Respuesta } from '../tipos';

interface ResumenConfirmacion {
  envio: Envio;
  sugerencias: Array<{
    preguntaId: string;
    textoPregunta: string;
    valor: string;
    sugerencia: string;
    comentario?: string;
  }>;
}

interface EncuestaProps {
  esAdmin: boolean;
}

/**
 * Vista de la encuesta para personas que desean abrir un negocio.
 * Muestra únicamente preguntas activas, genera sugerencias inmediatas y valida obligatorias.
 */
export function Encuesta({ esAdmin }: EncuestaProps) {
  const [preguntas, setPreguntas] = useState<Pregunta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const [selecciones, setSelecciones] = useState<Record<string, string>>({});
  const [comentarios, setComentarios] = useState<Record<string, string>>({});
  const [erroresPregunta, setErroresPregunta] = useState<Record<string, string>>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [confirmacion, setConfirmacion] = useState<ResumenConfirmacion | null>(null);

  const refsTarjeta = useRef<Record<string, HTMLElement | null>>({});
  const refsPrimerRadio = useRef<Record<string, HTMLInputElement | null>>({});

  const cargarPreguntas = useCallback(async () => {
    setCargando(true);
    setErrorCarga(null);
    try {
      const activas = await listarPreguntasActivas();
      setPreguntas(activas);
    } catch {
      setErrorCarga('No se pudieron cargar las preguntas de la encuesta.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarPreguntas();
  }, [cargarPreguntas]);

  const totalPreguntas = preguntas.length;

  const respondidas = useMemo(() => {
    return preguntas.filter((pregunta) => Boolean(selecciones[pregunta.id])).length;
  }, [preguntas, selecciones]);

  const obligatoriasTotales = useMemo(() => {
    return preguntas.filter((pregunta) => pregunta.obligatoria).length;
  }, [preguntas]);

  const obligatoriasPendientes = useMemo(() => {
    return preguntas.filter(
      (pregunta) => pregunta.obligatoria && !selecciones[pregunta.id],
    ).length;
  }, [preguntas, selecciones]);

  const porcentaje = totalPreguntas > 0 ? Math.round((respondidas / totalPreguntas) * 100) : 0;

  const sugerenciasActivas = useMemo(() => {
    return preguntas.flatMap((pregunta) => {
      const opcionId = selecciones[pregunta.id];
      if (!opcionId) {
        return [];
      }
      const opcion = pregunta.opciones.find((item) => item.id === opcionId);
      if (!opcion) {
        return [];
      }
      return [
        {
          preguntaId: pregunta.id,
          textoPregunta: pregunta.texto,
          valor: opcion.texto,
          sugerencia: opcion.sugerencia,
        },
      ];
    });
  }, [preguntas, selecciones]);

  const manejarSeleccionOpcion = (preguntaId: string, opcion: Opcion) => {
    setSelecciones((previas) => ({ ...previas, [preguntaId]: opcion.id }));
    setErroresPregunta((previos) => {
      if (!previos[preguntaId]) {
        return previos;
      }
      const siguientes = { ...previos };
      delete siguientes[preguntaId];
      return siguientes;
    });
    if (errorGeneral) {
      setErrorGeneral(null);
    }
  };

  const manejarCambioComentario = (preguntaId: string, texto: string) => {
    setComentarios((previos) => ({ ...previos, [preguntaId]: texto.slice(0, 500) }));
  };

  const manejarEnvio = async (evento: React.FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    setErrorGeneral(null);

    const nuevosErrores: Record<string, string> = {};
    let primeraFaltanteId: string | null = null;

    preguntas.forEach((pregunta) => {
      if (pregunta.obligatoria && !selecciones[pregunta.id]) {
        nuevosErrores[pregunta.id] =
          'Esta pregunta es obligatoria. Selecciona una opción para continuar.';
        if (!primeraFaltanteId) {
          primeraFaltanteId = pregunta.id;
        }
      }
    });

    if (primeraFaltanteId) {
      setErroresPregunta(nuevosErrores);
      const cantidadFaltantes = Object.keys(nuevosErrores).length;
      setErrorGeneral(
        cantidadFaltantes === 1
          ? 'Falta responder 1 pregunta obligatoria antes de enviar la encuesta.'
          : `Faltan responder ${cantidadFaltantes} preguntas obligatorias antes de enviar la encuesta.`,
      );

      const tarjeta = refsTarjeta.current[primeraFaltanteId];
      const radio = refsPrimerRadio.current[primeraFaltanteId];

      if (tarjeta) {
        tarjeta.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      window.setTimeout(() => {
        radio?.focus({ preventScroll: true });
      }, 120);
      return;
    }

    const respuestas: Respuesta[] = [];
    const detalleSugerencias: ResumenConfirmacion['sugerencias'] = [];

    preguntas.forEach((pregunta) => {
      const opcionId = selecciones[pregunta.id];
      if (!opcionId) {
        return;
      }
      const opcion = pregunta.opciones.find((item) => item.id === opcionId);
      if (!opcion) {
        return;
      }
      const comentarioLimpio = comentarios[pregunta.id]?.trim();
      const respuesta: Respuesta = {
        preguntaId: pregunta.id,
        opcionId: opcion.id,
        textoPregunta: pregunta.texto,
        valor: opcion.texto,
        ...(comentarioLimpio ? { comentario: comentarioLimpio } : {}),
      };
      respuestas.push(respuesta);
      detalleSugerencias.push({
        preguntaId: pregunta.id,
        textoPregunta: pregunta.texto,
        valor: opcion.texto,
        sugerencia: opcion.sugerencia,
        ...(comentarioLimpio ? { comentario: comentarioLimpio } : {}),
      });
    });

    if (respuestas.length === 0) {
      setErrorGeneral('Selecciona al menos una respuesta antes de enviar la encuesta.');
      return;
    }

    setEnviando(true);
    try {
      const envio = await registrarEnvio(respuestas);
      setConfirmacion({ envio, sugerencias: detalleSugerencias });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (errorCapturado) {
      setErrorGeneral(
        errorCapturado instanceof Error
          ? errorCapturado.message
          : 'No se pudo guardar tu envío. Intenta nuevamente.',
      );
    } finally {
      setEnviando(false);
    }
  };

  const reiniciarEncuesta = () => {
    setConfirmacion(null);
    setSelecciones({});
    setComentarios({});
    setErroresPregunta({});
    setErrorGeneral(null);
    void cargarPreguntas();
  };

  if (confirmacion) {
    const fechaFormateada = new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(confirmacion.envio.fechaEnvio));

    return (
      <section className="pagina" aria-labelledby="titulo-confirmacion">
        <div className="confirmacion-panel">
          <div className="confirmacion-cabeza">
            <span className="confirmacion-icono" aria-hidden="true">
              <CheckCircle2 size={24} />
            </span>
            <h1 id="titulo-confirmacion" className="pagina-titulo">
              Respuestas registradas
            </h1>
            <p className="pagina-subtitulo">
              Tu diagnóstico quedó guardado el{' '}
              <strong className="cifras">{fechaFormateada}</strong>. A continuación tienes el
              resumen de recomendaciones según lo que elegiste.
            </p>
          </div>

          <div className="confirmacion-lista">
            {confirmacion.sugerencias.map((item, indice) => (
              <article key={item.preguntaId} className="confirmacion-item">
                <div className="meta-linea">
                  <span className="cifras">Respuesta {indice + 1}</span>
                </div>
                <p className="envio-pregunta">{item.textoPregunta}</p>
                <p className="envio-valor">{item.valor}</p>
                {item.comentario ? (
                  <p className="envio-comentario">Comentario: “{item.comentario}”</p>
                ) : null}
                <div className="sugerencia-caja">
                  <p className="sugerencia-titulo">Sugerencia recomendada</p>
                  <p className="sugerencia-texto">{item.sugerencia}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="pagina-acciones">
            <button
              type="button"
              className="boton boton-primario"
              onClick={reiniciarEncuesta}
            >
              <RotateCcw size={18} aria-hidden="true" />
              <span>Responder nuevamente</span>
            </button>
            {esAdmin ? (
              <Link to="/admin" className="boton boton-secundario">
                <SlidersHorizontal size={18} aria-hidden="true" />
                <span>Ir a administración</span>
              </Link>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="pagina" aria-labelledby="titulo-encuesta">
      <header className="pagina-encabezado">
        <div className="pagina-titular">
          <div className="pagina-linea-acento" aria-hidden="true" />
          <h1 id="titulo-encuesta" className="pagina-titulo">
            Encuesta para emprendedores
          </h1>
          <p className="pagina-subtitulo">
            Responde según la situación actual de tu proyecto. Al elegir cada opción recibirás
            una recomendación inmediata para dar tu siguiente paso con mayor claridad.
          </p>
        </div>
      </header>

      {errorCarga ? (
        <Aviso tipo="error" mensaje={errorCarga} onCerrar={() => setErrorCarga(null)} />
      ) : null}

      {cargando ? (
        <div className="estado-carga" role="status">
          Cargando encuesta...
        </div>
      ) : preguntas.length === 0 ? (
        <div className="estado-vacio">
          <h2 className="estado-vacio-titulo">No hay preguntas activas en este momento</h2>
          <p className="estado-vacio-texto">
            {esAdmin
              ? 'La encuesta todavía no tiene preguntas publicadas. Ingresa al panel de administración para activar o crear preguntas.'
              : 'La encuesta todavía no tiene preguntas publicadas. Vuelve a intentarlo cuando el administrador active las preguntas.'}
          </p>
          {esAdmin ? (
            <Link to="/admin" className="boton boton-primario">
              <SlidersHorizontal size={18} aria-hidden="true" />
              <span>Abrir administración</span>
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="encuesta-rejilla">
          <form className="encuesta-lista" onSubmit={(evento) => void manejarEnvio(evento)} noValidate>
            {errorGeneral ? (
              <Aviso
                tipo="error"
                mensaje={errorGeneral}
                onCerrar={() => setErrorGeneral(null)}
              />
            ) : null}

            {preguntas.map((pregunta, indice) => (
              <TarjetaPregunta
                key={pregunta.id}
                pregunta={pregunta}
                numero={indice + 1}
                opcionSeleccionadaId={selecciones[pregunta.id] ?? ''}
                comentario={comentarios[pregunta.id] ?? ''}
                mensajeError={erroresPregunta[pregunta.id]}
                onSeleccionarOpcion={manejarSeleccionOpcion}
                onCambiarComentario={manejarCambioComentario}
                asignarRefTarjeta={(nodo) => {
                  refsTarjeta.current[pregunta.id] = nodo;
                }}
                asignarRefPrimerRadio={(nodo) => {
                  refsPrimerRadio.current[pregunta.id] = nodo;
                }}
              />
            ))}

            <div className="encuesta-envio-barra">
              <div className="meta-linea cifras">
                <span>
                  {respondidas} de {totalPreguntas} respondidas
                </span>
                {obligatoriasTotales > 0 ? (
                  <>
                    <span className="meta-separador" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className={
                        obligatoriasPendientes > 0
                          ? 'meta-destacado-primario'
                          : 'meta-destacado-secundario'
                      }
                    >
                      {obligatoriasPendientes > 0
                        ? `${obligatoriasPendientes} obligatoria${obligatoriasPendientes === 1 ? '' : 's'} pendiente${obligatoriasPendientes === 1 ? '' : 's'}`
                        : 'Obligatorias completas'}
                    </span>
                  </>
                ) : null}
              </div>

              <button
                type="submit"
                className="boton boton-primario"
                disabled={enviando}
              >
                <Send size={17} aria-hidden="true" />
                <span>{enviando ? 'Enviando...' : 'Enviar encuesta'}</span>
              </button>
            </div>
          </form>

          <aside className="panel-lateral" aria-label="Progreso y sugerencias">
            <div className="campo">
              <div className="progreso-encabezado">
                <span className="progreso-texto cifras">
                  {respondidas} de {totalPreguntas} respondidas
                </span>
                <span className="progreso-porcentaje cifras">{porcentaje}%</span>
              </div>
              <div
                className="progreso-pista"
                role="progressbar"
                aria-valuenow={respondidas}
                aria-valuemin={0}
                aria-valuemax={totalPreguntas}
                aria-label="Progreso de respuestas"
              >
                <div className="progreso-barra" style={{ width: `${porcentaje}%` }} />
              </div>
              {obligatoriasPendientes > 0 ? (
                <p className="campo-ayuda cifras">
                  Faltan {obligatoriasPendientes} pregunta
                  {obligatoriasPendientes === 1 ? '' : 's'} obligatoria
                  {obligatoriasPendientes === 1 ? '' : 's'}.
                </p>
              ) : (
                <p className="campo-ayuda">
                  Todas las preguntas obligatorias están respondidas.
                </p>
              )}
            </div>

            <div>
              <h2 className="admin-tarjeta-titulo">Sugerencias recopiladas</h2>
              <p className="campo-ayuda">
                Se actualizan automáticamente cada vez que eliges una opción.
              </p>
            </div>

            {sugerenciasActivas.length === 0 ? (
              <p className="campo-ayuda">
                Selecciona tu primera respuesta para ver aquí el resumen de recomendaciones.
              </p>
            ) : (
              <ul className="panel-sugerencias-lista">
                {sugerenciasActivas.map((item) => (
                  <li key={item.preguntaId} className="panel-sugerencia-item">
                    <span className="panel-sugerencia-pregunta">{item.textoPregunta}</span>
                    <span className="panel-sugerencia-detalle">{item.sugerencia}</span>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}
