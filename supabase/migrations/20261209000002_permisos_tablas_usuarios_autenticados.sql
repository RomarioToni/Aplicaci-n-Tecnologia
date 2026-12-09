-- Las políticas RLS solo filtran filas: antes hay que dar permiso sobre la tabla.
-- Se quita todo a anon y a authenticated y se da solo lo necesario.
-- Ya aplicada en el proyecto de Supabase; se guarda aquí como copia para el repositorio.
revoke all on all tables in schema public from anon, authenticated;

-- Catálogo: solo lectura
grant select on public.ejercicio to authenticated;

-- Datos propios del usuario (las políticas RLS limitan a las filas de cada persona)
grant select, insert, update, delete on
  public.usuario, public.camino_enfoque, public.plan_semanal, public.sesion, public.tarea,
  public.test_condicion_fisica, public.ejercicio_test, public.test_preguntas, public.respuesta_test,
  public.valoracion_sesion, public.cuestionario_semanal
to authenticated;
