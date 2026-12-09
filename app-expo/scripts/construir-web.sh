#!/usr/bin/env bash
# Construye la web (carpeta dist). Pensado para Cloudflare, pero sirve en local.
# Instala Expo y deja que "expo install" elija las versiones compatibles entre sí,
# así no hay que fijar a mano react, react-native, etc.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -d node_modules/expo ]; then
  npm install expo@latest --no-audit --no-fund
fi

npx expo install \
  react react-native react-dom react-native-web @expo/metro-runtime \
  @supabase/supabase-js @react-native-async-storage/async-storage \
  react-native-url-polyfill react-native-safe-area-context react-native-svg

# Sin estas variables la web publicada no podría hablar con Supabase.
: "${EXPO_PUBLIC_SUPABASE_URL:?Falta la variable EXPO_PUBLIC_SUPABASE_URL}"
: "${EXPO_PUBLIC_SUPABASE_ANON_KEY:?Falta la variable EXPO_PUBLIC_SUPABASE_ANON_KEY}"

npx expo export --platform web
