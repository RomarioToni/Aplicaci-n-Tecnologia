// Todas las consultas a Supabase en un solo sitio. Las pantallas no hablan con la base de datos directamente.
import { supabase } from './supabase';

const o = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};

// ---------- Catálogo ----------
// En la app el "id" de un ejercicio es su clave de animación (pose); el uuid de la base de datos va en "uuid".
export async function cargarCatalogo() {
  const filas = o(
    await supabase
      .from('ejercicio')
      .select('id, pose, nombre, zona_corporal, fase, dificultad, isometrico, contraindicado_si, explicacion, consejos, material')
  );
  return filas
    .filter((e) => e.pose)
    .map((e) => ({ ...e, uuid: e.id, id: e.pose, contraindicado_si: e.contraindicado_si || [] }));
}

// ---------- Perfil ----------
export async function cargarPerfil(usuarioId) {
  return o(
    await supabase
      .from('usuario')
      .select('nombre, fecha_nacimiento, peso_kg, altura_cm, nivel, dias_entreno')
      .eq('id', usuarioId)
      .maybeSingle()
  );
}

export async function guardarDias(usuarioId, dias) {
  o(await supabase.from('usuario').update({ dias_entreno: dias }).eq('id', usuarioId));
}

// ---------- Test de preguntas ----------
export async function guardarTestPreguntas(usuarioId, respuestas) {
  const test = o(await supabase.from('test_preguntas').insert({ usuario_id: usuarioId }).select('id').single());
  o(
    await supabase.from('respuesta_test').insert(
      respuestas.map((r, i) => ({
        test_preguntas_id: test.id,
        numero_pregunta: i + 1,
        pregunta: r.pregunta,
        respuesta: r.respuesta,
      }))
    )
  );
}

// Devuelve { id_pregunta: 'respuesta' } del último test, o null si no hay.
export async function cargarUltimasRespuestas(usuarioId, preguntas) {
  const test = o(
    await supabase
      .from('test_preguntas')
      .select('id')
      .eq('usuario_id', usuarioId)
      .order('fecha', { ascending: false })
      .limit(1)
      .maybeSingle()
  );
  if (!test) return null;
  const filas = o(
    await supabase.from('respuesta_test').select('numero_pregunta, respuesta').eq('test_preguntas_id', test.id)
  );
  const salida = {};
  for (const f of filas) {
    const p = preguntas[f.numero_pregunta - 1];
    if (p) salida[p.id] = f.respuesta;
  }
  return salida;
}

// ---------- Test de condición física ----------
// resultados: [{ uuid, valor, puntos }]
export async function guardarTestFisico(usuarioId, resultados, nivel, objetivo) {
  const media = resultados.reduce((a, r) => a + r.puntos, 0) / Math.max(1, resultados.length);
  const test = o(
    await supabase
      .from('test_condicion_fisica')
      .insert({
        usuario_id: usuarioId,
        puntuacion: Math.round(media * 100) / 100,
        resultado: `Nivel ${nivel}`,
        estado: 'completado',
      })
      .select('id')
      .single()
  );
  o(
    await supabase.from('ejercicio_test').insert(
      resultados.map((r) => ({
        test_condicion_fisica_id: test.id,
        ejercicio_id: r.uuid,
        puntuacion: r.valor,
        puntos: r.puntos,
      }))
    )
  );
  const camino = o(
    await supabase
      .from('camino_enfoque')
      .insert({ usuario_id: usuarioId, nivel: String(nivel), objetivo })
      .select('id')
      .single()
  );
  o(await supabase.from('usuario').update({ nivel: String(nivel) }).eq('id', usuarioId));
  return camino.id;
}

export async function ultimoCamino(usuarioId) {
  return o(
    await supabase
      .from('camino_enfoque')
      .select('id, nivel, objetivo')
      .eq('usuario_id', usuarioId)
      .order('fecha_inicio', { ascending: false })
      .order('id', { ascending: false })
      .limit(1)
      .maybeSingle()
  );
}

// ---------- Plan semanal ----------
export async function guardarPlan(usuarioId, caminoId, plan, catalogo) {
  const uuidDe = new Map(catalogo.map((e) => [e.id, e.uuid]));
  const cab = o(
    await supabase
      .from('plan_semanal')
      .insert({
        usuario_id: usuarioId,
        camino_enfoque_id: caminoId,
        fecha_inicio: plan.fecha_inicio,
        fecha_final: plan.fecha_final,
      })
      .select('id')
      .single()
  );
  for (const s of plan.sesiones) {
    const ses = o(
      await supabase
        .from('sesion')
        .insert({
          plan_semanal_id: cab.id,
          objetivo: s.objetivo,
          duracion_min: s.duracion_min,
          fecha_programada: s.fecha_programada,
        })
        .select('id')
        .single()
    );
    o(
      await supabase.from('tarea').insert(
        s.tareas.map((t) => ({
          sesion_id: ses.id,
          ejercicio_id: uuidDe.get(t.ejercicio_id),
          orden: t.orden,
          series: t.series,
          repeticiones: t.repeticiones,
          nivel_dificultad: t.nivel_dificultad,
          duracion_seg: t.duracion_seg,
          descanso_seg: t.descanso_seg,
        }))
      )
    );
  }
  return cab.id;
}

// Último plan con sus sesiones, tareas (con datos del ejercicio) y valoraciones.
export async function cargarPlanActual(usuarioId) {
  const plan = o(
    await supabase
      .from('plan_semanal')
      .select(
        `id, fecha_inicio, fecha_final, camino_enfoque_id,
         sesion ( id, objetivo, duracion_min, fecha_programada, fecha_final,
           valoracion_sesion ( sensacion ),
           tarea ( id, orden, series, repeticiones, nivel_dificultad, duracion_seg, descanso_seg, completada, valoracion,
             ejercicio ( pose, nombre, zona_corporal, fase, isometrico, explicacion, consejos, material ) ) ),
         cuestionario_semanal ( id )`
      )
      .eq('usuario_id', usuarioId)
      .order('fecha_inicio', { ascending: false })
      .order('creado_en', { ascending: false })
      .limit(1)
      .maybeSingle()
  );
  if (!plan) return null;
  const sesiones = (plan.sesion || [])
    .map((s) => ({
      id: s.id,
      objetivo: s.objetivo,
      duracion_min: s.duracion_min,
      fecha_programada: s.fecha_programada,
      terminada: !!s.fecha_final,
      sensacion: s.valoracion_sesion?.[0]?.sensacion ?? s.valoracion_sesion?.sensacion ?? null,
      tareas: (s.tarea || [])
        .map((t) => ({
          id: t.id,
          orden: t.orden,
          series: t.series,
          repeticiones: t.repeticiones,
          nivel_dificultad: t.nivel_dificultad,
          duracion_seg: t.duracion_seg,
          descanso_seg: t.descanso_seg,
          completada: t.completada,
          valoracion: t.valoracion,
          ejercicio_id: t.ejercicio?.pose,
          nombre: t.ejercicio?.nombre,
          zona_corporal: t.ejercicio?.zona_corporal,
          fase: t.ejercicio?.fase,
          isometrico: t.ejercicio?.isometrico,
          explicacion: t.ejercicio?.explicacion,
          consejos: t.ejercicio?.consejos,
          material: t.ejercicio?.material,
        }))
        .sort((a, b) => a.orden - b.orden),
    }))
    .sort((a, b) => (a.fecha_programada || '').localeCompare(b.fecha_programada || ''));
  return {
    id: plan.id,
    fecha_inicio: plan.fecha_inicio,
    fecha_final: plan.fecha_final,
    camino_enfoque_id: plan.camino_enfoque_id,
    cuestionarioHecho: Array.isArray(plan.cuestionario_semanal)
      ? plan.cuestionario_semanal.length > 0
      : !!plan.cuestionario_semanal,
    sesiones,
  };
}

// ---------- Fin de sesión ----------
// tareasIds: todas las tareas de la sesión; valoraciones: { tareaId: 1|2|3 } (solo las valoradas)
export async function guardarFinDeSesion(sesionId, tareasIds, valoraciones, sensacion) {
  o(await supabase.from('tarea').update({ completada: true }).in('id', tareasIds));
  for (const [tareaId, valoracion] of Object.entries(valoraciones)) {
    o(await supabase.from('tarea').update({ valoracion }).eq('id', tareaId));
  }
  o(
    await supabase
      .from('valoracion_sesion')
      .upsert({ sesion_id: sesionId, sensacion }, { onConflict: 'sesion_id' })
  );
  o(await supabase.from('sesion').update({ fecha_final: new Date().toISOString() }).eq('id', sesionId));
}

// ---------- Fin de semana ----------
export async function guardarCuestionarioSemanal(planId, { leParecioBien, notaCambios, cambiariaAlgo }) {
  o(
    await supabase.from('cuestionario_semanal').upsert(
      {
        plan_semanal_id: planId,
        le_parecio_bien: leParecioBien,
        nota_cambios: notaCambios,
        cambiaria_algo: cambiariaAlgo || null,
      },
      { onConflict: 'plan_semanal_id' }
    )
  );
}
