-- =====================================================================
-- Aplicación Tecnología - Esquema inicial (Supabase / PostgreSQL)
-- Generado a partir de docs/modelo.json con los ajustes acordados:
--   * El usuario usa el id de Supabase Auth (el correo es un dato, no la clave).
--   * Relación USUARIO -> TEST PREGUNTAS solo con clave foránea en el test.
--   * TAREA ya no repite el nombre del ejercicio (se obtiene de EJERCICIO).
--   * PLAN SEMANAL apunta a CAMINO ENFOQUE con clave foránea.
--   * TEST PREGUNTAS pasa de columnas Pregunta1..5 a una fila por respuesta.
--   * EJERCICIOS TEST tiene id propio (el mismo ejercicio aparece en muchos tests).
--   * Añadidos (no estaban en el modelo): peso y altura del usuario,
--     valoración de sesión, valoración por tarea y cuestionario semanal.
-- Ejecutar en Supabase: SQL Editor -> pegar -> Run.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- USUARIO (perfil ligado a auth.users)
-- ---------------------------------------------------------------------
create table public.usuario (
  id               uuid primary key references auth.users (id) on delete cascade,
  nombre           text not null,
  correo           text not null unique,
  fecha_nacimiento date,
  genero           text,                                   -- opcional
  peso_kg          numeric(5,2) check (peso_kg is null or peso_kg > 0),
  altura_cm        numeric(5,1) check (altura_cm is null or altura_cm > 0),
  nivel            text,
  fecha_registro   timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- EJERCICIO (catálogo)
-- ---------------------------------------------------------------------
create table public.ejercicio (
  id            uuid primary key default gen_random_uuid(),
  nombre        text not null,
  enlace_video  text,
  zona_corporal text,
  explicacion   text,
  consejos      text,
  material      text
);

-- ---------------------------------------------------------------------
-- CAMINO ENFOQUE
-- ---------------------------------------------------------------------
create table public.camino_enfoque (
  id           uuid primary key default gen_random_uuid(),
  usuario_id   uuid not null references public.usuario (id) on delete cascade,
  nivel        text,
  fecha_inicio date not null default current_date,
  fecha_final  date,
  check (fecha_final is null or fecha_final >= fecha_inicio)
);

-- ---------------------------------------------------------------------
-- PLAN SEMANAL
-- ---------------------------------------------------------------------
create table public.plan_semanal (
  id                 uuid primary key default gen_random_uuid(),
  usuario_id         uuid not null references public.usuario (id) on delete cascade,
  camino_enfoque_id  uuid references public.camino_enfoque (id) on delete set null,
  fecha_inicio       date not null,
  fecha_final        date not null,
  hora               time,
  check (fecha_final >= fecha_inicio)
);

-- ---------------------------------------------------------------------
-- SESIÓN
-- ---------------------------------------------------------------------
create table public.sesion (
  id               uuid primary key default gen_random_uuid(),
  plan_semanal_id  uuid not null references public.plan_semanal (id) on delete cascade,
  objetivo         text,
  duracion_min     integer check (duracion_min is null or duracion_min > 0),
  hora             time,
  fecha_inicio     timestamptz,
  fecha_final      timestamptz,
  check (fecha_final is null or fecha_inicio is null or fecha_final >= fecha_inicio)
);

-- ---------------------------------------------------------------------
-- TAREA (un ejercicio dentro de una sesión)
-- ---------------------------------------------------------------------
create table public.tarea (
  id                uuid primary key default gen_random_uuid(),
  sesion_id         uuid not null references public.sesion (id) on delete cascade,
  ejercicio_id      uuid not null references public.ejercicio (id),
  series            integer check (series is null or series > 0),
  repeticiones      integer check (repeticiones is null or repeticiones > 0),
  nivel_dificultad  text,
  descanso_seg      integer check (descanso_seg is null or descanso_seg >= 0),
  -- Añadido: cómo le fue al usuario (1 = muy mal, 5 = muy bien). Sirve para
  -- decidir en qué ejercicios reforzar al final de la semana.
  valoracion        smallint check (valoracion is null or valoracion between 1 and 5)
);

-- ---------------------------------------------------------------------
-- TEST CONDICIÓN FÍSICA y EJERCICIOS TEST
-- ---------------------------------------------------------------------
create table public.test_condicion_fisica (
  id          uuid primary key default gen_random_uuid(),
  usuario_id  uuid not null references public.usuario (id) on delete cascade,
  puntuacion  numeric,
  fecha       timestamptz not null default now(),
  resultado   text,
  estado      text
);

create table public.ejercicio_test (
  id                         uuid primary key default gen_random_uuid(),
  test_condicion_fisica_id   uuid not null references public.test_condicion_fisica (id) on delete cascade,
  ejercicio_id               uuid not null references public.ejercicio (id),
  puntuacion                 numeric,
  observaciones              text,
  tiempo_seg                 integer check (tiempo_seg is null or tiempo_seg >= 0),
  unique (test_condicion_fisica_id, ejercicio_id)
);

-- ---------------------------------------------------------------------
-- TEST PREGUNTAS (cabecera) y sus respuestas (una fila por pregunta)
-- ---------------------------------------------------------------------
create table public.test_preguntas (
  id          uuid primary key default gen_random_uuid(),
  usuario_id  uuid not null references public.usuario (id) on delete cascade,
  fecha       timestamptz not null default now()
);

create table public.respuesta_test (
  id                  uuid primary key default gen_random_uuid(),
  test_preguntas_id   uuid not null references public.test_preguntas (id) on delete cascade,
  numero_pregunta     smallint not null check (numero_pregunta > 0),
  pregunta            text not null,
  respuesta           text not null,
  unique (test_preguntas_id, numero_pregunta)
);

-- ---------------------------------------------------------------------
-- AÑADIDAS: valoración al terminar una sesión y cuestionario semanal
-- ---------------------------------------------------------------------
create table public.valoracion_sesion (
  id           uuid primary key default gen_random_uuid(),
  sesion_id    uuid not null unique references public.sesion (id) on delete cascade,
  sensacion    smallint check (sensacion is null or sensacion between 1 and 5),
  comentario   text,
  fecha        timestamptz not null default now()
);

create table public.cuestionario_semanal (
  id                 uuid primary key default gen_random_uuid(),
  plan_semanal_id    uuid not null unique references public.plan_semanal (id) on delete cascade,
  le_parecio_bien    boolean,
  nota_cambios       boolean,
  cambiaria_algo     text,
  fecha              timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Índices sobre claves foráneas
-- ---------------------------------------------------------------------
create index on public.camino_enfoque (usuario_id);
create index on public.plan_semanal (usuario_id);
create index on public.plan_semanal (camino_enfoque_id);
create index on public.sesion (plan_semanal_id);
create index on public.tarea (sesion_id);
create index on public.tarea (ejercicio_id);
create index on public.test_condicion_fisica (usuario_id);
create index on public.ejercicio_test (test_condicion_fisica_id);
create index on public.ejercicio_test (ejercicio_id);
create index on public.test_preguntas (usuario_id);
create index on public.respuesta_test (test_preguntas_id);

-- ---------------------------------------------------------------------
-- Crear el perfil automáticamente cuando alguien se registra
-- (el nombre se lee de los metadatos del registro; la app completa después
--  fecha de nacimiento, peso y altura con un update sobre public.usuario)
-- ---------------------------------------------------------------------
create or replace function public.crear_usuario_al_registrarse()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.usuario (id, nombre, correo)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nombre', split_part(new.email, '@', 1)),
    new.email
  );
  return new;
end;
$$;

create trigger al_registrarse
  after insert on auth.users
  for each row execute function public.crear_usuario_al_registrarse();

-- ---------------------------------------------------------------------
-- Seguridad: Row Level Security (cada usuario solo ve y modifica lo suyo)
-- ---------------------------------------------------------------------
alter table public.usuario               enable row level security;
alter table public.ejercicio             enable row level security;
alter table public.camino_enfoque        enable row level security;
alter table public.plan_semanal          enable row level security;
alter table public.sesion                enable row level security;
alter table public.tarea                 enable row level security;
alter table public.test_condicion_fisica enable row level security;
alter table public.ejercicio_test        enable row level security;
alter table public.test_preguntas        enable row level security;
alter table public.respuesta_test        enable row level security;
alter table public.valoracion_sesion     enable row level security;
alter table public.cuestionario_semanal  enable row level security;

-- usuario
create policy "usuario: ver el propio"        on public.usuario for select to authenticated using (id = (select auth.uid()));
create policy "usuario: crear el propio"      on public.usuario for insert to authenticated with check (id = (select auth.uid()));
create policy "usuario: editar el propio"     on public.usuario for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "usuario: borrar el propio"     on public.usuario for delete to authenticated using (id = (select auth.uid()));

-- ejercicio: catálogo de solo lectura para usuarios con sesión iniciada
create policy "ejercicio: lectura" on public.ejercicio for select to authenticated using (true);

-- tablas con usuario_id directo
create policy "camino_enfoque: todo lo propio" on public.camino_enfoque
  for all to authenticated using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));

create policy "plan_semanal: todo lo propio" on public.plan_semanal
  for all to authenticated using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));

create policy "test_condicion_fisica: todo lo propio" on public.test_condicion_fisica
  for all to authenticated using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));

create policy "test_preguntas: todo lo propio" on public.test_preguntas
  for all to authenticated using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));

-- tablas hijas: se comprueba a través del padre
create policy "sesion: todo lo propio" on public.sesion
  for all to authenticated
  using (exists (select 1 from public.plan_semanal p where p.id = sesion.plan_semanal_id and p.usuario_id = (select auth.uid())))
  with check (exists (select 1 from public.plan_semanal p where p.id = sesion.plan_semanal_id and p.usuario_id = (select auth.uid())));

create policy "tarea: todo lo propio" on public.tarea
  for all to authenticated
  using (exists (
    select 1 from public.sesion s join public.plan_semanal p on p.id = s.plan_semanal_id
    where s.id = tarea.sesion_id and p.usuario_id = (select auth.uid())))
  with check (exists (
    select 1 from public.sesion s join public.plan_semanal p on p.id = s.plan_semanal_id
    where s.id = tarea.sesion_id and p.usuario_id = (select auth.uid())));

create policy "ejercicio_test: todo lo propio" on public.ejercicio_test
  for all to authenticated
  using (exists (select 1 from public.test_condicion_fisica t where t.id = ejercicio_test.test_condicion_fisica_id and t.usuario_id = (select auth.uid())))
  with check (exists (select 1 from public.test_condicion_fisica t where t.id = ejercicio_test.test_condicion_fisica_id and t.usuario_id = (select auth.uid())));

create policy "respuesta_test: todo lo propio" on public.respuesta_test
  for all to authenticated
  using (exists (select 1 from public.test_preguntas t where t.id = respuesta_test.test_preguntas_id and t.usuario_id = (select auth.uid())))
  with check (exists (select 1 from public.test_preguntas t where t.id = respuesta_test.test_preguntas_id and t.usuario_id = (select auth.uid())));

create policy "valoracion_sesion: todo lo propio" on public.valoracion_sesion
  for all to authenticated
  using (exists (
    select 1 from public.sesion s join public.plan_semanal p on p.id = s.plan_semanal_id
    where s.id = valoracion_sesion.sesion_id and p.usuario_id = (select auth.uid())))
  with check (exists (
    select 1 from public.sesion s join public.plan_semanal p on p.id = s.plan_semanal_id
    where s.id = valoracion_sesion.sesion_id and p.usuario_id = (select auth.uid())));

create policy "cuestionario_semanal: todo lo propio" on public.cuestionario_semanal
  for all to authenticated
  using (exists (select 1 from public.plan_semanal p where p.id = cuestionario_semanal.plan_semanal_id and p.usuario_id = (select auth.uid())))
  with check (exists (select 1 from public.plan_semanal p where p.id = cuestionario_semanal.plan_semanal_id and p.usuario_id = (select auth.uid())));
