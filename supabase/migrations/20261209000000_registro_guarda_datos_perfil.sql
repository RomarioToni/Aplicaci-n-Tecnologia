-- El registro envía nombre, fecha de nacimiento, peso y altura como metadatos;
-- el trigger los copia a public.usuario (así funciona aunque la confirmación
-- por correo esté activada y el usuario aún no tenga sesión).
-- Esta migración ya está aplicada en el proyecto de Supabase; se guarda aquí
-- como copia para el repositorio.
create or replace function public.crear_usuario_al_registrarse()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.usuario (id, nombre, correo, fecha_nacimiento, peso_kg, altura_cm)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'nombre'), ''), split_part(new.email, '@', 1)),
    new.email,
    nullif(trim(new.raw_user_meta_data ->> 'fecha_nacimiento'), '')::date,
    nullif(trim(new.raw_user_meta_data ->> 'peso_kg'), '')::numeric,
    nullif(trim(new.raw_user_meta_data ->> 'altura_cm'), '')::numeric
  );
  return new;
end;
$$;

-- La función solo debe ejecutarla el trigger, no llamarse desde la API.
revoke execute on function public.crear_usuario_al_registrarse() from public, anon, authenticated;
