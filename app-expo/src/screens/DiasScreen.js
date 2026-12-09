// Elegir los días de entreno. Sirve para el primer plan y para cambiarlos más adelante.
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Boton, Pantalla } from '../components/UI';
import { INICIAL_DIAS, NOMBRE_DIAS } from '../data/cuestionario';
import { colores } from '../theme';

export default function DiasScreen({ inicial = [0, 2, 4], onTerminar, onCancelar, guardando }) {
  const [dias, setDias] = useState(inicial);
  const alternar = (d) => setDias(dias.includes(d) ? dias.filter((x) => x !== d) : [...dias, d].sort());
  const ok = dias.length >= 1;

  return (
    <Pantalla>
      <Text style={estilos.titulo}>¿Qué días te van bien?</Text>
      <Text style={estilos.ayuda}>Elige los días que puedes entrenar. Puedes cambiarlos cuando quieras.</Text>
      <View style={estilos.fila}>
        {INICIAL_DIAS.map((letra, d) => (
          <TouchableOpacity
            key={d}
            onPress={() => alternar(d)}
            accessibilityRole="button"
            accessibilityLabel={NOMBRE_DIAS[d]}
            accessibilityState={{ selected: dias.includes(d) }}
            style={[estilos.dia, dias.includes(d) ? estilos.diaActivo : null]}
          >
            <Text style={[estilos.letra, dias.includes(d) ? { color: colores.acentoTexto } : null]}>{letra}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={estilos.resumen}>
        {ok ? `${dias.length} ${dias.length === 1 ? 'día' : 'días'} a la semana: ${dias.map((d) => NOMBRE_DIAS[d]).join(', ')}` : 'Elige al menos un día'}
      </Text>
      <View style={{ flex: 1 }} />
      <Boton titulo="Crear mi plan" onPress={() => onTerminar(dias)} deshabilitado={!ok} cargando={guardando} />
      {onCancelar ? (
        <View style={{ marginTop: 10 }}>
          <Boton titulo="Cancelar" secundario onPress={onCancelar} />
        </View>
      ) : null}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  titulo: { color: colores.texto, fontSize: 26, fontWeight: '800', marginTop: 8 },
  ayuda: { color: colores.textoSuave, fontSize: 15, marginTop: 6 },
  fila: { flexDirection: 'row', gap: 6, justifyContent: 'space-between', marginTop: 28 },
  dia: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colores.tarjeta,
    borderColor: colores.borde,
    borderRadius: 14,
    borderWidth: 1.5,
    flex: 1,
    justifyContent: 'center',
    maxHeight: 62,
  },
  diaActivo: { backgroundColor: colores.acento, borderColor: colores.acento },
  letra: { color: colores.texto, fontSize: 20, fontWeight: '800' },
  resumen: { color: colores.textoSuave, fontSize: 14, marginTop: 18, textAlign: 'center' },
});
