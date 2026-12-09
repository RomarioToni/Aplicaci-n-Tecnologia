-- Flujo completo de la app + catálogo de ejercicios.
-- Ya aplicada en el proyecto de Supabase; se guarda aquí como copia para el repositorio.

-- Días de entreno preferidos del usuario (0 = lunes ... 6 = domingo)
alter table public.usuario add column if not exists dias_entreno smallint[] not null default '{}';
alter table public.usuario add constraint usuario_dias_entreno_valido
  check (dias_entreno <@ array[0,1,2,3,4,5,6]::smallint[]);

alter table public.camino_enfoque add column if not exists objetivo text;

-- Catálogo: fase del entrenamiento, dificultad, animación del muñeco y contraindicaciones
alter table public.ejercicio
  add column if not exists fase text not null default 'principal'
    check (fase in ('calentamiento','principal','vuelta_calma')),
  add column if not exists dificultad smallint not null default 1
    check (dificultad between 1 and 3),
  add column if not exists isometrico boolean not null default false,
  add column if not exists pose text,
  add column if not exists contraindicado_si text[] not null default '{}';
create unique index if not exists ejercicio_pose_unico on public.ejercicio (pose);

alter table public.sesion add column if not exists fecha_programada date;

alter table public.tarea
  add column if not exists orden smallint not null default 0,
  add column if not exists duracion_seg integer check (duracion_seg is null or duracion_seg > 0),
  add column if not exists completada boolean not null default false;
-- Valoración por ejercicio: 1 = mal, 2 = regular, 3 = bien
alter table public.tarea drop constraint if exists tarea_valoracion_check;
alter table public.tarea add constraint tarea_valoracion_check
  check (valoracion is null or valoracion between 1 and 3);

-- Test físico: puntuacion = resultado bruto (repeticiones o segundos); puntos = 1 a 3
alter table public.ejercicio_test add column if not exists puntos smallint
  check (puntos is null or puntos between 1 and 3);

insert into public.ejercicio
  (pose, nombre, zona_corporal, fase, dificultad, isometrico, material, contraindicado_si, explicacion, consejos)
values
('circulos_brazos','Círculos de brazos','Hombros','calentamiento',1,false,'Ninguno','{}',
 'De pie, con los brazos extendidos a los lados, haz círculos amplios y controlados con los brazos. Cambia el sentido a mitad de tiempo.',
 'Mantén los hombros relajados y el abdomen suave. Empieza con círculos pequeños y ve agrandándolos.'),
('marcha','Marcha en el sitio','Piernas y cardio','calentamiento',1,false,'Ninguno','{}',
 'Marcha en el sitio levantando las rodillas de forma alterna y moviendo los brazos al ritmo.',
 'Mantén la espalda recta y apoya el pie con suavidad. Sube la intensidad poco a poco.'),
('talones','Elevación de talones','Gemelos','calentamiento',1,false,'Ninguno','{}',
 'De pie, sube lentamente sobre las puntas de los pies y baja con control.',
 'Apóyate en una pared si necesitas equilibrio. Sube y baja sin rebotar.'),
('sentadilla','Sentadilla','Piernas y glúteos','principal',1,false,'Ninguno','{}',
 'De pie con los pies a la anchura de los hombros, lleva la cadera hacia atrás y abajo como si te sentaras en una silla, y vuelve a subir.',
 'Las rodillas siguen la dirección de las puntas de los pies y no se juntan. Mantén el pecho abierto y los talones apoyados. Baja solo hasta donde puedas sin dolor.'),
('flexiones','Flexiones','Pecho, hombros y brazos','principal',2,false,'Ninguno','{hombros}',
 'Apoya manos y pies en el suelo con el cuerpo en línea recta; baja el pecho flexionando los codos y empuja para subir. Si es difícil, apoya las rodillas.',
 'Codos a unos 45 grados del cuerpo, no abiertos. Abdomen firme para que la cadera no se hunda.'),
('plancha','Plancha','Abdomen y core','principal',2,true,'Esterilla (opcional)','{hombros}',
 'Apoya antebrazos y puntas de los pies; mantén el cuerpo recto como una tabla durante todo el tiempo.',
 'Codos bajo los hombros. No dejes caer la cadera ni la subas demasiado. Respira con normalidad. Si notas molestia en la espalda, para.'),
('puente','Puente de glúteos','Glúteos','principal',1,false,'Esterilla (opcional)','{}',
 'Tumbado boca arriba con las rodillas flexionadas y los pies apoyados, eleva la cadera hasta formar una línea recta de hombros a rodillas y baja despacio.',
 'Empuja con los talones y aprieta los glúteos arriba. No arquees la zona lumbar al subir.'),
('crunch','Abdominales (crunch)','Abdomen','principal',1,false,'Esterilla (opcional)','{espalda}',
 'Tumbado boca arriba con las rodillas flexionadas, eleva ligeramente los hombros del suelo contrayendo el abdomen y baja con control.',
 'Lleva el mentón hacia el pecho sin tirar del cuello. Sube solo unos centímetros.'),
('zancada','Zancada hacia atrás','Piernas y glúteos','principal',2,false,'Ninguno','{rodillas}',
 'Desde de pie, da un paso atrás y baja hasta que ambas rodillas formen unos 90 grados; empuja con la pierna de delante para volver.',
 'La rodilla de delante no sobrepasa la punta del pie. Tronco erguido. Mantén el equilibrio y alterna las piernas.'),
('birddog','Pájaro-perro','Core y espalda','principal',1,false,'Esterilla (opcional)','{}',
 'A cuatro apoyos, estira a la vez un brazo y la pierna contraria hasta que queden en línea con la espalda; vuelve y cambia de lado.',
 'Mantén la espalda plana, sin girar la cadera. Movimientos lentos. Mira al suelo para no tensar el cuello.'),
('deadbug','Bicho muerto','Abdomen profundo','principal',2,false,'Esterilla (opcional)','{}',
 'Tumbado boca arriba con los brazos hacia el techo y las rodillas a 90 grados, estira un brazo por encima de la cabeza y la pierna contraria sin que la espalda se despegue del suelo.',
 'Mantén la zona lumbar pegada al suelo. Si se despega, reduce el rango. Suelta el aire al estirar.'),
('jumping_jacks','Saltos de tijera','Cardio','principal',1,false,'Ninguno','{rodillas,espalda}',
 'Salta abriendo piernas y brazos a la vez y vuelve a juntarlos.',
 'Aterriza suave con las rodillas ligeramente flexionadas. Mantén un ritmo constante. Si prefieres bajo impacto, da pasos laterales.'),
('estira_cuadriceps','Estiramiento de cuádriceps','Parte delantera del muslo','vuelta_calma',1,true,'Ninguno','{}',
 'De pie, flexiona una rodilla llevando el talón hacia el glúteo y sujeta el pie con la mano; mantén y cambia de pierna.',
 'Rodillas juntas y cadera adelantada. Estira hasta notar tensión suave, nunca dolor. Apóyate en una pared si lo necesitas.'),
('nino','Postura del niño','Espalda y caderas','vuelta_calma',1,true,'Esterilla (opcional)','{rodillas}',
 'Arrodillado, siéntate sobre los talones y baja el tronco hacia delante con los brazos estirados sobre el suelo.',
 'Respira lento y profundo. Relaja cuello y hombros. Si te molestan las rodillas, no la hagas.'),
('respiracion','Respiración con brazos','Cuerpo completo','vuelta_calma',1,true,'Ninguno','{}',
 'De pie, sube los brazos por encima de la cabeza inspirando y bájalos soltando el aire despacio.',
 'Respira por la nariz, lento y profundo. Relaja los hombros al bajar los brazos.')
on conflict (pose) do nothing;
