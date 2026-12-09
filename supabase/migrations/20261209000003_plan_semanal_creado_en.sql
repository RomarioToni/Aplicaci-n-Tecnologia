-- Para saber cuál es el plan más reciente aunque haya varios el mismo día.
-- Ya aplicada en el proyecto de Supabase; se guarda aquí como copia para el repositorio.
alter table public.plan_semanal add column if not exists creado_en timestamptz not null default now();
create index if not exists plan_semanal_usuario_creado on public.plan_semanal (usuario_id, fecha_inicio desc, creado_en desc);
