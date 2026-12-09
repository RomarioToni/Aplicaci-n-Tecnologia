// Test de condición física: el muñeco enseña cada ejercicio, hay cuenta atrás y se anota el resultado.
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, Vibration, View } from 'react-native';
import Figura from '../components/Figura';
import { Boton, Pantalla, Pasos, Tarjeta } from '../components/UI';
import { TEST_FISICO } from '../data/cuestionario';
import { puntosDe } from '../lib/planes';
import { formatoTiempo, useReloj } from '../lib/useReloj';
import { colores } from '../theme';

const vibrar = (ms) => {
  try {
    Vibration.vibrate(ms);
  } catch (e) {
    /* sin vibración (web) */
  }
};

export default function TestFisicoScreen({ catalogo, onTerminar, guardando }) {
  const [paso, setPaso] = useState(0);
  const [fase, setFase] = useState('intro'); // intro | marcha | resultado
  const [valor, setValor] = useState(0);
  const [resultados, setResultados] = useState([]);
  const [seg, reiniciar] = useReloj(fase === 'marcha');

  const prueba = TEST_FISICO[paso];
  const ejercicio = catalogo.find((e) => e.id === prueba.pose);
  const esTiempo = prueba.modo === 'tiempo';
  const restante = prueba.segundos - seg;

  const terminarMarcha = () => {
    vibrar(300);
    setValor(esTiempo ? Math.min(prueba.segundos, Math.floor(seg)) : valor);
    setFase('resultado');
  };

  useEffect(() => {
    if (fase === 'marcha' && restante <= 0) terminarMarcha();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase, restante <= 0]);

  const empezar = () => {
    reiniciar();
    setValor(0);
    setFase('marcha');
  };

  const guardarResultado = () => {
    const nuevo = [
      ...resultados,
      { pose: prueba.pose, uuid: ejercicio?.uuid, valor, puntos: puntosDe(valor, prueba.umbrales) },
    ];
    setResultados(nuevo);
    if (paso < TEST_FISICO.length - 1) {
      setPaso(paso + 1);
      setFase('intro');
    } else {
      onTerminar(nuevo);
    }
  };

  return (
    <Pantalla>
      <Pasos total={TEST_FISICO.length} actual={paso} />
      <Text style={estilos.contador}>Test de condición física · {paso + 1} de {TEST_FISICO.length}</Text>
      <Text style={estilos.titulo}>{ejercicio?.nombre || prueba.pose}</Text>

      <View style={estilos.figura}>
        <Figura pose={prueba.pose} activa={fase !== 'resultado'} tamano={230} />
      </View>

      {fase === 'intro' ? (
        <>
          <Tarjeta>
            <Text style={estilos.consigna}>
              {esTiempo
                ? `Aguanta todo el tiempo que puedas (máximo ${prueba.segundos} segundos).`
                : `Haz todas las repeticiones que puedas en ${prueba.segundos} segundos.`}
            </Text>
            {ejercicio?.consejos ? <Text style={estilos.consejo}>{ejercicio.consejos}</Text> : null}
          </Tarjeta>
          <Boton titulo="Empezar" onPress={empezar} />
        </>
      ) : null}

      {fase === 'marcha' ? (
        <>
          <Text style={estilos.reloj}>{formatoTiempo(esTiempo ? Math.floor(seg) : restante)}</Text>
          {esTiempo ? (
            <Boton titulo="Ya no puedo más" onPress={terminarMarcha} />
          ) : (
            <>
              <Text style={estilos.ayuda}>Toca el botón grande cada vez que hagas una repetición.</Text>
              <TouchableOpacity style={estilos.contar} onPress={() => setValor(valor + 1)} accessibilityRole="button">
                <Text style={estilos.contarNumero}>{valor}</Text>
                <Text style={estilos.contarTexto}>+1</Text>
              </TouchableOpacity>
              <Boton titulo="Parar" secundario onPress={terminarMarcha} />
            </>
          )}
        </>
      ) : null}

      {fase === 'resultado' ? (
        <>
          <Tarjeta>
            <Text style={estilos.consigna}>Tu resultado</Text>
            <View style={estilos.ajuste}>
              <TouchableOpacity style={estilos.mas} onPress={() => setValor(Math.max(0, valor - 1))}>
                <Text style={estilos.masTexto}>−</Text>
              </TouchableOpacity>
              <View style={{ alignItems: 'center' }}>
                <Text style={estilos.numeroGrande}>{valor}</Text>
                <Text style={estilos.ayuda}>{prueba.unidad}</Text>
              </View>
              <TouchableOpacity
                style={estilos.mas}
                onPress={() => setValor(Math.min(esTiempo ? prueba.segundos : 200, valor + 1))}
              >
                <Text style={estilos.masTexto}>+</Text>
              </TouchableOpacity>
            </View>
          </Tarjeta>
          <Boton
            titulo={paso === TEST_FISICO.length - 1 ? 'Terminar test' : 'Siguiente ejercicio'}
            onPress={guardarResultado}
            cargando={guardando}
          />
        </>
      ) : null}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  contador: { color: colores.textoSuave, fontSize: 13 },
  titulo: { color: colores.texto, fontSize: 26, fontWeight: '800', marginTop: 4 },
  figura: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colores.tarjeta,
    borderColor: colores.borde,
    borderRadius: 16,
    borderWidth: 1,
    marginVertical: 14,
    padding: 8,
  },
  consigna: { color: colores.texto, fontSize: 16, fontWeight: '600' },
  consejo: { color: colores.textoSuave, fontSize: 14, marginTop: 8 },
  ayuda: { color: colores.textoSuave, fontSize: 13, textAlign: 'center' },
  reloj: { color: colores.acento, fontSize: 64, fontWeight: '800', textAlign: 'center', marginBottom: 10 },
  contar: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colores.acento,
    borderRadius: 90,
    height: 160,
    justifyContent: 'center',
    marginVertical: 14,
    width: 160,
  },
  contarNumero: { color: colores.acentoTexto, fontSize: 56, fontWeight: '800' },
  contarTexto: { color: colores.acentoTexto, fontSize: 18, fontWeight: '700' },
  ajuste: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-around', marginTop: 12 },
  mas: {
    alignItems: 'center',
    borderColor: colores.borde,
    borderRadius: 30,
    borderWidth: 1.5,
    height: 60,
    justifyContent: 'center',
    width: 60,
  },
  masTexto: { color: colores.texto, fontSize: 30 },
  numeroGrande: { color: colores.texto, fontSize: 56, fontWeight: '800' },
});
