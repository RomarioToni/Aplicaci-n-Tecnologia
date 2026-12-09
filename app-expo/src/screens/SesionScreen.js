// Sesión de entrenamiento: muñeco animado, cuenta atrás, pausa, saltar y tutorial.
// Solo pide lo imprescindible: dar a "Empezar" y seguir el muñeco.
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, Vibration, View } from 'react-native';
import Figura from '../components/Figura';
import { Boton, Pantalla, Tarjeta } from '../components/UI';
import { pasosDeSesion } from '../lib/planes';
import { formatoTiempo } from '../lib/useReloj';
import { colores } from '../theme';

const FASES = { calentamiento: 'Calentamiento', principal: 'Ejercicio', refuerzo: 'Refuerzo', vuelta_calma: 'Vuelta a la calma' };
const vibrar = (ms) => {
  try {
    Vibration.vibrate(ms);
  } catch (e) {
    /* sin vibración (web) */
  }
};

export default function SesionScreen({ sesion, onTerminar, onSalir }) {
  const pasos = useRef(pasosDeSesion(sesion.tareas)).current;
  const total = pasos.reduce((a, p) => a + p.seg, 0);

  const [empezada, setEmpezada] = useState(false);
  const [idx, setIdx] = useState(0);
  const [restante, setRestante] = useState(pasos[0]?.seg ?? 0);
  const [pausada, setPausada] = useState(false);
  const [tutorial, setTutorial] = useState(false);
  const [hecho, setHecho] = useState(0); // segundos de pasos ya completados

  const paso = pasos[idx];
  const tarea = sesion.tareas[paso?.tareaIdx];
  const siguiente = pasos[idx + 1];
  const enTrabajo = paso?.tipo === 'trabajo';
  const corriendo = empezada && !pausada;

  const avanzar = (saltando) => {
    setHecho((h) => h + (saltando ? 0 : paso.seg));
    if (idx >= pasos.length - 1) {
      vibrar([0, 200, 100, 200]);
      onTerminar();
      return;
    }
    vibrar(saltando ? 50 : 250);
    setIdx(idx + 1);
    setRestante(pasos[idx + 1].seg);
  };

  // Cuenta atrás basada en Date.now: sigue exacta aunque el navegador frene los temporizadores.
  const finRef = useRef(0);
  useEffect(() => {
    if (!corriendo) return undefined;
    finRef.current = Date.now() + restante * 1000;
    const id = setInterval(() => {
      const r = (finRef.current - Date.now()) / 1000;
      if (r <= 0) {
        clearInterval(id);
        avanzar(false);
      } else {
        setRestante(r);
      }
    }, 200);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [corriendo, idx]);

  if (!paso) {
    return (
      <Pantalla>
        <Text style={estilos.titulo}>Esta sesión no tiene ejercicios.</Text>
        <Boton titulo="Volver" onPress={onSalir} />
      </Pantalla>
    );
  }

  const progreso = Math.min(1, (hecho + (paso.seg - restante)) / total);
  const fase = tarea.nivel_dificultad === 'refuerzo' ? 'refuerzo' : tarea.fase;
  const pose = enTrabajo ? tarea.ejercicio_id : siguiente ? sesion.tareas[siguiente.tareaIdx].ejercicio_id : tarea.ejercicio_id;

  if (!empezada) {
    return (
      <Pantalla>
        <Text style={estilos.fase}>{sesion.objetivo || 'Sesión de hoy'}</Text>
        <Text style={estilos.titulo}>Todo listo</Text>
        <Tarjeta>
          <Text style={estilos.texto}>
            {sesion.tareas.length} ejercicios · unos {sesion.duracion_min} minutos. Sigue al muñeco: te dirá qué hacer y cuándo descansar.
          </Text>
          <Text style={estilos.suave}>Necesitas un poco de espacio libre. Una esterilla ayuda, pero no es obligatoria.</Text>
        </Tarjeta>
        <Boton titulo="Empezar" onPress={() => { vibrar(80); setEmpezada(true); }} />
        <View style={{ marginTop: 10 }}>
          <Boton titulo="Volver" secundario onPress={onSalir} />
        </View>
      </Pantalla>
    );
  }

  return (
    <Pantalla>
      <View style={estilos.barra}>
        <View style={[estilos.barraRelleno, { width: `${Math.round(progreso * 100)}%` }]} />
      </View>
      <Text style={estilos.fase}>{enTrabajo ? FASES[fase] : 'Descanso'}</Text>
      <Text style={estilos.titulo}>{enTrabajo ? tarea.nombre : 'Respira y relaja'}</Text>
      {enTrabajo && paso.series > 1 ? (
        <Text style={estilos.suave}>Serie {paso.serie} de {paso.series}</Text>
      ) : null}
      {!enTrabajo && siguiente ? (
        <Text style={estilos.suave}>Siguiente: {sesion.tareas[siguiente.tareaIdx].nombre}</Text>
      ) : null}

      <View style={[estilos.figura, !enTrabajo ? { opacity: 0.45 } : null]}>
        <Figura pose={pose} activa={enTrabajo && corriendo} tamano={250} />
      </View>

      <Text style={[estilos.reloj, !enTrabajo ? { color: colores.textoSuave } : null]}>{formatoTiempo(restante)}</Text>
      {enTrabajo && tarea.repeticiones && !tarea.isometrico ? (
        <Text style={estilos.suave}>Unas {tarea.repeticiones} repeticiones</Text>
      ) : null}

      {tutorial ? (
        <Tarjeta>
          <Text style={estilos.tutorialTitulo}>Cómo hacerlo bien</Text>
          <Text style={estilos.texto}>{tarea.explicacion}</Text>
          {tarea.consejos ? <Text style={[estilos.suave, { marginTop: 8 }]}>{tarea.consejos}</Text> : null}
        </Tarjeta>
      ) : null}

      <View style={estilos.controles}>
        <View style={{ flex: 1 }}>
          <Boton titulo={pausada ? 'Seguir' : 'Pausa'} onPress={() => setPausada(!pausada)} />
        </View>
        <View style={{ flex: 1 }}>
          <Boton titulo="Saltar" secundario onPress={() => avanzar(true)} />
        </View>
      </View>
      <View style={[estilos.controles, { marginTop: 8 }]}>
        <View style={{ flex: 1 }}>
          <Boton titulo={tutorial ? 'Ocultar tutorial' : 'Tutorial'} secundario onPress={() => setTutorial(!tutorial)} />
        </View>
        <View style={{ flex: 1 }}>
          <Boton titulo="Salir" secundario onPress={onSalir} />
        </View>
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  barra: { backgroundColor: colores.borde, borderRadius: 4, height: 8, marginBottom: 14, overflow: 'hidden' },
  barraRelleno: { backgroundColor: colores.acento, height: 8 },
  fase: { color: colores.acento, fontSize: 13, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  titulo: { color: colores.texto, fontSize: 28, fontWeight: '800', marginTop: 2 },
  texto: { color: colores.texto, fontSize: 15, lineHeight: 22 },
  suave: { color: colores.textoSuave, fontSize: 14, marginTop: 4 },
  figura: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colores.tarjeta,
    borderColor: colores.borde,
    borderRadius: 18,
    borderWidth: 1,
    marginVertical: 12,
    padding: 8,
  },
  reloj: { color: colores.texto, fontSize: 68, fontWeight: '800', textAlign: 'center' },
  tutorialTitulo: { color: colores.acento, fontSize: 14, fontWeight: '700', marginBottom: 6 },
  controles: { flexDirection: 'row', gap: 10, marginTop: 14 },
});
