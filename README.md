# Aplicación Tecnología

App de entrenamientos en casa. Cada usuario hace un test de condición física y un test de preguntas, recibe planes semanales que se adaptan a su progreso, y entrena con un muñeco animado que muestra cada ejercicio.

## Estructura del repositorio

```
app-expo/                                   App (Expo / React Native, también en web)
  App.js                                    Sesión: acceso o flujo principal
  wrangler.jsonc                            Configuración de Cloudflare (web estática)
  src/screens/FlujoScreen.js                Decide qué pantalla toca (preguntas > test > días > inicio)
  src/screens/AuthScreen.js                 Registro y acceso
  src/screens/PreguntasScreen.js            Test de preguntas
  src/screens/TestFisicoScreen.js           Test de condición física (muñeco + cuenta atrás)
  src/screens/DiasScreen.js                 Días de entreno
  src/screens/InicioScreen.js               Semana de un vistazo y próxima sesión
  src/screens/SesionScreen.js               Sesión con muñeco animado, temporizador y tutorial
  src/screens/ResumenSesionScreen.js        Valoración al terminar la sesión
  src/screens/SemanaScreen.js               Resumen semanal, cuestionario y nueva semana
  src/components/Figura.js, UI.js           Muñeco animado y componentes comunes
  src/lib/figura.js                         Esqueleto y poses de los 15 ejercicios
  src/lib/planes.js                         Lógica del plan (niveles, contraindicaciones, adaptación)
  src/lib/datos.js                          Todas las consultas a Supabase
  src/data/cuestionario.js                  Preguntas y pruebas del test físico
docs/modelo.json                            Modelo entidad-relación original
supabase/migrations/                        Tablas, seguridad (RLS) y catálogo de ejercicios
```

## Puesta en marcha

### 1. Base de datos (Supabase)
Las migraciones de `supabase/migrations/` ya están aplicadas en el proyecto **Aplicación Tecnologia**. Si creas otro proyecto, ejecuta los archivos `.sql` por orden en el **SQL Editor**.

### 2. Crear la app Expo (solo si quieres probarla en local)

Para publicar en Cloudflare **no hace falta**: `scripts/construir-web.sh` instala Expo y las dependencias en cada build. Los pasos siguientes son solo para trabajar en tu ordenador.

Desde la raíz del repositorio:

```bash
npx create-expo-app@latest app-expo --template blank
```

Después copia encima de la carpeta `app-expo/` los archivos de este repositorio (`App.js`, `src/`, `.env`, `.env.example`), sustituyendo el `App.js` que genera la plantilla. Y, dentro de `app-expo/`, instala las dependencias:

```bash
cd app-expo
npx expo install @supabase/supabase-js @react-native-async-storage/async-storage react-native-url-polyfill react-native-safe-area-context react-native-svg
npx expo install react-dom react-native-web @expo/metro-runtime
```

Usa siempre `npx expo install` (y no `npm install`) para que las versiones coincidan con tu versión de Expo.

### 3. Variables de entorno
Copia `app-expo/.env.example` como `app-expo/.env` y rellena la URL y la clave publishable de **Supabase > Project Settings > API Keys**. El archivo `.env` está en `.gitignore`: no lo subas a GitHub.

### 4. Probar
```bash
npx expo start
```
Pulsa `w` para abrir la versión web, o escanea el QR con la app Expo Go en el móvil.

Al registrarte, la base de datos crea tu fila en `usuario` automáticamente. Si en Supabase está activada la confirmación por correo (**Authentication > Sign In / Providers > Email**), tendrás que confirmar el correo antes de entrar.

## Publicar la web en Cloudflare

Cada vez que se sube un cambio a la rama `main`, Cloudflare vuelve a construir y publica la web sola (1-2 minutos).

**Opción recomendada: Workers (Static Assets).** El nombre del Worker en Cloudflare debe ser `entrena-en-casa`, igual que en `wrangler.jsonc`. En **Workers & Pages > Create > Import a repository**, elige este repositorio y usa:

| Ajuste | Valor |
| --- | --- |
| Root directory | `app-expo` |
| Build command | `bash scripts/construir-web.sh` |
| Deploy command | `npx wrangler deploy` |

**Alternativa: Pages.** En **Workers & Pages > Create > Pages > Connect to Git**: Root directory `app-expo`, Build command `bash scripts/construir-web.sh`, Build output directory `dist`.

En **Variables** (build) añade `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_ANON_KEY` con los valores del `.env` (Node ya viene en una versión válida). Sin ellas la web publicada no puede conectarse a Supabase.

En **Supabase > Authentication > URL Configuration** pon la dirección publicada como *Site URL* y añádela a *Redirect URLs*. Para la demo, en **Sign In / Providers > Email** conviene desactivar *Confirm email* y así el registro entra directamente.

## Guion de la demo

1. Abrir la URL publicada en el móvil o en el navegador y crear una cuenta.
2. Hacer el test de preguntas y el test físico (el muñeco enseña cada ejercicio) y elegir los días.
3. Ver el inicio con la semana, entrar en una sesión y enseñar el tutorial y el temporizador.
4. Proponer un cambio (por ejemplo: «cambia el color de acento a azul» o «añade una pantalla de ...»), pedírselo a Claude, que lo sube a `main`.
5. Esperar el despliegue automático (1-2 minutos), recargar la URL y comprobar el cambio.

## Modelo de datos

| Tabla | Para qué sirve |
| --- | --- |
| `usuario` | Perfil del usuario (ligado a Supabase Auth): nombre, correo, nacimiento, peso, altura, nivel |
| `ejercicio` | Catálogo de ejercicios (vídeo, zona corporal, explicación, consejos, material) |
| `camino_enfoque` | Enfoque del usuario según sus tests |
| `plan_semanal` | Plan de una semana |
| `sesion` | Cada sesión de entrenamiento dentro de un plan |
| `tarea` | Un ejercicio dentro de una sesión (series, repeticiones, descanso, valoración) |
| `test_condicion_fisica` / `ejercicio_test` | Test físico inicial y los ejercicios que lo componen |
| `test_preguntas` / `respuesta_test` | Test de preguntas (una fila por respuesta) |
| `valoracion_sesion` | Cómo se sintió el usuario al terminar la sesión |
| `cuestionario_semanal` | Cuestionario breve al final de la semana |

## Flujo de trabajo con Git

```bash
git add .
git commit -m "Describe lo que has hecho"
git push
```
