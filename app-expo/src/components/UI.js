import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colores } from '../theme';

export function Campo({ etiqueta, error, ...props }) {
  return (
    <View style={estilos.campo}>
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      <TextInput
        placeholderTextColor={colores.textoSuave}
        style={[estilos.input, error ? { borderColor: colores.error } : null]}
        {...props}
      />
      {error ? <Text style={estilos.error}>{error}</Text> : null}
    </View>
  );
}

export function Boton({ titulo, onPress, cargando, secundario, deshabilitado }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={cargando || deshabilitado}
      accessibilityRole="button"
      style={[
        estilos.boton,
        secundario ? estilos.botonSecundario : null,
        cargando ? { opacity: 0.6 } : null,
        deshabilitado ? { opacity: 0.4 } : null,
      ]}
    >
      {cargando ? (
        <ActivityIndicator color={secundario ? colores.texto : colores.acentoTexto} />
      ) : (
        <Text style={[estilos.botonTexto, secundario ? { color: colores.texto } : null]}>
          {titulo}
        </Text>
      )}
    </TouchableOpacity>
  );
}

// Contenedor estándar de pantalla, centrado y con ancho máximo (se ve bien en móvil y en web).
export function Pantalla({ children, scroll = true }) {
  const dentro = <View style={estilos.columna}>{children}</View>;
  return (
    <SafeAreaView style={estilos.pantalla}>
      {scroll ? <ScrollView contentContainerStyle={estilos.scroll}>{dentro}</ScrollView> : dentro}
    </SafeAreaView>
  );
}

// Puntos de avance (paso 2 de 5...).
export function Pasos({ total, actual }) {
  return (
    <View style={estilos.pasos}>
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={[estilos.paso, i <= actual ? { backgroundColor: colores.acento } : null]}
        />
      ))}
    </View>
  );
}

// Botón grande seleccionable (respuestas de preguntas, días...).
export function Opcion({ texto, activa, onPress, emoji }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!activa }}
      style={[estilos.opcion, activa ? estilos.opcionActiva : null]}
    >
      {emoji ? <Text style={estilos.opcionEmoji}>{emoji}</Text> : null}
      <Text style={[estilos.opcionTexto, activa ? { color: colores.acento, fontWeight: '700' } : null]}>
        {texto}
      </Text>
    </TouchableOpacity>
  );
}

export function Tarjeta({ children, style }) {
  return <View style={[estilos.tarjeta, style]}>{children}</View>;
}

export function Numero({ valor, etiqueta }) {
  return (
    <View style={estilos.numero}>
      <Text style={estilos.numeroValor}>{valor}</Text>
      <Text style={estilos.numeroEtiqueta}>{etiqueta}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  scroll: { flexGrow: 1 },
  columna: { width: '100%', maxWidth: 520, alignSelf: 'center', padding: 20, flexGrow: 1 },
  pasos: { flexDirection: 'row', gap: 6, marginBottom: 20 },
  paso: { flex: 1, height: 5, borderRadius: 3, backgroundColor: colores.borde },
  opcion: {
    alignItems: 'center',
    backgroundColor: colores.tarjeta,
    borderColor: colores.borde,
    borderRadius: 12,
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
    minHeight: 54,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  opcionActiva: { borderColor: colores.acento, backgroundColor: '#2A0F12' },
  opcionEmoji: { fontSize: 24 },
  opcionTexto: { color: colores.texto, flex: 1, fontSize: 16 },
  tarjeta: {
    backgroundColor: colores.tarjeta,
    borderColor: colores.borde,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
    padding: 16,
  },
  numero: { alignItems: 'center', flex: 1 },
  numeroValor: { color: colores.texto, fontSize: 34, fontWeight: '800' },
  numeroEtiqueta: { color: colores.textoSuave, fontSize: 12, marginTop: 2, textAlign: 'center' },
  campo: { marginBottom: 14 },
  etiqueta: { color: colores.textoSuave, fontSize: 13, marginBottom: 6 },
  input: {
    backgroundColor: colores.tarjeta,
    borderColor: colores.borde,
    borderWidth: 1,
    borderRadius: 10,
    color: colores.texto,
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  error: { color: colores.error, fontSize: 12, marginTop: 4 },
  boton: {
    alignItems: 'center',
    backgroundColor: colores.acento,
    borderRadius: 10,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 16,
  },
  botonSecundario: {
    backgroundColor: 'transparent',
    borderColor: colores.borde,
    borderWidth: 1,
  },
  botonTexto: { color: colores.acentoTexto, fontSize: 16, fontWeight: '700' },
});
