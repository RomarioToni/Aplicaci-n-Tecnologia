// Pantalla principal: la semana de un vistazo, números grandes y un solo botón claro.
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Boton, Numero, Pantalla, Tarjeta } from '../components/UI';
import { INICIAL_DIAS, NOMBRE_DIAS } from '../data/cuestionario';
import { diasDelPlan, desdeISO, diaSemana, fechaISO, NIVELES, proximaSesion, semanaTerminada } from '../lib/planes';
import { supabase } from '../lib/supabase';
import { colores } from '../theme';

const COLOR = { hecha: colores.acento, pendiente: colores.borde, perdida: '#3B2A2A', descanso: 'transparent' };
const SIMBOLO = { hecha: '✓', pendiente: '•', perdida: '–', descanso: '' };

const BLOQUES = [
  { clave: 'calentamiento', titulo: 'Calentamiento' },
  { clave: 'principal', titulo: 'Ejercicios' },
  { clave: 'refuerzo', titulo: 'Refuerzo' },
  { clave: 'vuelta_calma', titulo: 'Vuelta a la calma' },
];
const bloqueDe = (t) => (t.nivel_dificultad === 'refuerzo' ? 'refuerzo' : t.fase);

// "3 × 12 repeticiones" o "3 × 40 s" según el ejercicio, más el descanso entre series.
const detalleDe = (t) => {
  const trabajo = t.repeticiones && !t.isometrico ? `${t.repeticiones} repeticiones` : `${t.duracion_seg} s`;
  const descanso = t.series > 1 && t.descanso_seg ? ` · descanso ${t.descanso_seg} s` : '';
  return `${t.series} × ${trabajo}${descanso}`;
};

// Desplegable con todos los ejercicios de la sesión, uno por uno y por bloques.
function RutinaDesplegable({ tareas }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <View style={estilos.rutina}>
      <TouchableOpacity
        onPress={() => setAbierto(!abierto)}
        accessibilityRole="button"
        accessibilityState={{ expanded: abierto }}
        accessibilityLabel={abierto ? 'Ocultar la rutina' : 'Ver la rutina'}
        style={estilos.rutinaCabecera}
      >
        <Text style={estilos.rutinaTitulo}>{abierto ? 'Ocultar la rutina' : 'Ver la rutina completa'}</Text>
        <Text style={estilos.flecha}>{abierto ? '▲' : '▼'}</Text>
      </TouchableOpacity>
      {abierto
        ? BLOQUES.map((b) => {
            const lista = tareas.filter((t) => bloqueDe(t) === b.clave);
            if (!lista.length) return null;
            return (
              <View key={b.clave} style={{ marginTop: 10 }}>
                <Text style={estilos.bloque}>{b.titulo}</Text>
                {lista.map((t) => (
                  <View key={t.id} style={estilos.ejercicio}>
                    <Text style={estilos.ejercicioNombre}>{t.nombre}</Text>
                    <Text style={estilos.suave}>{t.zona_corporal} · {detalleDe(t)}</Text>
                  </View>
                ))}
              </View>
            );
          })
        : null}
    </View>
  );
}

export default function InicioScreen({ perfil, plan, onEntrenar, onSemana, onCambiarDias }) {
  const hoy = fechaISO(new Date());
  const dias = plan ? diasDelPlan(plan, hoy) : [];
  const hechas = plan ? plan.sesiones.filter((s) => s.terminada).length : 0;
  const minutos = plan ? plan.sesiones.filter((s) => s.terminada).reduce((a, s) => a + (s.duracion_min || 0), 0) : 0;
  const proxima = proximaSesion(plan);
  const cerrada = semanaTerminada(plan, hoy);
  const nivel = NIVELES[parseInt(perfil?.nivel, 10)] || null;

  const cuando = proxima
    ? proxima.fecha_programada === hoy
      ? 'Hoy'
      : NOMBRE_DIAS[diaSemana(desdeISO(proxima.fecha_programada))]
    : null;

  return (
    <Pantalla>
      <Text style={estilos.hola}>Hola, {perfil?.nombre || 'atleta'} 👋</Text>
      {nivel ? <Text style={estilos.nivel}>Nivel {nivel.toLowerCase()}</Text> : null}

      {!plan ? (
        <Tarjeta><Text style={estilos.suave}>Aún no tienes plan. Pulsa "Cambiar mis días" para crearlo.</Text></Tarjeta>
      ) : (
        <>
          <Tarjeta>
            <View style={estilos.tira}>
              {dias.map((d) => (
                <View key={d.iso} style={estilos.diaCol}>
                  <Text style={[estilos.letra, d.hoy ? { color: colores.acento } : null]}>{INICIAL_DIAS[d.dia]}</Text>
                  <View
                    style={[
                      estilos.bola,
                      { backgroundColor: COLOR[d.estado] },
                      d.estado === 'descanso' ? { borderColor: colores.borde, borderWidth: 1, borderStyle: 'dashed' } : null,
                      d.hoy ? { borderColor: colores.acento, borderWidth: 2 } : null,
                    ]}
                  >
                    <Text style={[estilos.simbolo, d.estado === 'hecha' ? { color: colores.acentoTexto } : null]}>
                      {SIMBOLO[d.estado]}
                    </Text>
                  </View>
                  <Text style={estilos.numeroDia}>{d.numero}</Text>
                </View>
              ))}
            </View>
          </Tarjeta>

          <Tarjeta style={{ flexDirection: 'row' }}>
            <Numero valor={`${hechas}/${plan.sesiones.length}`} etiqueta="sesiones" />
            <Numero valor={minutos} etiqueta="minutos" />
          </Tarjeta>

          {proxima ? (
            <Tarjeta style={estilos.proxima}>
              <Text style={estilos.cuando}>{cuando === 'Hoy' ? 'Toca entrenar' : `Próxima sesión · ${cuando}`}</Text>
              <Text style={estilos.objetivo}>{proxima.objetivo || 'Sesión completa'}</Text>
              <Text style={estilos.suave}>{proxima.duracion_min} min · {proxima.tareas.length} ejercicios</Text>
              <RutinaDesplegable tareas={proxima.tareas} />
              <View style={{ marginTop: 14 }}>
                <Boton titulo={cuando === 'Hoy' ? 'Entrenar ahora' : 'Adelantar esta sesión'} onPress={() => onEntrenar(proxima)} />
              </View>
            </Tarjeta>
          ) : (
            <Tarjeta><Text style={estilos.texto}>🎉 ¡Has completado todas las sesiones de la semana!</Text></Tarjeta>
          )}

          {cerrada || hechas > 0 ? (
            <View style={{ marginBottom: 10 }}>
              <Boton titulo={cerrada ? 'Ver el resumen de la semana' : 'Resumen de la semana'} secundario={!cerrada} onPress={onSemana} />
            </View>
          ) : null}
        </>
      )}

      <View style={{ marginTop: 8 }}>
        <Boton titulo="Cambiar mis días" secundario onPress={onCambiarDias} />
      </View>
      <View style={{ marginTop: 10 }}>
        <Boton titulo="Cerrar sesión" secundario onPress={() => supabase.auth.signOut()} />
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  hola: { color: colores.texto, fontSize: 28, fontWeight: '800', marginTop: 8 },
  nivel: { color: colores.acento, fontSize: 14, fontWeight: '600', marginBottom: 16, marginTop: 2 },
  tira: { flexDirection: 'row', justifyContent: 'space-between' },
  diaCol: { alignItems: 'center', flex: 1, gap: 6 },
  letra: { color: colores.textoSuave, fontSize: 12, fontWeight: '700' },
  bola: { alignItems: 'center', borderRadius: 18, height: 36, justifyContent: 'center', width: 36 },
  simbolo: { color: colores.textoSuave, fontSize: 16, fontWeight: '800' },
  numeroDia: { color: colores.textoSuave, fontSize: 11 },
  proxima: { borderColor: colores.acento },
  cuando: { color: colores.acento, fontSize: 13, fontWeight: '700', textTransform: 'uppercase' },
  objetivo: { color: colores.texto, fontSize: 22, fontWeight: '800', marginTop: 4 },
  texto: { color: colores.texto, fontSize: 16 },
  suave: { color: colores.textoSuave, fontSize: 14, marginTop: 4 },
  rutina: { borderTopColor: colores.borde, borderTopWidth: 1, marginTop: 14, paddingTop: 4 },
  rutinaCabecera: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 },
  rutinaTitulo: { color: colores.acento, fontSize: 15, fontWeight: '700' },
  flecha: { color: colores.acento, fontSize: 14 },
  bloque: { color: colores.textoSuave, fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  ejercicio: { borderLeftColor: colores.acento, borderLeftWidth: 3, marginTop: 8, paddingLeft: 10 },
  ejercicioNombre: { color: colores.texto, fontSize: 15, fontWeight: '600' },
});
