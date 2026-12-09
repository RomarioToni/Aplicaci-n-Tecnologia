// Test de preguntas (orienta el camino/enfoque) y test de condición física.

export const PREGUNTAS = [
  {
    id: 'frecuencia',
    texto: '¿Con qué frecuencia haces deporte?',
    opciones: ['Nunca o casi nunca', '1 o 2 días a la semana', '3 o 4 días a la semana', 'Toda la semana'],
  },
  {
    id: 'objetivo',
    texto: '¿Cuál es tu objetivo principal?',
    opciones: ['Perder peso', 'Ganar fuerza', 'Tonificar', 'Mejorar la resistencia', 'Moverme más'],
  },
  {
    id: 'tiempo',
    texto: '¿Cuánto tiempo tienes por sesión?',
    opciones: ['15 minutos', '30 minutos', '45 minutos', '60 minutos'],
  },
  {
    id: 'molestias',
    texto: '¿Tienes alguna molestia o lesión?',
    ayuda: 'Puedes marcar varias. Evitaremos los ejercicios que no te convienen.',
    opciones: ['Ninguna', 'Espalda', 'Rodillas', 'Hombros'],
    multiple: true,
    exclusiva: 'Ninguna',
  },
  {
    id: 'experiencia',
    texto: '¿Cuánto tiempo llevas entrenando de forma regular?',
    opciones: ['Nunca he entrenado', 'Menos de 3 meses', 'De 3 a 12 meses', 'Más de un año'],
  },
];

// pose = clave del ejercicio en el catálogo.
// modo 'repeticiones': cuenta las repeticiones en 60 s. modo 'tiempo': cuánto aguanta (máx. 90 s).
// umbrales = [mínimo para 2 puntos, mínimo para 3 puntos]
export const TEST_FISICO = [
  { pose: 'sentadilla', modo: 'repeticiones', segundos: 60, umbrales: [20, 35], unidad: 'repeticiones' },
  { pose: 'flexiones', modo: 'repeticiones', segundos: 60, umbrales: [8, 20], unidad: 'repeticiones' },
  { pose: 'plancha', modo: 'tiempo', segundos: 90, umbrales: [30, 60], unidad: 'segundos' },
  { pose: 'crunch', modo: 'repeticiones', segundos: 60, umbrales: [15, 30], unidad: 'repeticiones' },
];

export const NOMBRE_DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
export const INICIAL_DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
