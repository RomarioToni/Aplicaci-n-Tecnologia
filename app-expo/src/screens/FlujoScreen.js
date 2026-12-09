// Decide qué pantalla toca según lo que ya hizo la persona:
// preguntas -> test físico -> días -> inicio (-> sesión -> resumen de sesión) y resumen semanal.
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Boton, Pantalla } from '../components/UI';
import { PREGUNTAS } from '../data/cuestionario';
import * as datos from '../lib/datos';
import { generarPlan, nivelDeTest, nivelFinal, parametrosDe } from '../lib/planes';
import { colores } from '../theme';
import DiasScreen from './DiasScreen';
import InicioScreen from './InicioScreen';
import PreguntasScreen from './PreguntasScreen';
import ResumenSesionScreen from './ResumenSesionScreen';
import SemanaScreen from './SemanaScreen';
import SesionScreen from './SesionScreen';
import TestFisicoScreen from './TestFisicoScreen';

export default function FlujoScreen({ usuarioId }) {
  const [estado, setEstado] = useState(null); // { perfil, catalogo, respuestas, camino, plan }
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [pantalla, setPantalla] = useState(null); // null = decidir; 'dias' | 'sesion' | 'resumenSesion' | 'semana'
  const [sesionActiva, setSesionActiva] = useState(null);

  const cargar = useCallback(async () => {
    try {
      setError(null);
      const [perfil, catalogo, respuestas, camino, plan] = await Promise.all([
        datos.cargarPerfil(usuarioId),
        datos.cargarCatalogo(),
        datos.cargarUltimasRespuestas(usuarioId, PREGUNTAS),
        datos.ultimoCamino(usuarioId),
        datos.cargarPlanActual(usuarioId),
      ]);
      setEstado({ perfil, catalogo, respuestas, camino, plan });
    } catch (e) {
      setError(e.message || 'No se han podido cargar tus datos.');
    }
  }, [usuarioId]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // Ejecuta una acción que escribe en la base de datos mostrando "guardando" y capturando errores.
  const guardar = async (accion) => {
    setGuardando(true);
    try {
      setError(null);
      await accion();
    } catch (e) {
      setError(e.message || 'No se ha podido guardar. Inténtalo de nuevo.');
    } finally {
      setGuardando(false);
    }
  };

  if (error && !estado) {
    return (
      <Pantalla>
        <Text style={{ color: colores.error, fontSize: 16, marginBottom: 16 }}>{error}</Text>
        <Boton titulo="Reintentar" onPress={cargar} />
      </Pantalla>
    );
  }
  if (!estado) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colores.fondo }}>
        <ActivityIndicator color={colores.acento} />
      </View>
    );
  }

  const { perfil, catalogo, respuestas, camino, plan } = estado;
  const banner = error ? (
    <Text style={{ color: colores.error, backgroundColor: colores.fondo, padding: 10, textAlign: 'center' }}>{error}</Text>
  ) : null;

  // Crea y guarda un plan nuevo con lo que sabemos de la persona.
  const crearPlan = async ({ dias, refuerzos = [], progresion = 0, caminoId = camino?.id, nivel }) => {
    const p = parametrosDe(respuestas || {});
    const plan_ = generarPlan({
      nivel: nivel ?? (parseInt(camino?.nivel, 10) || 1),
      molestias: p.molestias,
      minutos: p.minutos,
      objetivo: p.objetivo,
      dias,
      catalogo,
      refuerzos,
      progresion,
    });
    await datos.guardarPlan(usuarioId, caminoId, plan_, catalogo);
  };

  // ---- 1. Test de preguntas ----
  if (!respuestas) {
    return (
      <>
        {banner}
        <PreguntasScreen
          guardando={guardando}
          onTerminar={(lista) =>
            guardar(async () => {
              await datos.guardarTestPreguntas(usuarioId, lista);
              await cargar();
            })
          }
        />
      </>
    );
  }

  // ---- 2. Test de condición física ----
  if (!camino) {
    return (
      <>
        {banner}
        <TestFisicoScreen
          catalogo={catalogo}
          guardando={guardando}
          onTerminar={(resultados) =>
            guardar(async () => {
              const p = parametrosDe(respuestas);
              const nivel = nivelFinal(nivelDeTest(resultados.map((r) => r.puntos)), p.declarado);
              await datos.guardarTestFisico(usuarioId, resultados, nivel, p.objetivo);
              await cargar();
            })
          }
        />
      </>
    );
  }

  // ---- 3. Días de entreno y primer plan ----
  const sinDias = !(perfil?.dias_entreno || []).length;
  if (pantalla === 'dias' || sinDias || !plan) {
    return (
      <>
        {banner}
        <DiasScreen
          inicial={sinDias ? [0, 2, 4] : perfil.dias_entreno}
          guardando={guardando}
          onCancelar={!sinDias && plan ? () => setPantalla(null) : undefined}
          onTerminar={(dias) =>
            guardar(async () => {
              await datos.guardarDias(usuarioId, dias);
              await crearPlan({ dias });
              setPantalla(null);
              await cargar();
            })
          }
        />
      </>
    );
  }

  // ---- Sesión en curso ----
  if (pantalla === 'sesion' && sesionActiva) {
    return (
      <SesionScreen
        key={sesionActiva.id}
        sesion={sesionActiva}
        onTerminar={() => setPantalla('resumenSesion')}
        onSalir={() => setPantalla(null)}
      />
    );
  }
  if (pantalla === 'resumenSesion' && sesionActiva) {
    return (
      <>
        {banner}
        <ResumenSesionScreen
          sesion={sesionActiva}
          guardando={guardando}
          onGuardar={(valoraciones, sensacion) =>
            guardar(async () => {
              await datos.guardarFinDeSesion(
                sesionActiva.id,
                sesionActiva.tareas.map((t) => t.id),
                valoraciones,
                sensacion
              );
              setPantalla(null);
              setSesionActiva(null);
              await cargar();
            })
          }
        />
      </>
    );
  }

  // ---- Resumen semanal y nueva semana ----
  if (pantalla === 'semana') {
    return (
      <>
        {banner}
        <SemanaScreen
          plan={plan}
          guardando={guardando}
          onVolver={() => setPantalla(null)}
          onSiguienteSemana={({ resumen, cuestionario }) =>
            guardar(async () => {
              if (cuestionario) await datos.guardarCuestionarioSemanal(plan.id, cuestionario);
              await crearPlan({
                dias: perfil.dias_entreno,
                refuerzos: resumen.peores.map((e) => e.ejercicio_id),
                progresion: resumen.progresion,
              });
              setPantalla(null);
              await cargar();
            })
          }
        />
      </>
    );
  }

  // ---- Inicio ----
  return (
    <>
      {banner}
      <InicioScreen
        perfil={perfil}
        plan={plan}
        onEntrenar={(s) => {
          setSesionActiva(s);
          setPantalla('sesion');
        }}
        onSemana={() => setPantalla('semana')}
        onCambiarDias={() => setPantalla('dias')}
      />
    </>
  );
}
