// Test de preguntas: una pregunta por pantalla, respuestas grandes y táctiles.
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Boton, Opcion, Pantalla, Pasos } from '../components/UI';
import { PREGUNTAS } from '../data/cuestionario';
import { colores } from '../theme';

export default function PreguntasScreen({ onTerminar, guardando }) {
  const [paso, setPaso] = useState(0);
  const [respuestas, setRespuestas] = useState({}); // id -> texto (las múltiples, separadas por coma)
  const p = PREGUNTAS[paso];
  const actual = respuestas[p.id];
  const marcadas = p.multiple && actual ? actual.split(', ') : [];

  const elegir = (op) => {
    if (!p.multiple) return setRespuestas({ ...respuestas, [p.id]: op });
    let nuevas;
    if (op === p.exclusiva) nuevas = marcadas.includes(op) ? [] : [op];
    else {
      const sin = marcadas.filter((m) => m !== p.exclusiva);
      nuevas = sin.includes(op) ? sin.filter((m) => m !== op) : [...sin, op];
    }
    setRespuestas({ ...respuestas, [p.id]: nuevas.join(', ') });
  };

  const siguiente = () => {
    if (paso < PREGUNTAS.length - 1) return setPaso(paso + 1);
    onTerminar(
      PREGUNTAS.map((q) => ({ id: q.id, pregunta: q.texto, respuesta: respuestas[q.id] }))
    );
  };

  return (
    <Pantalla>
      <Pasos total={PREGUNTAS.length} actual={paso} />
      <Text style={estilos.contador}>Pregunta {paso + 1} de {PREGUNTAS.length}</Text>
      <Text style={estilos.titulo}>{p.texto}</Text>
      {p.ayuda ? <Text style={estilos.ayuda}>{p.ayuda}</Text> : null}
      <View style={{ marginTop: 16 }}>
        {p.opciones.map((op) => (
          <Opcion
            key={op}
            texto={op}
            activa={p.multiple ? marcadas.includes(op) : actual === op}
            onPress={() => elegir(op)}
          />
        ))}
      </View>
      <View style={estilos.botones}>
        {paso > 0 ? (
          <View style={{ flex: 1 }}>
            <Boton titulo="Atrás" secundario onPress={() => setPaso(paso - 1)} />
          </View>
        ) : null}
        <View style={{ flex: 2 }}>
          <Boton
            titulo={paso === PREGUNTAS.length - 1 ? 'Terminar' : 'Siguiente'}
            onPress={siguiente}
            deshabilitado={!actual}
            cargando={guardando}
          />
        </View>
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  contador: { color: colores.textoSuave, fontSize: 13 },
  titulo: { color: colores.texto, fontSize: 24, fontWeight: '800', marginTop: 6 },
  ayuda: { color: colores.textoSuave, fontSize: 14, marginTop: 6 },
  botones: { flexDirection: 'row', gap: 10, marginTop: 14 },
});
