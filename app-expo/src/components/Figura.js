// Muñeco animado. Dibuja el esqueleto de lib/figura.js con react-native-svg
// y lo mueve con requestAnimationFrame mientras "activa" sea true.
import React, { useEffect, useRef, useState } from 'react';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';
import { figuraEnTiempo, SUELO_Y } from '../lib/figura';
import { colores } from '../theme';

const puntos = (lista) => lista.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

export default function Figura({ pose, activa = true, tamano = 220, velocidad = 1 }) {
  const [ms, setMs] = useState(0);
  const inicio = useRef(null);
  const acumulado = useRef(0);

  // Al cambiar de ejercicio se vuelve a empezar desde el primer fotograma.
  useEffect(() => {
    acumulado.current = 0;
    inicio.current = null;
    setMs(0);
  }, [pose]);

  useEffect(() => {
    if (!activa) {
      inicio.current = null;
      return undefined;
    }
    let id;
    const paso = (ahora) => {
      if (inicio.current == null) inicio.current = ahora - acumulado.current / velocidad;
      acumulado.current = (ahora - inicio.current) * velocidad;
      setMs(acumulado.current);
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [activa, velocidad, pose]);

  const j = figuraEnTiempo(pose, ms);
  const trazo = { fill: 'none', strokeWidth: 3.2, strokeLinecap: 'round', strokeLinejoin: 'round' };

  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 100 100" accessibilityLabel={`Animación del ejercicio ${pose}`}>
      <Line x1="0" y1={SUELO_Y} x2="100" y2={SUELO_Y} stroke={colores.borde} strokeWidth="1" />
      <Polyline points={puntos([j.neck, j.eB, j.hB])} stroke="#B91C1C" opacity={0.9} {...trazo} />
      <Polyline points={puntos([j.hip, j.kB, j.fB])} stroke="#B91C1C" opacity={0.9} {...trazo} />
      <Polyline points={puntos([j.hip, j.neck])} stroke={colores.acento} {...trazo} />
      <Polyline points={puntos([j.neck, j.eF, j.hF])} stroke={colores.ok} {...trazo} />
      <Polyline points={puntos([j.hip, j.kF, j.fF])} stroke={colores.ok} {...trazo} />
      <Circle cx={j.head[0]} cy={j.head[1]} r="5.5" fill={colores.texto} />
    </Svg>
  );
}
