#!/usr/bin/env node
/**
 * 🤖 Carsai LMS — v2.87.0: pós-patch da plataforma Android (Capacitor)
 *
 * PT: corre DEPOIS de `npx cap add android` (a plataforma é criada de raiz em
 *     cada build de CI a partir do template do @capacitor/android) e aplica,
 *     de forma IDEMPOTENTE e defensiva:
 *       1. ícones da marca — mipmap-{dens}/ic_launcher(.round).png a partir de
 *          res/android/*.png + ícone adaptativo (anydpi-v26 foreground/
 *          background) a partir de res/cap/* (gerados por gen_cap_res_v287.py);
 *       2. splash drawable — res/cap/splash.png → res/drawable/splash.png
 *          (@capacitor/splash-screen em Android < 12);
 *       3. versão — android/app/build.gradle: versionCode/versionName;
 *       4. assinatura release (só com CARSAI_SIGNING=1) — signingConfig que lê
 *          as propriedades gradle CARSAI_* (passadas pelo workflow), a par do
 *          comportamento antigo do build.json do Cordova.
 *
 * EN: Idempotent post-patch of the Capacitor android platform: brand icons,
 *     splash drawable, versionName/versionCode and the release signing config.
 *
 * Env: CAP_VERSION=2.87.0 CAP_VERSION_CODE=28700 CARSAI_SIGNING=1 (opcional)
 * Uso: node scripts/cap-android-patch.mjs
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname || '.', '..')
const AND = path.join(ROOT, 'android')

if (!existsSync(path.join(AND, 'app', 'build.gradle'))) {
  console.error('❌ android/app/build.gradle não existe — corre `npx cap add android` primeiro')
  process.exit(1)
}

const version = process.env.CAP_VERSION || ''
const vcode = process.env.CAP_VERSION_CODE || ''
const DENS = ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi']
let done = []

// ── 1. ícones da marca ────────────────────────────────────────────────────────
for (const d of DENS) {
  const dir = path.join(AND, 'app', 'src', 'main', 'res', `mipmap-${d}`)
  if (!existsSync(dir)) continue // densidade ausente do template — ignorar
  const legacy = path.join(ROOT, 'res', 'android', `${d}.png`)
  const capDir = path.join(ROOT, 'res', 'cap', `mipmap-${d}`)
  const fg = path.join(capDir, 'ic_launcher_foreground.png')
  const bg = path.join(capDir, 'ic_launcher_background.png')
  try {
    if (existsSync(legacy)) {
      copyFileSync(legacy, path.join(dir, 'ic_launcher.png'))
      copyFileSync(legacy, path.join(dir, 'ic_launcher_round.png'))
    }
    if (existsSync(fg)) copyFileSync(fg, path.join(dir, 'ic_launcher_foreground.png'))
    if (existsSync(bg)) copyFileSync(bg, path.join(dir, 'ic_launcher_background.png'))
    done.push(d)
  } catch (e) {
    console.warn(`⚠️ mipmap-${d}: ${e.message}`)
  }
}

// ícone adaptativo (Android 8+): XML que referencia foreground/background
const anyDir = path.join(AND, 'app', 'src', 'main', 'res', 'mipmap-anydpi-v26')
const ADAPTIVE = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`
try {
  mkdirSync(anyDir, { recursive: true })
  writeFileSync(path.join(anyDir, 'ic_launcher.xml'), ADAPTIVE)
  writeFileSync(path.join(anyDir, 'ic_launcher_round.xml'), ADAPTIVE)
  done.push('anydpi-v26')
} catch (e) {
  console.warn(`⚠️ anydpi-v26: ${e.message}`)
}

// ── 2. splash drawable ────────────────────────────────────────────────────────
// v2.87.2: o template do Capacitor 7 tem splash.png em 11 variantes —
// drawable/ + drawable-land-{mdpi…xxxhdpi}/ + drawable-port-{mdpi…xxxhdpi}/.
// Android escolhe a variante com QUALIFICADOR mais específico (portrait do
// telemóvel ganha ao drawable/ simples) — substituir só drawable/ deixava o
// logo CAPACITOR no ecrã de arranque (bug reportado pelo dono). Agora
// substituímos TODAS as variantes existentes (e criamos a base se faltar).
const splashSrc = path.join(ROOT, 'res', 'cap', 'splash.png')
if (existsSync(splashSrc)) {
  try {
    const resDir = path.join(AND, 'app', 'src', 'main', 'res')
    const drawables = readdirSync(resDir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && e.name.startsWith('drawable'))
      .map((e) => e.name)
    let n = 0
    for (const d of drawables) {
      const target = path.join(resDir, d, 'splash.png')
      if (!existsSync(target) && d !== 'drawable') continue // só criamos na base
      mkdirSync(path.join(resDir, d), { recursive: true })
      copyFileSync(splashSrc, target)
      n++
    }
    done.push(`splash ×${n}`)
  } catch (e) {
    console.warn(`⚠️ splash: ${e.message}`)
  }
}

// ── 3. versão no build.gradle ────────────────────────────────────────────────
const gradlePath = path.join(AND, 'app', 'build.gradle')
let gradle = readFileSync(gradlePath, 'utf8')
if (version && /^\d+\.\d+\.\d+$/.test(version)) {
  gradle = gradle.replace(/versionName "[^"]*"/, `versionName "${version}"`)
  if (!gradle.includes(`versionName "${version}"`)) console.warn('⚠️ versionName não encontrado no template')
}
if (vcode && /^\d+$/.test(vcode)) {
  gradle = gradle.replace(/versionCode \d+/, `versionCode ${vcode}`)
}
writeFileSync(gradlePath, gradle)
done.push(`version ${version || '(mantém)'}+${vcode || '(mantém)'}`)

// ── 4. assinatura release (opcional) ─────────────────────────────────────────
if (process.env.CARSAI_SIGNING === '1') {
  if (gradle.includes('signingConfigs.carsaiRelease')) {
    done.push('assinatura (já aplicada)')
  } else if (gradle.includes('buildTypes {') && /(^|\n)\s*release\s*\{/.test(gradle)) {
    // template do Capacitor 7: buildTypes.release NÃO tem signingConfig —
    // cria signingConfigs.carsaiRelease (lê propriedades gradle CARSAI_*) e
    // liga-o ao release. O blocos inseridos não contêm `release {` minúsculas,
    // por isso a substituição só acerta no buildTypes.release do template.
    const cfg = `    signingConfigs {
        carsaiRelease {
            storeFile file(CARSAI_STORE_FILE)
            storePassword CARSAI_STORE_PASSWORD
            keyAlias CARSAI_KEY_ALIAS
            keyPassword CARSAI_KEY_PASSWORD
        }
    }
    buildTypes {`
    gradle = gradle.replace('buildTypes {', cfg)
    gradle = gradle.replace(/(^|\n)(\s*)release\s*\{/, `$1$2release {
$2    signingConfig signingConfigs.carsaiRelease`)
    writeFileSync(gradlePath, gradle)
    done.push('assinatura release (carsaiRelease)')
  } else {
    console.warn('⚠️ buildTypes.release não encontrado — assinatura ignorada')
  }
} else {
  done.push('sem assinatura (CARSAI_SIGNING≠1)')
}

console.log(`✅ android patch: ${done.join(' · ')}`)
