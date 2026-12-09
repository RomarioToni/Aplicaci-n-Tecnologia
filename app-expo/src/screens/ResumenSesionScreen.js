// Resumen al acabar la sesión: muy visual, poco texto. Cada ejercicio principal se valora con una carita
// y se pregunta cómo se ha sentido la persona en general.
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Boton, Numero, Opcion, Pantalla, Tarjeta } from '../components/UI';
import { colores } from '../theme';

const CARITAS = [
  { v: 1, emoji: '😣', texto: 'Mal' },
  { v: 2, emoji: '😐', texto: 'Regular' },
  { v: 3, emoji: '😀', texto: 'Bien' },
];
const SENSACION = [
  { v: 1, emoji: '😫', texto: 'Muy dura' },
  { v: 2, emoji: '😓', texto: 'Dura' },
  { v: 3, emoji: '🙂', texto: 'Normal' },
  { v: 4, emoji: '😊', texto: 'Bien' },
  { v: 5, emoji: '🤩', texto: 'Genial' },
];

export default function ResumenSesionScreen({ sesion, onGuardar, guardando }) {
  const [val, setVal] = useState({});
  const [sensacion, setSensacion] = useState(null);

  const valorables = sesion.tareas.filter((t) => t.fase === 'principal');
  const series = sesion.tareas.reduce((a, t) => a + (t.series || 0), 0);

  return (
    <Pantalla>
      <Text style={estilos.celebracion}>🎉</Text>
      <Text style={estilos.titulo}>¡Sesión terminada!</Text>

      <Tarjeta style={estilos.numeros}>
        <Numero valor={sesion.duracion_min} etiqueta="minutos" />
        <Numero valor={sesion.tareas.length} etiqueta="ejercicios" />
        <Numero valor={series} etiqueta="series" />
      </Tarjeta>

      <Text style={estilos.seccion}>¿Cómo te ha ido en cada ejercicio?</Text>
      {valorables.map((t) => (
        <Tarjeta key={t.id} style={{ padding: 12 }}>
          <Text style={estilos.nombre}>{t.nombre}</Text>
          <View style={estilos.caritas}>
            {CARITAS.map((c) => (
              <TouchableOpacity
                key={c.v}
                onPress={() => setVal({ ...val, [t.id]: c.v })}
                accessibilityRole="button"
                accessibilityLabel={`${t.nombre}: ${c.texto}`}
                style={[estilos.carita, val[t.id] === c.v ? estilos.caritaActiva : null]}
              >
                <Text style={estilos.emoji}>{c.emoji}</Text>
                <Text style={estilos.caritaTexto}>{c.texto}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Tarjeta>
      ))}

      <Text style={estilos.seccion}>¿Cómo te has sentido en total?</Text>
      <View style={estilos.sensacion}>
        {SENSACION.map((s) => (
          <TouchableOpacity
            key={s.v}
            onPress={() => setSensacion(s.v)}
            accessibilityRole="button"
            accessibilityLabel={s.texto}
            style={[estilos.sens, sensacion === s.v ? estilos.caritaActiva : null]}
          >
            <Text style={estilos.emoji}>{s.emoji}</Text>
            <Text style={estilos.caritaTexto}>{s.texto}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={{ marginTop: 18 }}>
        <Boton
          titulo="Guardar y seguir"
          deshabilitado={sensacion == null}
          cargando={guardando}
          onPress={() => onGuardar(val, sensacion)}
        />
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  celebracion: { fontSize: 56, textAlign: 'center' },
  titulo: { color: colores.texto, fontSize: 28, fontWeight: '800', marginBottom: 14, textAlign: 'center' },
  numeros: { flexDirection: 'row' },
  seccion: { color: colores.textoSuave, fontSize: 14, fontWeight: '600', marginBottom: 10, marginTop: 8 },
  nombre: { color: colores.texto, fontSize: 16, fontWeight: '700', marginBottom: 8 },
  caritas: { flexDirection: 'row', gap: 8 },
  carita: {
    alignItems: 'center',
    borderColor: colores.borde,
    borderRadius: 12,
    borderWidth: 1.5,
    flex: 1,
    paddingVertical: 8,
  },
  caritaActiva: { backgroundColor: '#2A0F12', borderColor: colores.acento },
  emoji: { fontSize: 28 },
  caritaTexto: { color: colores.textoSuave, fontSize: 11, marginTop: 2 },
  sensacion: { flexDirection: 'row', gap: 6 },
  sens: {
    alignItems: 'center',
    borderColor: colores.borde,
    borderRadius: 12,
    borderWidth: 1.5,
    flex: 1,
    paddingVertical: 8,
  },
});
