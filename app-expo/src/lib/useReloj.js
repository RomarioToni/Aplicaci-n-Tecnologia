// Cronómetro basado en Date.now (no se desvía aunque el móvil limite los temporizadores).
import { useCallback, useEffect, useRef, useState } from 'react';

// Devuelve los segundos transcurridos (con decimales) y una función para ponerlo a cero.
export function useReloj(activo) {
  const [seg, setSeg] = useState(0);
  const acumulado = useRef(0);
  const desde = useRef(null);

  useEffect(() => {
    if (!activo) return undefined;
    desde.current = Date.now();
    const id = setInterval(() => {
      setSeg(acumulado.current + (Date.now() - desde.current) / 1000);
    }, 200);
    return () => {
      clearInterval(id);
      acumulado.current += (Date.now() - desde.current) / 1000;
    };
  }, [activo]);

  const reiniciar = useCallback(() => {
    acumulado.current = 0;
    desde.current = Date.now();
    setSeg(0);
  }, []);

  return [seg, reiniciar];
}

export const formatoTiempo = (s) => {
  const t = Math.max(0, Math.ceil(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};
