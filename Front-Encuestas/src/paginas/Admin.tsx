import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ClipboardList, Pencil, Plus, Trash2 } from 'lucide-react';
import { Aviso, type TipoAviso } from '../componentes/Aviso';
import { Modal } from '../componentes/Modal';
import { listarEnvios } from '../servicios/envios';
import {
  actualizarPregunta,
  cambiarEstadoPregunta,
  cambiarObligatoriedadPregunta,
  crearPregunta,
  listarPreguntas,
} from '../servicios/preguntas';
import type { DatosPreguntaEntrada, Envio, Pregunta, ResumenAdmin } from '../tipos';

type PestanaAdmin = 'todas' | 'activas' | 'inactivas' | 'historial';

interface OpcionFormulario {
  claveLocal: string;
  id?: string;
  texto: string;
  sugerencia: string;
}

interface EstadoAviso {
  tipo: TipoAviso;
  mensaje: string;
}

let contadorClaveOpcion = 1;

function crearOpcionVacia(): OpcionFormulario {
  const clave = `temp-${contadorClaveOpcion}`;
  contadorClaveOpcion += 1;
  return {
    claveLocal: clave,
    texto: '',
    sugerencia: '',
  };
}

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

/**
 * Panel de administración para configurar las preguntas de la encuesta
 * y revisar el historial de envíos recibidos.
 */
export function Admin() {
  const [parametros, setParametros] = useSearchParams();
  const vistaUrl = parametros.get('vista');
  const [preguntas, setPreguntas] = useState<Pregunta[]>([]);
  const [envios, setEnvios] = useState<Envio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [pestana, setPestana] = useState<PestanaAdmin>(
    vistaUrl === 'historial' ? 'historial' : 'todas',
  );
  const [aviso, setAviso] = useState<EstadoAviso | null>(null);

  useEffect(() => {
    if (vistaUrl === 'historial') {
      setPestana('historial');
    } else {
      setPestana((previa) => (previa === 'historial' ? 'todas' : previa));
    }
  }, [vistaUrl]);

  const cambiarPestana = (siguiente: PestanaAdmin) => {
    setPestana(siguiente);
    if (siguiente === 'historial') {
      setParametros({ vista: 'historial' }, { replace: true });
    } else if (vistaUrl === 'historial') {
      setParametros({}, { replace: true });
    }
  };

  // Estado del modal de creación / edición
  const [modalAbierto, setModalAbierto] = useState(false);
  const [preguntaEditandoId, setPreguntaEditandoId] = useState<string | null>(null);
  const [textoPregunta, setTextoPregunta] = useState('');
  const [activaPregunta, setActivaPregunta] = useState(true);
  const [obligatoriaPregunta, setObligatoriaPregunta] = useState(false);
  const [opcionesForm, setOpcionesForm] = useState<OpcionFormulario[]>([
    crearOpcionVacia(),
    crearOpcionVacia(),
  ]);
  const [errorModal, setErrorModal] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    try {
      const [listaPreguntas, listaEnvios] = await Promise.all([
        listarPreguntas(),
        listarEnvios(),
      ]);
      setPreguntas(listaPreguntas);
      setEnvios(listaEnvios);
    } catch {
      setAviso({
        tipo: 'error',
        mensaje: 'No fue posible cargar la información de la encuesta.',
      });
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarDatos();
  }, [cargarDatos]);

  const resumen = useMemo<ResumenAdmin>(() => {
    const total = preguntas.length;
    const activas = preguntas.filter((p) => p.activa).length;
    const obligatorias = preguntas.filter((p) => p.obligatoria).length;
    return {
      total,
      activas,
      obligatorias,
      envios: envios.length,
    };
  }, [preguntas, envios]);

  const preguntasFiltradas = useMemo(() => {
    if (pestana === 'activas') {
      return preguntas.filter((p) => p.activa);
    }
    if (pestana === 'inactivas') {
      return preguntas.filter((p) => !p.activa);
    }
    return preguntas;
  }, [preguntas, pestana]);

  const abrirModalNueva = () => {
    setPreguntaEditandoId(null);
    setTextoPregunta('');
    setActivaPregunta(true);
    setObligatoriaPregunta(true);
    setOpcionesForm([crearOpcionVacia(), crearOpcionVacia()]);
    setErrorModal(null);
    setModalAbierto(true);
  };

  const abrirModalEdicion = (pregunta: Pregunta) => {
    setPreguntaEditandoId(pregunta.id);
    setTextoPregunta(pregunta.texto);
    setActivaPregunta(pregunta.activa);
    setObligatoriaPregunta(pregunta.obligatoria);
    setOpcionesForm(
      pregunta.opciones.map((opcion) => ({
        claveLocal: opcion.id,
        id: opcion.id,
        texto: opcion.texto,
        sugerencia: opcion.sugerencia,
      })),
    );
    setErrorModal(null);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    if (guardando) {
      return;
    }
    setModalAbierto(false);
    setErrorModal(null);
  };

  const agregarOpcion = () => {
    setOpcionesForm((previas) => [...previas, crearOpcionVacia()]);
  };

  const quitarOpcion = (claveLocal: string) => {
    setOpcionesForm((previas) => {
      if (previas.length <= 2) {
        return previas;
      }
      return previas.filter((item) => item.claveLocal !== claveLocal);
    });
  };

  const actualizarCampoOpcion = (
    claveLocal: string,
    campo: 'texto' | 'sugerencia',
    valor: string,
  ) => {
    setOpcionesForm((previas) =>
      previas.map((item) =>
        item.claveLocal === claveLocal ? { ...item, [campo]: valor } : item,
      ),
    );
  };

  const validarFormulario = (): string | null => {
    if (textoPregunta.trim().length === 0) {
      return 'Escribe el enunciado de la pregunta antes de guardar.';
    }
    if (opcionesForm.length < 2) {
      return 'Cada pregunta debe tener al menos 2 opciones de respuesta.';
    }
    for (let i = 0; i < opcionesForm.length; i += 1) {
      const opcion = opcionesForm[i];
      if (opcion.texto.trim().length === 0) {
        return `Completa el texto de la opción ${i + 1}.`;
      }
      if (opcion.sugerencia.trim().length === 0) {
        return `Completa la sugerencia de la opción ${i + 1}.`;
      }
    }
    return null;
  };

  const guardarPregunta = async () => {
    const mensajeValidacion = validarFormulario();
    if (mensajeValidacion) {
      setErrorModal(mensajeValidacion);
      return;
    }

    const entrada: DatosPreguntaEntrada = {
      texto: textoPregunta.trim(),
      activa: activaPregunta,
      obligatoria: obligatoriaPregunta,
      opciones: opcionesForm.map((opcion) => ({
        id: opcion.id,
        texto: opcion.texto.trim(),
        sugerencia: opcion.sugerencia.trim(),
      })),
    };

    setGuardando(true);
    setErrorModal(null);

    try {
      if (preguntaEditandoId) {
        const actualizada = await actualizarPregunta(preguntaEditandoId, entrada);
        setPreguntas((previas) =>
          previas.map((item) => (item.id === actualizada.id ? actualizada : item)),
        );
        setAviso({
          tipo: 'exito',
          mensaje: 'La pregunta se actualizó correctamente.',
        });
      } else {
        const creada = await crearPregunta(entrada);
        setPreguntas((previas) => [...previas, creada]);
        setAviso({
          tipo: 'exito',
          mensaje: creada.activa
            ? 'Pregunta creada y publicada en la encuesta.'
            : 'Pregunta creada como inactiva.',
        });
      }
      setModalAbierto(false);
    } catch (errorCapturado) {
      setErrorModal(
        errorCapturado instanceof Error
          ? errorCapturado.message
          : 'No se pudo guardar la pregunta.',
      );
    } finally {
      setGuardando(false);
    }
  };

  const alternarActiva = async (pregunta: Pregunta) => {
    try {
      const actualizada = await cambiarEstadoPregunta(pregunta.id, !pregunta.activa);
      setPreguntas((previas) =>
        previas.map((item) => (item.id === actualizada.id ? actualizada : item)),
      );
      setAviso({
        tipo: 'info',
        mensaje: actualizada.activa
          ? 'La pregunta volvió a estar activa en la encuesta.'
          : 'Pregunta desactivada. Dejó de mostrarse en la encuesta sin borrar el historial.',
      });
    } catch (errorCapturado) {
      setAviso({
        tipo: 'error',
        mensaje:
          errorCapturado instanceof Error
            ? errorCapturado.message
            : 'No se pudo actualizar el estado de la pregunta.',
      });
    }
  };

  const alternarObligatoria = async (pregunta: Pregunta) => {
    try {
      const actualizada = await cambiarObligatoriedadPregunta(
        pregunta.id,
        !pregunta.obligatoria,
      );
      setPreguntas((previas) =>
        previas.map((item) => (item.id === actualizada.id ? actualizada : item)),
      );
      setAviso({
        tipo: 'info',
        mensaje: actualizada.obligatoria
          ? 'La pregunta ahora es obligatoria.'
          : 'La pregunta ahora es opcional.',
      });
    } catch (errorCapturado) {
      setAviso({
        tipo: 'error',
        mensaje:
          errorCapturado instanceof Error
            ? errorCapturado.message
            : 'No se pudo actualizar la obligatoriedad.',
      });
    }
  };

  const inactivasCount = resumen.total - resumen.activas;

  return (
    <section className="pagina" aria-labelledby="titulo-admin">
      <header className="pagina-encabezado">
        <div className="pagina-titular">
          <div className="pagina-linea-acento" aria-hidden="true" />
          <h1 id="titulo-admin" className="pagina-titulo">
            Administración de la encuesta
          </h1>
          <p className="pagina-subtitulo">
            Configura las preguntas y sus sugerencias. Las preguntas no se eliminan: solo se
            desactivan para conservar intacto el historial de respuestas.
          </p>
        </div>

        <div className="pagina-acciones">
          <Link to="/encuesta" className="boton boton-secundario">
            <ClipboardList size={18} aria-hidden="true" />
            <span>Ver encuesta</span>
          </Link>
          <button type="button" className="boton boton-primario" onClick={abrirModalNueva}>
            <Plus size={18} aria-hidden="true" />
            <span>Nueva pregunta</span>
          </button>
        </div>
      </header>

      {aviso ? (
        <Aviso tipo={aviso.tipo} mensaje={aviso.mensaje} onCerrar={() => setAviso(null)} />
      ) : null}

      {/* Tarjetas de resumen */}
      <div className="resumen-rejilla" aria-label="Resumen de la encuesta">
        <article className="resumen-tarjeta">
          <span className="resumen-etiqueta">Total de preguntas</span>
          <strong className="resumen-valor cifras">{resumen.total}</strong>
          <span className="resumen-nota">Incluye activas e inactivas</span>
        </article>
        <article className="resumen-tarjeta">
          <span className="resumen-etiqueta">Activas</span>
          <strong className="resumen-valor cifras">{resumen.activas}</strong>
          <span className="resumen-nota">Visibles para el participante</span>
        </article>
        <article className="resumen-tarjeta">
          <span className="resumen-etiqueta">Obligatorias</span>
          <strong className="resumen-valor cifras">{resumen.obligatorias}</strong>
          <span className="resumen-nota">Requeridas antes de enviar</span>
        </article>
        <article className="resumen-tarjeta">
          <span className="resumen-etiqueta">Envíos recibidos</span>
          <strong className="resumen-valor cifras">{resumen.envios}</strong>
          <span className="resumen-nota">Respuestas guardadas en historial</span>
        </article>
      </div>

      {/* Filtros y cambio a historial */}
      <div className="barra-filtros">
        <div className="pestanas" role="tablist" aria-label="Filtrar contenido de administración">
          <button
            type="button"
            role="tab"
            aria-selected={pestana === 'todas'}
            className={`pestana cifras${pestana === 'todas' ? ' pestana--activa' : ''}`}
            onClick={() => cambiarPestana('todas')}
          >
            Todas ({resumen.total})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pestana === 'activas'}
            className={`pestana cifras${pestana === 'activas' ? ' pestana--activa' : ''}`}
            onClick={() => cambiarPestana('activas')}
          >
            Activas ({resumen.activas})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pestana === 'inactivas'}
            className={`pestana cifras${pestana === 'inactivas' ? ' pestana--activa' : ''}`}
            onClick={() => cambiarPestana('inactivas')}
          >
            Inactivas ({inactivasCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pestana === 'historial'}
            className={`pestana cifras${pestana === 'historial' ? ' pestana--activa' : ''}`}
            onClick={() => cambiarPestana('historial')}
          >
            Historial ({resumen.envios})
          </button>
        </div>
      </div>

      {cargando ? (
        <div className="estado-carga" role="status">
          Cargando preguntas e historial...
        </div>
      ) : pestana === 'historial' ? (
        envios.length === 0 ? (
          <div className="estado-vacio">
            <h2 className="estado-vacio-titulo">Aún no hay envíos registrados</h2>
            <p className="estado-vacio-texto">
              Cuando un emprendedor complete y envíe la encuesta, sus respuestas aparecerán aquí
              con el texto exacto que tenía cada pregunta en ese momento.
            </p>
            <Link to="/encuesta" className="boton boton-primario">
              <span>Responder la encuesta</span>
            </Link>
          </div>
        ) : (
          <div className="historial-lista">
            {envios.map((envio, indice) => (
              <article key={envio.id} className="envio-tarjeta">
                <div className="envio-cabeza">
                  <h2 className="admin-tarjeta-titulo">
                    Envío #{envios.length - indice}
                  </h2>
                  <span className="meta-linea cifras">
                    {formatearFecha(envio.fechaEnvio)}
                  </span>
                </div>
                <ul className="envio-respuestas">
                  {envio.respuestas.map((respuesta) => (
                    <li
                      key={`${envio.id}-${respuesta.preguntaId}`}
                      className="envio-respuesta-item"
                    >
                      <span className="envio-pregunta">{respuesta.textoPregunta}</span>
                      <span className="envio-valor">{respuesta.valor}</span>
                      {respuesta.comentario ? (
                        <span className="envio-comentario">
                          Comentario: “{respuesta.comentario}”
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )
      ) : preguntasFiltradas.length === 0 ? (
        <div className="estado-vacio">
          <h2 className="estado-vacio-titulo">
            {pestana === 'inactivas'
              ? 'No hay preguntas inactivas'
              : pestana === 'activas'
                ? 'No hay preguntas activas'
                : 'Aún no has creado preguntas'}
          </h2>
          <p className="estado-vacio-texto">
            {pestana === 'inactivas'
              ? 'Todas tus preguntas están visibles actualmente en la encuesta.'
              : 'Agrega una nueva pregunta con al menos dos opciones y una sugerencia concreta para cada una.'}
          </p>
          {pestana !== 'inactivas' ? (
            <button type="button" className="boton boton-primario" onClick={abrirModalNueva}>
              <Plus size={18} aria-hidden="true" />
              <span>Crear pregunta</span>
            </button>
          ) : null}
        </div>
      ) : (
        <div className="preguntas-rejilla">
          {preguntasFiltradas.map((pregunta) => {
            const indiceGlobal = preguntas.findIndex((item) => item.id === pregunta.id) + 1;
            return (
              <article
                key={pregunta.id}
                className={`admin-tarjeta${!pregunta.activa ? ' admin-tarjeta--inactiva' : ''}`}
              >
                <div className="admin-tarjeta-cabeza">
                  <div className="meta-linea">
                    <span className="cifras">Pregunta {indiceGlobal}</span>
                    <span className="meta-separador" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className={
                        pregunta.activa ? 'meta-destacado-secundario' : 'meta-inactiva'
                      }
                    >
                      {pregunta.activa ? 'Activa' : 'Inactiva'}
                    </span>
                    <span className="meta-separador" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className={
                        pregunta.obligatoria ? 'meta-destacado-primario' : undefined
                      }
                    >
                      {pregunta.obligatoria ? 'Obligatoria' : 'Opcional'}
                    </span>
                  </div>
                  <h2 className="admin-tarjeta-titulo">{pregunta.texto}</h2>
                </div>

                <ul className="admin-opciones-lista" aria-label="Opciones y sugerencias">
                  {pregunta.opciones.map((opcion) => (
                    <li key={opcion.id} className="admin-opcion-item">
                      <span className="admin-opcion-texto">{opcion.texto}</span>
                      <span className="admin-opcion-sugerencia">{opcion.sugerencia}</span>
                    </li>
                  ))}
                </ul>

                <div className="admin-tarjeta-pie">
                  <div className="admin-controles-estado">
                    <label className="interruptor">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={pregunta.activa}
                        aria-label={`${pregunta.activa ? 'Desactivar' : 'Activar'} pregunta: ${pregunta.texto}`}
                        className={`interruptor-pista${
                          pregunta.activa ? ' interruptor-pista--activo' : ''
                        }`}
                        onClick={() => void alternarActiva(pregunta)}
                      >
                        <span className="interruptor-perilla" aria-hidden="true" />
                      </button>
                      <span>{pregunta.activa ? 'Activa' : 'Inactiva'}</span>
                    </label>

                    <label className="interruptor">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={pregunta.obligatoria}
                        aria-label={`Marcar como ${pregunta.obligatoria ? 'opcional' : 'obligatoria'}: ${pregunta.texto}`}
                        className={`interruptor-pista${
                          pregunta.obligatoria ? ' interruptor-pista--primario' : ''
                        }`}
                        onClick={() => void alternarObligatoria(pregunta)}
                      >
                        <span className="interruptor-perilla" aria-hidden="true" />
                      </button>
                      <span>{pregunta.obligatoria ? 'Obligatoria' : 'Opcional'}</span>
                    </label>
                  </div>

                  <button
                    type="button"
                    className="boton boton-secundario boton-compacto"
                    onClick={() => abrirModalEdicion(pregunta)}
                  >
                    <Pencil size={15} aria-hidden="true" />
                    <span>Editar</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal para crear o editar pregunta */}
      <Modal
        abierto={modalAbierto}
        titulo={preguntaEditandoId ? 'Editar pregunta' : 'Nueva pregunta'}
        onCerrar={cerrarModal}
        pie={
          <>
            <button
              type="button"
              className="boton boton-secundario"
              onClick={cerrarModal}
              disabled={guardando}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="boton boton-primario"
              onClick={() => void guardarPregunta()}
              disabled={guardando}
            >
              {guardando
                ? 'Guardando...'
                : preguntaEditandoId
                  ? 'Guardar cambios'
                  : 'Crear pregunta'}
            </button>
          </>
        }
      >
        {errorModal ? (
          <Aviso tipo="error" mensaje={errorModal} onCerrar={() => setErrorModal(null)} />
        ) : null}

        <div className="campo">
          <label htmlFor="campo-texto-pregunta" className="campo-etiqueta">
            Enunciado de la pregunta
          </label>
          <textarea
            id="campo-texto-pregunta"
            className="campo-area"
            rows={2}
            placeholder="Ejemplo: ¿Tienes definidos los permisos necesarios para operar?"
            value={textoPregunta}
            onChange={(evento) => setTextoPregunta(evento.target.value)}
          />
        </div>

        <div className="editor-interruptores">
          <label className="interruptor">
            <button
              type="button"
              role="switch"
              aria-checked={activaPregunta}
              className={`interruptor-pista${
                activaPregunta ? ' interruptor-pista--activo' : ''
              }`}
              onClick={() => setActivaPregunta((valor) => !valor)}
            >
              <span className="interruptor-perilla" aria-hidden="true" />
            </button>
            <span>Activa en la encuesta</span>
          </label>

          <label className="interruptor">
            <button
              type="button"
              role="switch"
              aria-checked={obligatoriaPregunta}
              className={`interruptor-pista${
                obligatoriaPregunta ? ' interruptor-pista--primario' : ''
              }`}
              onClick={() => setObligatoriaPregunta((valor) => !valor)}
            >
              <span className="interruptor-perilla" aria-hidden="true" />
            </button>
            <span>Respuesta obligatoria</span>
          </label>
        </div>

        <div className="campo">
          <div className="editor-opcion-cabeza">
            <span className="campo-etiqueta">Opciones y sugerencias (mínimo 2)</span>
            <button
              type="button"
              className="boton boton-secundario boton-compacto"
              onClick={agregarOpcion}
            >
              <Plus size={15} aria-hidden="true" />
              <span>Agregar opción</span>
            </button>
          </div>

          <div className="editor-opciones-lista">
            {opcionesForm.map((opcion, indice) => {
              const idTexto = `opcion-texto-${opcion.claveLocal}`;
              const idSugerencia = `opcion-sugerencia-${opcion.claveLocal}`;
              return (
                <div key={opcion.claveLocal} className="editor-opcion-bloque">
                  <div className="editor-opcion-cabeza">
                    <span className="editor-opcion-numero cifras">Opción {indice + 1}</span>
                    {opcionesForm.length > 2 ? (
                      <button
                        type="button"
                        className="boton boton-sutil boton-compacto"
                        onClick={() => quitarOpcion(opcion.claveLocal)}
                        aria-label={`Quitar opción ${indice + 1}`}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        <span>Quitar</span>
                      </button>
                    ) : null}
                  </div>

                  <div className="campo">
                    <label htmlFor={idTexto} className="campo-etiqueta">
                      Texto de la respuesta
                    </label>
                    <input
                      id={idTexto}
                      type="text"
                      className="campo-entrada"
                      placeholder="Describe esta alternativa"
                      value={opcion.texto}
                      onChange={(evento) =>
                        actualizarCampoOpcion(opcion.claveLocal, 'texto', evento.target.value)
                      }
                    />
                  </div>

                  <div className="campo">
                    <label htmlFor={idSugerencia} className="campo-etiqueta">
                      Sugerencia para el emprendedor
                    </label>
                    <textarea
                      id={idSugerencia}
                      className="campo-area"
                      rows={2}
                      placeholder="Recomendación práctica que verá al elegir esta opción"
                      value={opcion.sugerencia}
                      onChange={(evento) =>
                        actualizarCampoOpcion(
                          opcion.claveLocal,
                          'sugerencia',
                          evento.target.value,
                        )
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>
    </section>
  );
}
