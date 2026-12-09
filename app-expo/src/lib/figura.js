// Muñeco animado: esqueleto 2D con cinemática directa.
// Ángulos en grados: 0 = hacia abajo, 90 = hacia la derecha, 180 = hacia arriba, -90 = hacia la izquierda.
// Cada ejercicio es una secuencia de posturas; la última repite la primera para que el bucle sea continuo.
// Este archivo no depende de React: se usa igual en la app y en las pruebas.

const ESCALA = 0.92; // para que quepa con los brazos sobre la cabeza
export const LONGITUD = {
  torso: 28 * ESCALA,
  cabeza: 9 * ESCALA,
  brazoSup: 13 * ESCALA,
  brazoInf: 12 * ESCALA,
  muslo: 19 * ESCALA,
  pierna: 19 * ESCALA,
};

const SUELO = 88;

const rad = (g) => (g * Math.PI) / 180;
const dir = (g) => [Math.sin(rad(g)), Math.cos(rad(g))];
const avanza = (p, g, l) => {
  const d = dir(g);
  return [p[0] + d[0] * l, p[1] + d[1] * l];
};

const DE_PIE = { t: 180, h: 180, aF: [8, 6], aB: [-6, -4], lF: [0, 0], lB: [-4, -3] };
const P = (cambios) => ({ ...DE_PIE, ...cambios });

// t = tronco (cadera -> cuello), h = cabeza, aF/aB = brazo cercano/lejano [brazo, antebrazo],
// lF/lB = pierna cercana/lejana [muslo, pierna], dy = elevación extra (saltos, talones).
export const POSES = {
  circulos_brazos: {
    periodo: 3200,
    ancla: { x: 50, junta: 'fF' },
    frames: [0, 90, 180, 270, 360].map((a) => P({ aF: [a, a], aB: [a - 30, a - 30] })),
  },
  marcha: {
    periodo: 2000,
    ancla: { x: 50, junta: 'hip' },
    frames: [
      P({}),
      P({ lF: [85, -5], aF: [-30, -20], aB: [40, 50] }),
      P({}),
      P({ lB: [85, -5], aF: [40, 50], aB: [-30, -20] }),
      P({}),
    ],
  },
  talones: {
    periodo: 2400,
    ancla: { x: 50, junta: 'fF' },
    frames: [P({}), P({ dy: -6 }), P({})],
  },
  sentadilla: {
    periodo: 3000,
    ancla: { x: 48, junta: 'fF' },
    frames: [
      P({ aF: [10, 20], aB: [5, 15], lB: [-3, -3] }),
      P({ t: 145, h: 160, aF: [85, 90], aB: [80, 88], lF: [70, -10], lB: [68, -12] }),
      P({ aF: [10, 20], aB: [5, 15], lB: [-3, -3] }),
    ],
  },
  flexiones: {
    periodo: 3200,
    ancla: { x: 12, junta: 'fF' },
    frames: [
      { t: 112, h: 122, aF: [0, 0], aB: [-4, -4], lF: [-68, -68], lB: [-68, -68] },
      { t: 97, h: 108, aF: [-100, 40], aB: [-95, 35], lF: [-83, -83], lB: [-83, -83] },
      { t: 112, h: 122, aF: [0, 0], aB: [-4, -4], lF: [-68, -68], lB: [-68, -68] },
    ],
  },
  plancha: {
    periodo: 3000,
    ancla: { x: 12, junta: 'fF' },
    frames: [
      { t: 101, h: 112, aF: [0, 90], aB: [-3, 90], lF: [-79, -79], lB: [-79, -79] },
      { t: 103, h: 114, aF: [0, 90], aB: [-3, 90], lF: [-77, -77], lB: [-77, -77] },
      { t: 101, h: 112, aF: [0, 90], aB: [-3, 90], lF: [-79, -79], lB: [-79, -79] },
    ],
  },
  puente: {
    periodo: 3200,
    ancla: { x: 70, junta: 'fF' },
    frames: [
      { t: -90, h: -95, aF: [90, 90], aB: [85, 88], lF: [135, -5], lB: [132, -8] },
      { t: -45, h: -90, aF: [90, 90], aB: [88, 88], lF: [70, 0], lB: [68, 2] },
      { t: -90, h: -95, aF: [90, 90], aB: [85, 88], lF: [135, -5], lB: [132, -8] },
    ],
  },
  crunch: {
    periodo: 2600,
    ancla: { x: 70, junta: 'fF' },
    frames: [
      { t: -90, h: -95, aF: [95, 95], aB: [92, 92], lF: [135, -5], lB: [132, -8] },
      { t: -125, h: -140, aF: [100, 100], aB: [98, 98], lF: [135, -5], lB: [132, -8] },
      { t: -90, h: -95, aF: [95, 95], aB: [92, 92], lF: [135, -5], lB: [132, -8] },
    ],
  },
  zancada: {
    periodo: 3200,
    ancla: { x: 62, junta: 'fF' },
    frames: [
      P({ aF: [10, 5], aB: [5, 0], lB: [-3, -3] }),
      P({ aF: [15, 10], aB: [10, 5], lF: [75, -15], lB: [-38, -100] }),
      P({ aF: [10, 5], aB: [5, 0], lB: [-3, -3] }),
    ],
  },
  birddog: {
    periodo: 4800,
    ancla: { x: 40, junta: 'hip' },
    frames: (() => {
      const base = { t: 102, h: 100, aF: [0, 0], aB: [-4, -3], lF: [0, -90], lB: [-3, -90] };
      return [
        base,
        { ...base, aF: [90, 90], lB: [-90, -90] },
        base,
        { ...base, aB: [90, 90], lF: [-90, -90] },
        base,
      ];
    })(),
  },
  deadbug: {
    periodo: 5200,
    ancla: { x: 57, junta: 'hip' },
    frames: (() => {
      const base = { t: -90, h: -95, aF: [180, 180], aB: [178, 178], lF: [180, 90], lB: [178, 92] };
      return [
        base,
        { ...base, aF: [-95, -95], lB: [100, 92] },
        base,
        { ...base, aB: [-95, -95], lF: [100, 92] },
        base,
      ];
    })(),
  },
  jumping_jacks: {
    periodo: 1400,
    ancla: { x: 50, junta: 'hip' },
    frames: [
      P({ aF: [15, 12], aB: [-15, -12], lF: [3, 3], lB: [-3, -3] }),
      P({ aF: [155, 160], aB: [-155, -160], lF: [25, 25], lB: [-25, -25], dy: -5 }),
      P({ aF: [15, 12], aB: [-15, -12], lF: [3, 3], lB: [-3, -3] }),
    ],
  },
  estira_cuadriceps: {
    periodo: 3600,
    ancla: { x: 50, junta: 'fF' },
    frames: [P({}), P({ lB: [-5, -150], aB: [-10, -20] }), P({})],
  },
  nino: {
    periodo: 4200,
    ancla: { x: 30, junta: 'fF' },
    frames: [
      { t: 180, h: 180, aF: [0, 0], aB: [-3, -3], lF: [0, -90], lB: [-2, -90] },
      { t: 95, h: 70, aF: [61, 61], aB: [58, 58], lF: [60, -90], lB: [58, -90] },
      { t: 180, h: 180, aF: [0, 0], aB: [-3, -3], lF: [0, -90], lB: [-2, -90] },
    ],
  },
  respiracion: {
    periodo: 4000,
    ancla: { x: 50, junta: 'hip' },
    frames: [
      P({ aF: [20, 15], aB: [-20, -15] }),
      P({ aF: [165, 170], aB: [-165, -170] }),
      P({ aF: [20, 15], aB: [-20, -15] }),
    ],
  },
};

export const CLAVES_POSE = Object.keys(POSES);

const suave = (u) => (1 - Math.cos(Math.PI * u)) / 2;
const mezcla = (a, b, u) => a + (b - a) * u;
const mezclaPar = (a, b, u) => [mezcla(a[0], b[0], u), mezcla(a[1], b[1], u)];

export function mezclarPosturas(a, b, u) {
  return {
    t: mezcla(a.t, b.t, u),
    h: mezcla(a.h, b.h, u),
    aF: mezclaPar(a.aF, b.aF, u),
    aB: mezclaPar(a.aB, b.aB, u),
    lF: mezclaPar(a.lF, b.lF, u),
    lB: mezclaPar(a.lB, b.lB, u),
    dy: mezcla(a.dy || 0, b.dy || 0, u),
  };
}

// Postura de un ejercicio en el instante ms (el bucle se repite solo).
export function posturaEnTiempo(clave, ms) {
  const def = POSES[clave] || POSES.respiracion;
  const tramos = def.frames.length - 1;
  const fase = (((ms % def.periodo) + def.periodo) % def.periodo) / def.periodo;
  const pos = fase * tramos;
  const i = Math.min(Math.floor(pos), tramos - 1);
  return mezclarPosturas(def.frames[i], def.frames[i + 1], suave(pos - i));
}

// Posición de las juntas con la cadera en (0, 0).
export function juntasDePostura(p) {
  const L = LONGITUD;
  const hip = [0, 0];
  const neck = avanza(hip, p.t, L.torso);
  const head = avanza(neck, p.h, L.cabeza);
  const eF = avanza(neck, p.aF[0], L.brazoSup);
  const hF = avanza(eF, p.aF[1], L.brazoInf);
  const eB = avanza(neck, p.aB[0], L.brazoSup);
  const hB = avanza(eB, p.aB[1], L.brazoInf);
  const kF = avanza(hip, p.lF[0], L.muslo);
  const fF = avanza(kF, p.lF[1], L.pierna);
  const kB = avanza(hip, p.lB[0], L.muslo);
  const fB = avanza(kB, p.lB[1], L.pierna);
  return { head, neck, hip, eF, hF, eB, hB, kF, fF, kB, fB };
}

// Juntas ya colocadas en el lienzo de 100 x 100: el punto más bajo toca el suelo
// y la junta de anclaje queda fija en horizontal.
export function figuraEnTiempo(clave, ms) {
  const def = POSES[clave] || POSES.respiracion;
  const p = posturaEnTiempo(clave, ms);
  const j = juntasDePostura(p);
  const bajo = Math.max(...Object.values(j).map((pt) => pt[1]));
  const dx = def.ancla.x - j[def.ancla.junta][0];
  const dy = SUELO - bajo + (p.dy || 0);
  const colocadas = {};
  for (const [nombre, pt] of Object.entries(j)) colocadas[nombre] = [pt[0] + dx, pt[1] + dy];
  return colocadas;
}

export const SUELO_Y = SUELO + 2;
