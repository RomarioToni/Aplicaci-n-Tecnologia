// Lógica del plan semanal. Funciones puras (sin red ni React) para poder probarlas.
import { PREGUNTAS } from '../data/cuestionario';

export const NIVELES = ['', 'Principiante', 'Intermedio', 'Avanzado'];

// ---------- Fechas (0 = lunes ... 6 = domingo) ----------
export const fechaISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const desdeISO = (s) => {
  const [a, m, d] = s.split('-').map(Number);
  return new Date(a, m - 1, d);
};
export const diaSemana = (d) => (d.getDay() + 6) % 7;
const sumaDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

// ---------- Niveles y respuestas ----------
export const puntosDe = (valor, [medio, alto]) => (valor >= alto ? 3 : valor >= medio ? 2 : 1);

export function nivelDeTest(puntos) {
  if (!puntos.length) return 1;
  const media = puntos.reduce((a, b) => a + b, 0) / puntos.length;
  return media < 1.67 ? 1 : media < 2.34 ? 2 : 3;
}

// Lo que cuenta el usuario sobre su experiencia (preguntas 1 y 5) sirve de freno de seguridad:
// el nivel final nunca supera en más de uno al declarado.
export function nivelDeclarado(indiceFrecuencia, indiceExperiencia) {
  const suma = indiceFrecuencia + indiceExperiencia;
  return suma <= 2 ? 1 : suma <= 4 ? 2 : 3;
}
export const nivelFinal = (test, declarado) => Math.min(test, declarado + 1);

export const indiceDeRespuesta = (idPregunta, texto) => {
  const p = PREGUNTAS.find((x) => x.id === idPregunta);
  return Math.max(0, p ? p.opciones.indexOf(texto) : 0);
};

export const molestiasDe = (texto = '') =>
  ['espalda', 'rodillas', 'hombros'].filter((m) => texto.toLowerCase().includes(m));

export const minutosDe = (texto = '') => parseInt(texto, 10) || 30;

// ---------- Pasos de una sesión ----------
// Cada tarea = N series de trabajo con descanso entre series y antes del siguiente ejercicio.
export function pasosDeSesion(tareas) {
  const pasos = [];
  tareas.forEach((t, i) => {
    for (let s = 1; s <= t.series; s++) {
      pasos.push({ tipo: 'trabajo', tareaIdx: i, serie: s, series: t.series, seg: t.duracion_seg });
      const ultimaSerie = s === t.series;
      const ultimaTarea = i === tareas.length - 1;
      if (!(ultimaSerie && ultimaTarea) && t.descanso_seg > 0) {
        pasos.push({
          tipo: 'descanso',
          tareaIdx: ultimaSerie ? i + 1 : i,
          seg: t.descanso_seg,
          nuevoEjercicio: ultimaSerie,
        });
      }
    }
  });
  return pasos;
}

export const estimarSegundos = (tareas) => pasosDeSesion(tareas).reduce((a, p) => a + p.seg, 0);

// De las respuestas del test de preguntas a lo que necesita generarPlan.
export function parametrosDe(respuestas = {}) {
  return {
    objetivo: respuestas.objetivo || 'Tonificar',
    minutos: minutosDe(respuestas.tiempo),
    molestias: molestiasDe(respuestas.molestias),
    declarado: nivelDeclarado(
      indiceDeRespuesta('frecuencia', respuestas.frecuencia),
      indiceDeRespuesta('experiencia', respuestas.experiencia)
    ),
  };
}

// ---------- Generación del plan ----------
const DURACION = [0, 35, 40, 45];
const DESCANSO = [0, 30, 25, 20];
const MAX_SERIES = [0, 4, 5, 6];
const EJERCICIOS_POR_MINUTOS = { 15: 3, 30: 5, 45: 7, 60: 8 };

const AJUSTE_OBJETIVO = {
  'Perder peso': { durMas: 5, descMenos: 5 },
  'Ganar fuerza': { seriesMas: 1 },
  'Mejorar la resistencia': { durMas: 10 },
  Tonificar: {},
  'Moverme más': { descMenos: 5 },
};

const limitar = (v, min, max) => Math.max(min, Math.min(max, v));

const tomaCiclico = (lista, n, inicio) => {
  if (lista.length <= n) return lista;
  return Array.from({ length: n }, (_, i) => lista[(inicio + i) % lista.length]);
};

const objetivoDeSesion = (principales) => {
  const zonas = [];
  for (const e of principales) if (!zonas.includes(e.zona_corporal)) zonas.push(e.zona_corporal);
  return zonas.slice(0, 2).join(' + ');
};

export function generarPlan({
  nivel,
  molestias = [],
  minutos = 30,
  dias,
  objetivo = 'Tonificar',
  catalogo,
  hoy = new Date(),
  refuerzos = [],
  progresion = 0,
}) {
  const diasElegidos = dias && dias.length ? [...dias].sort((a, b) => a - b) : [0, 2, 4];
  const permitidos = catalogo.filter(
    (e) => !(e.contraindicado_si || []).some((c) => molestias.includes(c))
  );
  const porFase = (fase) => permitidos.filter((e) => e.fase === fase);
  const cercania = (e) => Math.abs(e.dificultad - nivel);
  const ordenados = (lista) =>
    [...lista].sort((a, b) => cercania(a) - cercania(b) || a.nombre.localeCompare(b.nombre, 'es'));

  const ajuste = AJUSTE_OBJETIVO[objetivo] || {};
  const dur = limitar(DURACION[nivel] + (ajuste.durMas || 0) + 5 * progresion, 20, 70);
  const desc = limitar(DESCANSO[nivel] - (ajuste.descMenos || 0), 10, 45);
  const maxSeries = MAX_SERIES[nivel];

  const calentamiento = porFase('calentamiento');
  const principal = ordenados(porFase('principal'));
  const vueltaCalma = porFase('vuelta_calma');

  const nCal = Math.min(calentamiento.length, minutos >= 45 ? 3 : 2);
  const nVuelta = Math.min(vueltaCalma.length, minutos <= 15 ? 1 : 2);
  const nPrincipal = Math.min(principal.length, EJERCICIOS_POR_MINUTOS[minutos] || 5);

  const sesiones = [];
  const hoySinHora = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  let numeroSesion = 0;

  for (let i = 0; i < 7; i++) {
    const dia = sumaDias(hoySinHora, i);
    if (!diasElegidos.includes(diaSemana(dia))) continue;

    const k = numeroSesion++;
    const cal = tomaCiclico(calentamiento, nCal, k);
    const vuelta = tomaCiclico(vueltaCalma, nVuelta, k);
    const ppal = tomaCiclico(principal, nPrincipal, k * Math.max(1, Math.floor(nPrincipal / 2)));

    const extra = (e, fase) => ({
      ejercicio_id: e.id,
      series: 1,
      repeticiones: null,
      nivel_dificultad: fase,
      duracion_seg: 40,
      descanso_seg: 10,
    });
    const segCalma = (nCal + nVuelta) * (40 + 10);
    const presupuesto = Math.max(0, minutos * 60 - segCalma);
    const porEjercicio = ppal.length ? presupuesto / ppal.length : 0;
    const seriesIniciales = limitar(
      Math.round((porEjercicio + desc) / (dur + desc)) + (ajuste.seriesMas || 0) + progresion,
      2,
      maxSeries
    );

    const refuerzosSesion = refuerzos
      .map((id) => permitidos.find((e) => e.id === id && e.fase === 'principal'))
      .filter(Boolean)
      .slice(0, 2)
      .map((e) => ({
        ejercicio_id: e.id,
        series: 1,
        repeticiones: e.isometrico ? null : 10,
        nivel_dificultad: 'refuerzo',
        duracion_seg: 30,
        descanso_seg: 20,
      }));

    const construir = (series) =>
      [
        ...cal.map((e) => extra(e, 'calentamiento')),
        ...ppal.map((e) => ({
          ejercicio_id: e.id,
          series,
          repeticiones: e.isometrico ? null : Math.round(dur / 3),
          nivel_dificultad: 'normal',
          duracion_seg: dur,
          descanso_seg: desc,
        })),
        ...refuerzosSesion,
        ...vuelta.map((e) => extra(e, 'vuelta_calma')),
      ].map((t, idx) => ({ ...t, orden: idx + 1 }));

    // Si el total real se pasa de los minutos pedidos, se quitan series (mínimo 2).
    let series = seriesIniciales;
    let tareas = construir(series);
    while (series > 2 && estimarSegundos(tareas) > minutos * 60) {
      series -= 1;
      tareas = construir(series);
    }

    sesiones.push({
      fecha_programada: fechaISO(dia),
      objetivo: objetivoDeSesion(ppal),
      duracion_min: Math.max(1, Math.round(estimarSegundos(tareas) / 60)),
      tareas,
    });
  }

  return { fecha_inicio: fechaISO(hoySinHora), fecha_final: fechaISO(sumaDias(hoySinHora, 6)), sesiones };
}

// ---------- Resumen y adaptación semanal ----------
// tareas: [{ ejercicio_id, nombre, fase, valoracion (1 mal, 2 regular, 3 bien) }]
export function resumenDeSemana(tareas) {
  const porEjercicio = new Map();
  for (const t of tareas) {
    if (t.valoracion == null || t.fase !== 'principal') continue;
    const e = porEjercicio.get(t.ejercicio_id) || { ejercicio_id: t.ejercicio_id, nombre: t.nombre, suma: 0, n: 0 };
    e.suma += t.valoracion;
    e.n += 1;
    porEjercicio.set(t.ejercicio_id, e);
  }
  const lista = [...porEjercicio.values()]
    .map((e) => ({ ejercicio_id: e.ejercicio_id, nombre: e.nombre, media: e.suma / e.n }))
    .sort((a, b) => b.media - a.media || a.nombre.localeCompare(b.nombre, 'es'));

  const total = lista.reduce((a, e) => a + e.media, 0);
  const mediaGlobal = lista.length ? total / lista.length : 0;

  return {
    ejercicios: lista,
    mejores: lista.filter((e) => e.media >= 2.5).slice(0, 3),
    peores: lista.filter((e) => e.media <= 1.7).slice(-2).reverse(),
    mediaGlobal,
    progresion: !lista.length ? 0 : mediaGlobal >= 2.5 ? 1 : mediaGlobal <= 1.6 ? -1 : 0,
  };
}

// ---------- Estado del plan para la pantalla de inicio ----------
// La próxima sesión es la primera sin terminar (por fecha). Se puede adelantar aunque no sea hoy.
export const proximaSesion = (plan) => (plan?.sesiones || []).find((s) => !s.terminada) || null;

// La semana está cerrada cuando ya se han hecho todas las sesiones o ha pasado la fecha final.
export const semanaTerminada = (plan, hoyISO) =>
  !!plan &&
  plan.sesiones.length > 0 &&
  (plan.sesiones.every((s) => s.terminada) || hoyISO > plan.fecha_final);

// Los 7 días del plan con su estado, para la tira visual de la semana.
export function diasDelPlan(plan, hoyISO) {
  const inicio = desdeISO(plan.fecha_inicio);
  return Array.from({ length: 7 }, (_, i) => {
    const d = sumaDias(inicio, i);
    const iso = fechaISO(d);
    const ses = plan.sesiones.find((s) => s.fecha_programada === iso);
    return {
      iso,
      dia: diaSemana(d),
      numero: d.getDate(),
      hoy: iso === hoyISO,
      estado: !ses ? 'descanso' : ses.terminada ? 'hecha' : iso < hoyISO ? 'perdida' : 'pendiente',
    };
  });
}
