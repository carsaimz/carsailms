#!/usr/bin/env node
/**
 * 🤖 Carsai Academy — v2.87.0: pós-patch da plataforma Android (Capacitor)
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
// v2.109.1: conta quantas densidades receberam foreground+background da marca.
// O XML adaptativo (@mipmap/ic_launcher_background) SÓ pode ser escrito se o
// PNG de fundo existir em TODAS as densidades do template — caso contrário o
// AAPT falha com «resource mipmap/ic_launcher_background not found» (a causa
// real do failure do android-build em v2.109.0, quando res/ foi removido por
// engano). Sem fontes da marca: NÃO tocar no XML do template (stock usa
// @color/ic_launcher_background, que compila sempre) e avisar em voz alta.
let brandDensities = 0
let templateDensities = 0
for (const d of DENS) {
  const dir = path.join(AND, 'app', 'src', 'main', 'res', `mipmap-${d}`)
  if (!existsSync(dir)) continue // densidade ausente do template — ignorar
  templateDensities++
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
    if (existsSync(path.join(dir, 'ic_launcher_foreground.png')) && existsSync(path.join(dir, 'ic_launcher_background.png'))) brandDensities++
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
  if (templateDensities > 0 && brandDensities === templateDensities) {
    mkdirSync(anyDir, { recursive: true })
    writeFileSync(path.join(anyDir, 'ic_launcher.xml'), ADAPTIVE)
    writeFileSync(path.join(anyDir, 'ic_launcher_round.xml'), ADAPTIVE)
    done.push('anydpi-v26')
  } else {
    console.warn(`⚠️ anydpi-v26: fontes da marca incompletas (${brandDensities}/${templateDensities} densidades com foreground+background em res/cap/) — XML adaptativo do template MANTIDO (ícone stock); a app compila com o ícone padrão. Verifica res/cap/mipmap-*/ic_launcher_{foreground,background}.png`)
    console.warn('::warning::Ícones da marca ausentes/incompletos em res/cap/ — build segue com ícone stock do Capacitor')
  }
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
// v2.94.0: variantes com PROPORÇÃO CERTA — res/cap/splash-port.png (1080×1920)
// vai para drawable-port-* e res/cap/splash-land.png (1920×1080) para
// drawable-land-*; a quadrada (2732²) fica só em drawable/. Com o mesmo PNG
// quadrado em todas, o plugin FIT_CENTER letterboxava mas o template podia
// escolher variantes «erradas» em ecrãs invulgares — agora cada orientação tem
// o desenho certo, sem esticar nem cortar o logo (pedido do dono).
const splashSrc = path.join(ROOT, 'res', 'cap', 'splash.png')
const splashPortSrc = path.join(ROOT, 'res', 'cap', 'splash-port.png')
const splashLandSrc = path.join(ROOT, 'res', 'cap', 'splash-land.png')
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
      const src = d.includes('-port') && existsSync(splashPortSrc) ? splashPortSrc
        : d.includes('-land') && existsSync(splashLandSrc) ? splashLandSrc
        : splashSrc
      mkdirSync(path.join(resDir, d), { recursive: true })
      copyFileSync(src, target)
      n++
    }
    done.push(`splash ×${n}`)
  } catch (e) {
    console.warn(`⚠️ splash: ${e.message}`)
  }
}

// ── 2.5 deep links carsailms:// ──────────────────────────────────────────────
// v2.94.0: liga o esquema personalizado «carsailms» à MainActivity (pedido do
// dono: «links que comecem com carsailms»). Injecta um intent-filter VIEW
// idempotente dentro da activity principal — ex.: carsailms://course/<slug>
// abre a app e a UI navega pela rota interna (src/lib/deep-links.ts). Também
// aceite https://carsailms.vercel.app/… — v2.158 (DA): com autoVerify="true" +
// assetlinks.json no site (fingerprint do certificado release), o Android VERIFICA
// a associação e abre a app DIRECTAMENTE na página do link, sem chooser.
const manifestPath = path.join(AND, 'app', 'src', 'main', 'AndroidManifest.xml')
try {
  let manifest = readFileSync(manifestPath, 'utf8')
  if (manifest.includes('android:scheme="carsailms"')) {
    done.push('deep link (já aplicado)')
  } else {
    const DEEP_FILTER = [
      '',
      '            <!-- v2.94.0: deep links carsailms://<rota-interna> (ex.: carsailms://course/x) -->',
      '            <intent-filter android:autoVerify="false">',
      '                <action android:name="android.intent.action.VIEW" />',
      '                <category android:name="android.intent.category.DEFAULT" />',
      '                <category android:name="android.intent.category.BROWSABLE" />',
      '                <data android:scheme="carsailms" />',
      '            </intent-filter>',
      '            <!-- v2.158 (DA): App Links VERIFICADOS — https://carsailms.vercel.app/… abre a',
      '                 app DIRECTAMENTE (sem chooser): o Android confirma a associação via',
      '                 /.well-known/assetlinks.json no site (fingerprint SHA-256 do certificado',
      '                 de assinatura release — o keystore é estável nos segredos do hub). A UI',
      '                 web continua a funcionar normalmente no browser. -->',
      '            <intent-filter android:autoVerify="true">',
      '                <action android:name="android.intent.action.VIEW" />',
      '                <category android:name="android.intent.category.DEFAULT" />',
      '                <category android:name="android.intent.category.BROWSABLE" />',
      '                <data android:scheme="https" android:host="carsailms.vercel.app" />',
      '            </intent-filter>',
      '',
    ].join('\n')
    // ancora segura: fim do bloco da MainActivity (1.º </activity> do manifest)
    const anchor = manifest.indexOf('</activity>')
    if (anchor === -1) throw new Error('</activity> não encontrado')
    manifest = manifest.slice(0, anchor) + DEEP_FILTER + '        ' + manifest.slice(anchor)
    writeFileSync(manifestPath, manifest)
    done.push('deep link carsailms://')
  }
} catch (e) {
  console.warn(`⚠️ deep link: ${e.message}`)
}

// ── 2.5b ON RESUME — a app não «abre do zero» (v2.108, pedido do dono:
// «quando saio e demoro de entrar, ele abre do zero») ────────────────────────
// alwaysRetainTaskState: quando o utilizador volta (launcher/recents) dias
// depois, o Android NÃO destrói o estado da task — a activity (e o WebView)
// tenta restaurar-se em vez de recomeçar. launchMode singleTask: voltar pelo
// ícone/quicksquare NÃO cria uma 2.ª activity em cima (estado duplicado).
// IDEMPOTENTE: só injecta se os atributos ainda não existirem.
try {
  let m = readFileSync(manifestPath, 'utf8')
  const actMatch = m.match(/<activity[^>]*android:name="[^"]*MainActivity"[^>]*>/)
  if (!actMatch) throw new Error('MainActivity não encontrada no manifest')
  let act = actMatch[0]
  const before = act
  if (!act.includes('android:alwaysRetainTaskState')) {
    act = act.replace(/<activity\b/, '<activity\n            android:alwaysRetainTaskState="true"')
  }
  if (!act.includes('android:launchMode')) {
    act = act.replace(/<activity\b/, '<activity\n            android:launchMode="singleTask"')
  }
  if (act !== before) {
    m = m.replace(before, act)
    writeFileSync(manifestPath, m)
    done.push('onresume (alwaysRetainTaskState+singleTask)')
  } else {
    done.push('onresume (já aplicado)')
  }
} catch (e) {
  console.warn(`⚠️ onresume: ${e.message}`)
}

// ── 2.6 Firebase (google-services.json) ──────────────────────────────────────
// v2.95.0: o dono trouxe a config Firebase do projecto «carsai-lms» (2 apps
// Android: com.carsailms e com.carsaimz.lms). Se google-services.json existir
// na raiz do repo, copia-o para android/app/ e liga o plugin Gradle
// google-services (necessário para FCM nativo futuro, ex.
// @capacitor-firebase/messaging). IDEMPOTENTE e defensivo: o plugin só é
// aplicado quando o applicationId do APK existe no JSON (senão o build
// falharia com «File google-services.json is missing»/mismatch).
const gsSrc = path.join(ROOT, 'google-services.json')
if (existsSync(gsSrc)) {
  try {
    const gsApp = path.join(AND, 'app', 'google-services.json')
    copyFileSync(gsSrc, gsApp)
    done.push('google-services.json')
    const gs = JSON.parse(readFileSync(gsSrc, 'utf8'))
    const pkgs = new Set((gs.client || []).map((c) => c?.client_info?.android_client_info?.package_name).filter(Boolean))
    const appIdMatch = readFileSync(path.join(AND, 'app', 'build.gradle'), 'utf8').match(/applicationId\s+"([^"]+)"/)
    const appId = appIdMatch ? appIdMatch[1] : ''
    if (appId && pkgs.has(appId)) {
      // 1) classpath no build.gradle do PROJECTO (dependencies do buildscript)
      const projGradlePath = path.join(AND, 'build.gradle')
      let proj = readFileSync(projGradlePath, 'utf8')
      const GP = 'com.google.gms:google-services:4.4.2'
      if (!proj.includes(GP)) {
        const depsAnchor = proj.match(/dependencies\s*\{/)
        if (depsAnchor) {
          const idx = depsAnchor.index + depsAnchor[0].length
          proj = proj.slice(0, idx) + `\n        classpath '${GP}'` + proj.slice(idx)
          writeFileSync(projGradlePath, proj)
          done.push('gradle: classpath google-services')
        }
      } else done.push('gradle: classpath (já aplicado)')
      // 2) apply plugin no build.gradle da APP (a seguir aos apply plugin existentes)
      let app = readFileSync(path.join(AND, 'app', 'build.gradle'), 'utf8')
      const APPLY = "apply plugin: 'com.google.gms.google-services'"
      if (!app.includes(APPLY)) {
        const lastApply = [...app.matchAll(/apply plugin:[^\n]*\n/g)].pop()
        if (lastApply) {
          const idx = lastApply.index + lastApply[0].length
          app = app.slice(0, idx) + `${APPLY}\n` + app.slice(idx)
          writeFileSync(path.join(AND, 'app', 'build.gradle'), app)
          done.push('gradle: apply google-services')
        } else done.push('gradle: sem apply plugin no template — plugin NÃO ligado')
      } else done.push('gradle: apply (já aplicado)')
    } else {
      done.push(`google-services: applicationId ${appId || '?'} fora do JSON — plugin ignorado`)
    }
  } catch (e) {
    console.warn(`⚠️ google-services: ${e.message}`)
  }
} else {
  done.push('sem google-services.json (FCM nativo inactivo)')
}

// ── 2.7 DOWNLOADS no WebView → DownloadManager (v2.124.0) ────────────────────
// A WebView do Capacitor NÃO trata descargas (sem DownloadListener a resposta
// «attachment» do /api/app-download é simplesmente ignorada — o utilizador
// clicava «Baixar agora» e NADA acontecia). Aqui a MainActivity passa a
// registar um DownloadListener que entrega o ficheiro ao DownloadManager do
// Android: barra de progresso nas NOTIFICAÇÕES do sistema e, no fim, o
// instalador do APK abre automaticamente.
// Destino: Android 10+ → pasta Downloads pública (sem permissão); Android 6–9
// → armazenamento privado da app (também sem permissão). v2.125: PDFs de
// certificado ficam na SUBPASTA «Carsai Academy/Certificados» de Downloads. A abertura do
// instalador usa o URI do DownloadManager com FLAG_GRANT_READ_URI_PERMISSION —
// requer REQUEST_INSTALL_PACKAGES no manifest (injectado abaixo).
const DL_MARKER = 'setDownloadListener'
try {
  const javaRoot = path.join(AND, 'app', 'src', 'main', 'java')
  const findMainActivity = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name)
      if (e.isDirectory()) {
        const r = findMainActivity(p)
        if (r) return r
      } else if (e.name === 'MainActivity.java') return p
    }
    return null
  }
  const mainPath = findMainActivity(javaRoot)
  if (!mainPath) throw new Error('MainActivity.java não encontrado')
  let main = readFileSync(mainPath, 'utf8')
  if (main.includes(DL_MARKER)) {
    done.push('download listener (já aplicado)')
  } else {
    const pkgMatch = main.match(/package\s+([\w.]+)\s*;/)
    const pkg = pkgMatch ? pkgMatch[1] : 'com.carsaimz.lms'
    const MAIN_DL = `package ${pkg};

import android.app.DownloadManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;

import androidx.core.content.ContextCompat;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private long carsaiDownloadId = -1L;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        try {
            if (this.bridge != null && this.bridge.getWebView() != null) {
                this.bridge.getWebView().setDownloadListener(new DownloadListener() {
                    @Override
                    public void onDownloadStart(String url, String userAgent,
                                                String contentDisposition, String mimeType,
                                                long contentLength) {
                        carsaiStartDownload(url, userAgent, contentDisposition, mimeType);
                    }
                });
            }
        } catch (Exception e) {
            // a app nunca pode partir por causa de uma descarga
        }
    }

    private void carsaiStartDownload(String url, String userAgent,
                                     String contentDisposition, String mimeType) {
        try {
            String name = carsaiFileName(contentDisposition, url);
            DownloadManager.Request req = new DownloadManager.Request(Uri.parse(url));
            req.setTitle(name);
            req.setDescription("Carsai Academy");
            req.setMimeType(mimeType != null && mimeType.length() > 0
                    ? mimeType : "application/vnd.android.package-archive");
            req.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            if (userAgent != null && userAgent.length() > 0) req.addRequestHeader("User-Agent", userAgent);
            try {
                String cookie = CookieManager.getInstance().getCookie(url);
                if (cookie != null && cookie.length() > 0) req.addRequestHeader("Cookie", cookie);
            } catch (Exception ignored) {
            }
            // v2.125: CERTIFICADOS ficam em Downloads/Carsai Academy/Certificados
            // (pedido do dono: «pasta Downloads do sistema ou Carsai Academy/certificates»);
            // os restantes ficheiros (APK, anexos) continuam na raiz de Downloads.
            if (url.contains("/api/certificates/")) {
                if (Build.VERSION.SDK_INT >= 29) {
                    req.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, "Carsai Academy/Certificados/" + name);
                } else {
                    req.setDestinationInExternalFilesDir(this, Environment.DIRECTORY_DOWNLOADS, "Carsai Academy/Certificados/" + name);
                }
            } else if (Build.VERSION.SDK_INT >= 29) {
                req.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, name);
            } else {
                req.setDestinationInExternalFilesDir(this, Environment.DIRECTORY_DOWNLOADS, name);
            }
            DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
            carsaiDownloadId = dm.enqueue(req);
            carsaiRegisterInstallReceiver();
        } catch (Exception e) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            } catch (Exception ignored) {
            }
        }
    }

    private void carsaiRegisterInstallReceiver() {
        BroadcastReceiver r = new BroadcastReceiver() {
            @Override
            public void onReceive(Context ctx, Intent intent) {
                long id = intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1);
                if (id == carsaiDownloadId) carsaiOpenInstaller(id);
            }
        };
        IntentFilter f = new IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE);
        try {
            ContextCompat.registerReceiver(this, r, f, ContextCompat.RECEIVER_NOT_EXPORTED);
        } catch (Throwable t) {
            try {
                registerReceiver(r, f);
            } catch (Exception ignored) {
            }
        }
    }

    private void carsaiOpenInstaller(long id) {
        try {
            DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
            Uri uri = dm.getUriForDownloadedFile(id);
            if (uri == null) return;
            Intent it = new Intent(Intent.ACTION_VIEW);
            it.setDataAndType(uri, "application/vnd.android.package-archive");
            it.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(it);
        } catch (Exception e) {
            // sem auto-abrir: a notificação «Download concluído» continua utilizável
        }
    }

    private static String carsaiFileName(String contentDisposition, String url) {
        String name = null;
        if (contentDisposition != null) {
            int i = contentDisposition.indexOf("filename*=");
            if (i >= 0) {
                String v = contentDisposition.substring(i + 10);
                int q = v.indexOf("''");
                if (q >= 0) {
                    try {
                        name = java.net.URLDecoder.decode(v.substring(q + 2), "UTF-8");
                    } catch (Exception ignored) {
                    }
                }
            }
            if (name == null || name.length() == 0) {
                int i2 = contentDisposition.indexOf("filename=");
                if (i2 >= 0) {
                    String v = contentDisposition.substring(i2 + 9).trim();
                    if (v.startsWith("\\"")) {
                        int e = v.indexOf('"', 1);
                        if (e > 0) name = v.substring(1, e);
                    } else {
                        int sc = v.indexOf(';');
                        name = (sc > 0 ? v.substring(0, sc) : v).trim();
                    }
                }
            }
        }
        if (name == null || name.length() == 0) {
            try {
                String p = Uri.parse(url).getLastPathSegment();
                if (p != null && p.length() > 0) name = p;
            } catch (Exception ignored) {
            }
        }
        if (name == null || name.length() == 0) name = "CarsaiAcademy.apk";
        return name.replaceAll("[^A-Za-z0-9._-]", "_");
    }
}
`
    writeFileSync(mainPath, MAIN_DL)
    done.push(`download listener (${path.relative(AND, mainPath)})`)
  }
} catch (e) {
  console.warn(`⚠️ download listener: ${e.message}`)
}

// permissão de instalação (o DownloadManager termina → a app abre o instalador)
try {
  let manifest = readFileSync(manifestPath, 'utf8')
  if (manifest.includes('REQUEST_INSTALL_PACKAGES')) {
    done.push('permissão install (já aplicada)')
  } else {
    const anchor = manifest.indexOf('<uses-permission android:name="android.permission.INTERNET" />')
    if (anchor === -1) throw new Error('INTERNET permission não encontrada')
    const PERM = '    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />\n'
    manifest = manifest.slice(0, anchor) + PERM + manifest.slice(anchor)
    writeFileSync(manifestPath, manifest)
    done.push('permissão REQUEST_INSTALL_PACKAGES')
  }
} catch (e) {
  console.warn(`⚠️ permissão install: ${e.message}`)
}

// ── 3. versão no build.gradle ────────────────────────────────────────────────
// v2.97.1: defesa em profundidade — o Gradle REJEITA versionCode 0 em configure
// («should be a positive integer»). Só escrevemos versionCode quando é inteiro
// POSITIVO; se CAP_VERSION_CODE vier vazio/0 (corrida em branch / clone raso),
// derivamos da versão X.Y.Z (major*10000+minor*100+patch, igual ao workflow);
// se nem isso houver, mantém-se o 1 do template — NUNCA 0.
const gradlePath = path.join(AND, 'app', 'build.gradle')
let gradle = readFileSync(gradlePath, 'utf8')
if (version && /^\d+\.\d+\.\d+$/.test(version)) {
  gradle = gradle.replace(/versionName "[^"]*"/, `versionName "${version}"`)
  if (!gradle.includes(`versionName "${version}"`)) console.warn('⚠️ versionName não encontrado no template')
}
let vcodeFinal = /^\d+$/.test(vcode) ? parseInt(vcode, 10) : 0
if ((!vcodeFinal || vcodeFinal < 1) && version && /^\d+\.\d+\.\d+$/.test(version)) {
  const [maj, min, pat] = version.split('.').map(Number)
  vcodeFinal = maj * 10000 + min * 100 + pat
}
if (vcodeFinal > 0) {
  gradle = gradle.replace(/versionCode \d+/, `versionCode ${vcodeFinal}`)
} else {
  console.warn('⚠️ CAP_VERSION_CODE inválido/ausente e versão X.Y.Z não derivável — mantém versionCode 1 do template (0 seria rejeitado pelo Gradle)')
}
writeFileSync(gradlePath, gradle)
done.push(`version ${version || '(mantém)'}+${vcodeFinal > 0 ? vcodeFinal : 'template 1'}`)

// ── 3.b jniLibs extraídos (terminal Alpine real — proot) — v2.174 (ER) ───────
// PT: o plugin carsai-capacitor-alpine-terminal embala libproot-xed.so,
//     libproot.so, libproot32.so e libtalloc.so como jniLibs. Com o packaging
//     moderno (useLegacyPackaging=false) os .so ficam DENTRO do APK e o
//     nativeLibraryDir não recebe ficheiros — o proot não pode ser executado
//     (targetSdk ≥ 29 só permite exec() no nativeLibraryDir). Forçamos a
//     extracção com useLegacyPackaging=true (idempotente).
const ANDROID_BLOCK_RE = /^\s*android\s*\{.*$/m
if (gradle.includes('useLegacyPackaging')) {
  done.push('jniLibs extracção (já aplicada)')
} else if (ANDROID_BLOCK_RE.test(gradle)) {
  gradle = gradle.replace(ANDROID_BLOCK_RE, (m) => `${m}
    // v2.174 (ER): extrai os binários lib*.so do terminal Alpine real (proot)
    // para o nativeLibraryDir — sem isto ficam dentro do APK e o exec() falha
    packagingOptions {
        jniLibs {
            useLegacyPackaging = true
        }
    }`)
  writeFileSync(gradlePath, gradle)
  done.push('jniLibs extracção (useLegacyPackaging)')
} else {
  console.warn('⚠️ bloco android { não encontrado no build.gradle — extracção de jniLibs ignorada')
}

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
            // v2.110 fix-2: findProperty com fallback — o build.gradle é
            // avaliado TAMBÉM no assembleDebug (que não recebe -PCARSAI_*);
            // propriedades ausentes não podem matar a configuração
            storeFile file(findProperty('CARSAI_STORE_FILE') ?: 'unused.keystore')
            storePassword (findProperty('CARSAI_STORE_PASSWORD') ?: '')
            keyAlias (findProperty('CARSAI_KEY_ALIAS') ?: 'carsailms')
            keyPassword (findProperty('CARSAI_KEY_PASSWORD') ?: '')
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
