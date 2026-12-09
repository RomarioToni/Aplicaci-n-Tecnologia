// Resumen de la semana: mejores y peores ejercicios, cuestionario corto y preparación de la semana siguiente.
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Boton, Numero, Opcion, Pantalla, Tarjeta } from '../components/UI';
import { resumenDeSemana } from '../lib/planes';
import { colores } from '../theme';

function SiNo({ etiqueta, valor, onChange }) {
  return (
    <View style={{ marginBottom: 6 }}>
      <Text style={estilos.pregunta}>{etiqueta}</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Opcion texto="Sí" activa={valor === true} onPress={() => onChange(true)} /></View>
        <View style={{ flex: 1 }}><Opcion texto="No" activa={valor === false} onPress={() => onChange(false)} /></View>
      </View>
    </View>
  );
}

export default function SemanaScreen({ plan, onSiguienteSemana, onVolver, guardando }) {
  const resumen = useMemo(
    () => resumenDeSemana(plan.sesiones.flatMap((s) => s.tareas)),
    [plan]
  );
  const hechas = plan.sesiones.filter((s) => s.terminada).length;
  const minutos = plan.sesiones.filter((s) => s.terminada).reduce((a, s) => a + (s.duracion_min || 0), 0);

  const [bien, setBien] = useState(null);
  const [cambios, setCambios] = useState(null);
  const [cambiaria, setCambiaria] = useState('');

  const mensaje =
    resumen.progresion > 0
      ? 'Vas fuerte: la próxima semana subimos un poco la exigencia.'
      : resumen.progresion < 0
      ? 'Ha sido una semana dura: la próxima la hacemos más llevadera.'
      : 'Mantenemos el ritmo la próxima semana.';

  return (
    <Pantalla>
      <Text style={estilos.titulo}>Tu semana</Text>
      <Tarjeta style={{ flexDirection: 'row' }}>
        <Numero valor={`${hechas}/${plan.sesiones.length}`} etiqueta="sesiones" />
        <Numero valor={minutos} etiqueta="minutos" />
        <Numero valor={resumen.ejercicios.length} etiqueta="ejercicios" />
      </Tarjeta>

      {resumen.ejercicios.length === 0 ? (
        <Tarjeta><Text style={estilos.suave}>Aún no has valorado ningún ejercicio. Haz alguna sesión y vuelve aquí.</Text></Tarjeta>
      ) : (
        <>
          <Text style={estilos.seccion}>😀 Lo que mejor te ha ido</Text>
          {resumen.mejores.length ? (
            resumen.mejores.map((e) => <Fila key={e.ejercicio_id} nombre={e.nombre} color={colores.ok} />)
          ) : (
            <Text style={estilos.suave}>Ninguno destaca todavía.</Text>
          )}

          <Text style={estilos.seccion}>😣 Lo que más te cuesta</Text>
          {resumen.peores.length ? (
            <>
              {resumen.peores.map((e) => <Fila key={e.ejercicio_id} nombre={e.nombre} color={colores.error} />)}
              <Text style={estilos.suave}>Los reforzaremos con una tarea extra la próxima semana.</Text>
            </>
          ) : (
            <Text style={estilos.suave}>Nada que reforzar. ¡Bien!</Text>
          )}
          <Tarjeta style={{ marginTop: 14 }}><Text style={estilos.texto}>{mensaje}</Text></Tarjeta>
        </>
      )}

      {!plan.cuestionarioHecho ? (
        <>
          <Text style={estilos.seccion}>Tres preguntas rápidas</Text>
          <SiNo etiqueta="¿Te ha parecido bien el plan?" valor={bien} onChange={setBien} />
          <SiNo etiqueta="¿Notas cambios en tu cuerpo o tu energía?" valor={cambios} onChange={setCambios} />
          <Text style={estilos.pregunta}>¿Cambiarías algo? (opcional)</Text>
          <TextInput
            value={cambiaria}
            onChangeText={setCambiaria}
            placeholder="Escribe aquí…"
            placeholderTextColor={colores.textoSuave}
            style={estilos.input}
            multiline
          />
        </>
      ) : null}

      <View style={{ marginTop: 16 }}>
        <Boton
          titulo="Preparar mi próxima semana"
          deshabilitado={!plan.cuestionarioHecho && (bien == null || cambios == null)}
          cargando={guardando}
          onPress={() => onSiguienteSemana({ resumen, cuestionario: plan.cuestionarioHecho ? null : { leParecioBien: bien, notaCambios: cambios, cambiariaAlgo: cambiaria.trim() } })}
        />
      </View>
      <View style={{ marginTop: 10 }}>
        <Boton titulo="Volver" secundario onPress={onVolver} />
      </View>
    </Pantalla>
  );
}

function Fila({ nombre, color }) {
  return (
    <View style={[estilos.fila, { borderLeftColor: color }]}>
      <Text style={estilos.texto}>{nombre}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  titulo: { color: colores.texto, fontSize: 28, fontWeight: '800', marginBottom: 14 },
  seccion: { color: colores.texto, fontSize: 16, fontWeight: '700', marginBottom: 8, marginTop: 14 },
  texto: { color: colores.texto, fontSize: 15 },
  suave: { color: colores.textoSuave, fontSize: 14 },
  pregunta: { color: colores.textoSuave, fontSize: 14, marginBottom: 6, marginTop: 6 },
  fila: { backgroundColor: colores.tarjeta, borderLeftWidth: 4, borderRadius: 8, marginBottom: 6, padding: 12 },
  input: {
    backgroundColor: colores.tarjeta,
    borderColor: colores.borde,
    borderRadius: 10,
    borderWidth: 1,
    color: colores.texto,
    fontSize: 15,
    minHeight: 70,
    padding: 12,
    textAlignVertical: 'top',
  },
});
