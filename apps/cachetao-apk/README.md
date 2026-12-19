# Cachetão — APK Android

Wrapper [Capacitor](https://capacitorjs.com/) do placar offline (`../cachetao/index.html`).

- **App ID:** `bot.cachetao.placar`
- **Nome:** Cachetão

## Gerar APK (debug, para instalar direto no celular)

Precisa de **JDK 17+** e **Android SDK** (`ANDROID_HOME`).

```bash
export ANDROID_HOME=$HOME/android-sdk   # ou o caminho do seu SDK
export PATH="$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools"

cd apps/cachetao-apk
npm install
# na primeira vez, se a pasta android/ ainda não existir:
# npx cap add android

npm run build:apk
```

APK gerado:

`android/app/build/outputs/apk/debug/app-debug.apk`

Instale com cabo USB (`adb install -r …`) ou copie o arquivo pro celular.

## Atualizar o HTML do app

```bash
npm run sync-web
npx cap sync android
```

Depois rode de novo o `assembleDebug` (ou `npm run build:apk`).
