import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';
import { Boton, Campo } from '../components/UI';
import { colores } from '../theme';

const traducirError = (mensaje = '') => {
  const m = mensaje.toLowerCase();
  if (m.includes('already registered')) return 'Ya existe una cuenta con ese correo.';
  if (m.includes('invalid login')) return 'Correo o contraseña incorrectos.';
  if (m.includes('not confirmed')) return 'Confirma tu correo antes de entrar.';
  if (m.includes('rate limit')) return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.';
  if (m.includes('password')) return 'La contraseña debe tener al menos 6 caracteres.';
  return mensaje || 'Algo ha ido mal. Inténtalo de nuevo.';
};

// Escribe la fecha como AAAA-MM-DD añadiendo los guiones automáticamente.
const formatearFecha = (texto) => {
  const d = texto.replace(/\D/g, '').slice(0, 8);
  if (d.length > 6) return `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`;
  if (d.length > 4) return `${d.slice(0, 4)}-${d.slice(4)}`;
  return d;
};

// Admite coma decimal (72,5) además de punto.
const numero = (texto) => Number(String(texto).replace(',', '.').trim());

const fechaValida = (texto) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const [a, m, d] = texto.split('-').map(Number);
  const fecha = new Date(a, m - 1, d);
  return (
    fecha.getFullYear() === a &&
    fecha.getMonth() === m - 1 &&
    fecha.getDate() === d &&
    a >= 1900 &&
    fecha <= new Date()
  );
};

function validar(c, modo) {
  const e = {};
  if (!/^\S+@\S+\.\S+$/.test(c.correo.trim())) e.correo = 'Escribe un correo válido.';
  if (c.clave.length < 6) e.clave = 'Mínimo 6 caracteres.';
  if (modo === 'registro') {
    if (!c.nombre.trim()) e.nombre = 'Escribe tu nombre.';
    if (!fechaValida(c.fecha)) e.fecha = 'Usa el formato AAAA-MM-DD.';
    const peso = numero(c.peso);
    if (!(peso >= 20 && peso <= 400)) e.peso = 'Entre 20 y 400 kg.';
    const altura = numero(c.altura);
    if (!(altura >= 80 && altura <= 260)) e.altura = 'Entre 80 y 260 cm.';
  }
  return e;
}

export default function AuthScreen() {
  const [modo, setModo] = useState('registro');
  const [campos, setCampos] = useState({
    nombre: '',
    fecha: '',
    peso: '',
    altura: '',
    correo: '',
    clave: '',
  });
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState(null);
  const [cargando, setCargando] = useState(false);

  const cambiar = (clave, valor) => setCampos((previo) => ({ ...previo, [clave]: valor }));

  const cambiarModo = () => {
    setModo(modo === 'registro' ? 'entrar' : 'registro');
    setErrores({});
    setMensaje(null);
  };

  async function enviar() {
    const errs = validar(campos, modo);
    setErrores(errs);
    setMensaje(null);
    if (Object.keys(errs).length > 0) return;

    setCargando(true);
    try {
      if (modo === 'registro') {
        const { data, error } = await supabase.auth.signUp({
          email: campos.correo.trim(),
          password: campos.clave,
          options: {
            // Un trigger de la base de datos copia estos datos a la tabla "usuario".
            data: {
              nombre: campos.nombre.trim(),
              fecha_nacimiento: campos.fecha,
              peso_kg: numero(campos.peso),
              altura_cm: numero(campos.altura),
            },
          },
        });
        if (error) throw error;
        if (!data.session) {
          // Supabase tiene activada la confirmación por correo.
          setModo('entrar');
          setMensaje({
            tipo: 'ok',
            texto: 'Cuenta creada. Revisa tu correo para confirmarla y después entra.',
          });
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: campos.correo.trim(),
          password: campos.clave,
        });
        if (error) throw error;
      }
    } catch (e) {
      setMensaje({ tipo: 'error', texto: traducirError(e.message) });
    } finally {
      setCargando(false);
    }
  }

  const esRegistro = modo === 'registro';

  return (
    <SafeAreaView style={estilos.pantalla}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
          <Text style={estilos.titulo}>Entrena en casa</Text>
          <Text style={estilos.subtitulo}>
            {esRegistro
              ? 'Crea tu cuenta para empezar con tu plan.'
              : 'Entra con tu correo y contraseña.'}
          </Text>

          {esRegistro && (
            <>
              <Campo
                etiqueta="Nombre"
                value={campos.nombre}
                onChangeText={(t) => cambiar('nombre', t)}
                error={errores.nombre}
                autoCapitalize="words"
                textContentType="givenName"
              />
              <Campo
                etiqueta="Fecha de nacimiento (AAAA-MM-DD)"
                value={campos.fecha}
                onChangeText={(t) => cambiar('fecha', formatearFecha(t))}
                error={errores.fecha}
                placeholder="2000-05-23"
                keyboardType="number-pad"
                maxLength={10}
              />
              <View style={estilos.fila}>
                <View style={{ flex: 1 }}>
                  <Campo
                    etiqueta="Peso (kg)"
                    value={campos.peso}
                    onChangeText={(t) => cambiar('peso', t)}
                    error={errores.peso}
                    keyboardType="decimal-pad"
                    placeholder="72"
                  />
                </View>
                <View style={{ width: 12 }} />
                <View style={{ flex: 1 }}>
                  <Campo
                    etiqueta="Altura (cm)"
                    value={campos.altura}
                    onChangeText={(t) => cambiar('altura', t)}
                    error={errores.altura}
                    keyboardType="decimal-pad"
                    placeholder="175"
                  />
                </View>
              </View>
            </>
          )}

          <Campo
            etiqueta="Correo"
            value={campos.correo}
            onChangeText={(t) => cambiar('correo', t)}
            error={errores.correo}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
          />
          <Campo
            etiqueta="Contraseña"
            value={campos.clave}
            onChangeText={(t) => cambiar('clave', t)}
            error={errores.clave}
            secureTextEntry
            autoCapitalize="none"
            textContentType={esRegistro ? 'newPassword' : 'password'}
          />

          {mensaje && (
            <Text
              style={[
                estilos.mensaje,
                { color: mensaje.tipo === 'ok' ? colores.ok : colores.error },
              ]}
            >
              {mensaje.texto}
            </Text>
          )}

          <Boton
            titulo={esRegistro ? 'Crear cuenta' : 'Entrar'}
            onPress={enviar}
            cargando={cargando}
          />

          <TouchableOpacity onPress={cambiarModo} style={estilos.enlace}>
            <Text style={estilos.enlaceTexto}>
              {esRegistro ? '¿Ya tienes cuenta? Entra' : '¿No tienes cuenta? Regístrate'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  contenido: {
    alignSelf: 'center',
    maxWidth: 480,
    padding: 24,
    paddingTop: 40,
    width: '100%',
  },
  titulo: { color: colores.texto, fontSize: 30, fontWeight: '800' },
  subtitulo: { color: colores.textoSuave, fontSize: 15, marginBottom: 28, marginTop: 6 },
  fila: { flexDirection: 'row' },
  mensaje: { fontSize: 14, marginBottom: 14 },
  enlace: { alignItems: 'center', marginTop: 18, padding: 8 },
  enlaceTexto: { color: colores.acento, fontSize: 15 },
});
