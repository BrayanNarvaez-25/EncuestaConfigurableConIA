import { useCallback, useEffect, useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './componentes/Layout';
import { Acceso } from './paginas/Acceso';
import { Admin } from './paginas/Admin';
import { Encuesta } from './paginas/Encuesta';
import { cerrarSesion, iniciarSesion, obtenerSesion } from './servicios/sesion';
import type { SesionUsuario } from './tipos';

/**
 * Aplicación principal con enrutamiento por hash (HashRouter).
 * Gestiona acceso y permisos para los perfiles de administrador y participante.
 */
export default function App() {
  const [sesion, setSesion] = useState<SesionUsuario | null>(null);
  const [sesionVerificada, setSesionVerificada] = useState(false);

  useEffect(() => {
    let activo = true;
    const verificar = async () => {
      try {
        const sesionActual = await obtenerSesion();
        if (activo) {
          setSesion(sesionActual);
        }
      } finally {
        if (activo) {
          setSesionVerificada(true);
        }
      }
    };
    void verificar();
    return () => {
      activo = false;
    };
  }, []);

  const manejarInicioSesion = useCallback(async (correo: string, contrasena: string) => {
    const nuevaSesion = await iniciarSesion(correo, contrasena);
    setSesion(nuevaSesion);
    return nuevaSesion;
  }, []);

  const manejarCierreSesion = useCallback(async () => {
    await cerrarSesion();
    setSesion(null);
  }, []);

  if (!sesionVerificada) {
    return (
      <div className="estado-carga" role="status">
        Iniciando aplicación...
      </div>
    );
  }

  const rutaInicio = sesion
    ? sesion.rol === 'administrador'
      ? '/admin'
      : '/encuesta'
    : '/acceso';

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Navigate to={rutaInicio} replace />} />
        <Route
          path="/acceso"
          element={<Acceso sesion={sesion} onIniciarSesion={manejarInicioSesion} />}
        />
        <Route
          path="/encuesta"
          element={
            sesion ? (
              <Layout sesion={sesion} onCerrarSesion={() => void manejarCierreSesion()}>
                <Encuesta esAdmin={sesion.rol === 'administrador'} />
              </Layout>
            ) : (
              <Navigate to="/acceso" replace />
            )
          }
        />
        <Route
          path="/admin"
          element={
            !sesion ? (
              <Navigate to="/acceso" replace />
            ) : sesion.rol === 'administrador' ? (
              <Layout sesion={sesion} onCerrarSesion={() => void manejarCierreSesion()}>
                <Admin />
              </Layout>
            ) : (
              <Navigate to="/encuesta" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to={rutaInicio} replace />} />
      </Routes>
    </HashRouter>
  );
}
