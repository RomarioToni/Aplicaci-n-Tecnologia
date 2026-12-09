import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { supabase } from './src/lib/supabase';
import AuthScreen from './src/screens/AuthScreen';
import FlujoScreen from './src/screens/FlujoScreen';
import { colores } from './src/theme';

export default function App() {
  const [sesion, setSesion] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSesion(data.session);
      setCargando(false);
    });

    const { data: suscripcion } = supabase.auth.onAuthStateChange((_evento, nuevaSesion) => {
      setSesion(nuevaSesion);
    });

    return () => suscripcion.subscription.unsubscribe();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colores.fondo} />
      {cargando ? (
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colores.fondo,
          }}
        >
          <ActivityIndicator color={colores.acento} />
        </View>
      ) : sesion ? (
        <FlujoScreen key={sesion.user.id} usuarioId={sesion.user.id} />
      ) : (
        <AuthScreen />
      )}
    </SafeAreaProvider>
  );
}
