// Carsai LMS — v2.115.0: página pública de DOWNLOAD com TODOS OS TIPOS
// (dono: «deve ter todos tipos» + «não precisa baixar automaticamente, deve se
// clicar em baixar») — 3 cartões (Android/Windows/Linux), cada um com 2 botões.
// v2.115: os FICHEIROS saíram da base de dados (site_settings estava em 93% da
// quota de 500 MB) e vivem nos GitHub Release Assets — o clique abre
// /api/app-download?kind=… que faz streaming do ficheiro (sem montar nada no
// browser). v2.115.1 (dono: «precisamos tirar para que só use releases»): o
// caminho legado (partes base64 em site_settings) foi REMOVIDO — esta página
// serve ficheiros EXCLUSIVAMENTE dos GitHub Release Assets; da BD vem só a
// meta (~2 KB/tipo) para mostrar versão/tamanho nos cartões.
// PT: O repo GitHub é PRIVADO — o visitante nunca vê o GitHub; o servidor
//     serve o binário em streaming com o token guardado na própria plataforma.
'use client'

import React, { useCallback, useEffect, useState } from 'react'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

type Kind =
  | 'android' | 'android_beta'
  | 'windows' | 'win_portable'
  | 'linux' | 'lin_deb'

// v2.115.1: só a CHAVE da meta (a meta aponta ao asset da GitHub Release) —
// as partes base64 legado (app_*_part_*) deixaram de existir
const KIND_META: Record<Kind, string> = {
  android: 'app_release_meta',
  android_beta: 'app_beta_meta',
  windows: 'app_desktop_win_meta',
  win_portable: 'app_win_portable_meta',
  linux: 'app_desktop_lin_meta',
  lin_deb: 'app_lin_deb_meta',
}

interface Meta {
  version?: string
  filename?: string
  size?: number
  // v2.115: a meta aponta ao GitHub Release Asset (ficheiro fora da BD)
  tag?: string
  asset?: string
  asset_id?: number
  source?: string
}

function restHeaders(): HeadersInit {
  return { apikey: ANON, Authorization: `Bearer ${ANON}`, Accept: 'application/json' }
}

async function fetchMeta(kind: Kind): Promise<Meta | null> {
  const url = `${SUPABASE_URL}/rest/v1/site_settings?select=value&key=eq.${KIND_META[kind]}`
  const res = await fetch(url, { headers: restHeaders() })
  if (!res.ok) throw new Error(`meta ${res.status}`)
  const rows = (await res.json()) as { value?: Meta }[]
  return rows?.[0]?.value ?? null
}

// ── i18n inline ×8 (página standalone — fora dos dicionários da app) ─────────
type Strings = {
  title: string; sub: string; pick: string
  vRel: string; vBeta: string; vInst: string; vPort: string; vApp: string; vDeb: string
  na: string; prep: string
  okA: string; okW: string; okL: string; again: string; err: string; foot: string
  rec: string; betaNote: string; relNote: string
}
const L: Record<string, Strings> = {
  pt: {
    title: 'Aplicações Carsai LMS', sub: 'Descarregue a versão mais recente, direto da plataforma oficial',
    pick: 'Escolha o tipo de ficheiro e clique em «Descarregar»',
    vRel: 'APK Release', vBeta: 'APK Beta', vInst: 'Instalador', vPort: 'Portátil', vApp: 'AppImage', vDeb: 'Pacote .deb',
    na: 'Ainda não disponível', prep: 'A preparar…',
    okA: 'Descarregado. Abra a notificação (ou a pasta Descargas) e toque em instalar. Se o Android avisar, autorize «Instalar apps desconhecidas» para o navegador.',
    okW: 'Descarregado. Execute o ficheiro .exe para instalar — se o Windows avisar, clique «Mais informações» → «Executar mesmo assim».',
    okL: 'Descarregado. No AppImage: chmod +x ficheiro e execute-o. No .deb: sudo dpkg -i ficheiro.deb.',
    again: 'Descarregar de novo', err: 'Não foi possível descarregar',
    rec: 'Recomendado para o seu sistema', betaNote: 'para testes', relNote: 'estável',
    foot: 'Carsai Mozambique · Carsai LMS — descarregamento seguro através da plataforma oficial',
  },
  en: {
    title: 'Carsai LMS apps', sub: 'Get the latest version, straight from the official platform',
    pick: 'Pick a file type and click “Download”',
    vRel: 'APK Release', vBeta: 'APK Beta', vInst: 'Installer', vPort: 'Portable', vApp: 'AppImage', vDeb: '.deb package',
    na: 'Not available yet', prep: 'Preparing…',
    okA: 'Downloaded. Open the notification (or Downloads) and tap to install. If Android asks, allow “Install unknown apps” for your browser.',
    okW: 'Downloaded. Run the .exe to install — if Windows warns, click “More info” → “Run anyway”.',
    okL: 'Downloaded. AppImage: chmod +x file and run it. .deb: sudo dpkg -i file.deb.',
    again: 'Download again', err: 'Could not download',
    rec: 'Recommended for your system', betaNote: 'for testing', relNote: 'stable',
    foot: 'Carsai Mozambique · Carsai LMS — secure download through the official platform',
  },
  es: {
    title: 'Aplicaciones Carsai LMS', sub: 'Descarga la versión más reciente, directo de la plataforma oficial',
    pick: 'Elige el tipo de archivo y pulsa «Descargar»',
    vRel: 'APK Release', vBeta: 'APK Beta', vInst: 'Instalador', vPort: 'Portátil', vApp: 'AppImage', vDeb: 'Paquete .deb',
    na: 'Todavía no disponible', prep: 'Preparando…',
    okA: 'Descargado. Abre la notificación (o Descargas) y toca para instalar. Si Android avisa, permite «Instalar apps desconocidas» para el navegador.',
    okW: 'Descargado. Ejecuta el .exe para instalar — si Windows avisa, pulsa «Más información» → «Ejecutar de todas formas».',
    okL: 'Descargado. AppImage: chmod +x archivo y ejecútalo. .deb: sudo dpkg -i archivo.deb.',
    again: 'Descargar de nuevo', err: 'No se pudo descargar',
    rec: 'Recomendado para tu sistema', betaNote: 'para pruebas', relNote: 'estable',
    foot: 'Carsai Mozambique · Carsai LMS — descarga segura a través de la plataforma oficial',
  },
  fr: {
    title: 'Applications Carsai LMS', sub: 'Téléchargez la dernière version, directement depuis la plateforme officielle',
    pick: 'Choisissez le type de fichier et cliquez sur « Télécharger »',
    vRel: 'APK Release', vBeta: 'APK Beta', vInst: 'Installateur', vPort: 'Portable', vApp: 'AppImage', vDeb: 'Paquet .deb',
    na: 'Pas encore disponible', prep: 'Préparation…',
    okA: 'Téléchargé. Ouvrez la notification (ou Téléchargements) et touchez pour installer. Si Android le demande, autorisez « Installer des applications inconnues » pour le navigateur.',
    okW: 'Téléchargé. Exécutez le .exe pour installer — si Windows avertit, cliquez « Plus d’infos » → « Exécuter quand même ».',
    okL: 'Téléchargé. AppImage : chmod +x fichier puis exécutez-le. .deb : sudo dpkg -i fichier.deb.',
    again: 'Télécharger à nouveau', err: 'Impossible de télécharger',
    rec: 'Recommandé pour votre système', betaNote: 'pour tester', relNote: 'stable',
    foot: 'Carsai Mozambique · Carsai LMS — téléchargement sécurisé via la plateforme officielle',
  },
  de: {
    title: 'Carsai-LMS-Apps', sub: 'Hol dir die neueste Version, direkt von der offiziellen Plattform',
    pick: 'Dateityp wählen und auf „Herunterladen“ klicken',
    vRel: 'APK Release', vBeta: 'APK Beta', vInst: 'Installer', vPort: 'Portable', vApp: 'AppImage', vDeb: '.deb-Paket',
    na: 'Noch nicht verfügbar', prep: 'Wird vorbereitet…',
    okA: 'Geladen. Öffne die Benachrichtigung (oder Downloads) und tippe zum Installieren. Wenn Android fragt, erlaube „Unbekannte Apps installieren“ für den Browser.',
    okW: 'Geladen. Führe die .exe aus, um zu installieren — wenn Windows warnt, klicke „Weitere Informationen“ → „Trotzdem ausführen“.',
    okL: 'Geladen. AppImage: chmod +x datei und ausführen. .deb: sudo dpkg -i datei.deb.',
    again: 'Erneut herunterladen', err: 'Download fehlgeschlagen',
    rec: 'Für dein System empfohlen', betaNote: 'zum Testen', relNote: 'stabil',
    foot: 'Carsai Mozambique · Carsai LMS — sicherer Download über die offizielle Plattform',
  },
  sw: {
    title: 'Programu za Carsai LMS', sub: 'Pakua toleo jipya zaidi, moja kwa moja kutoka jukwaa rasmi',
    pick: 'Chagua aina ya faili kisha bofya «Pakua»',
    vRel: 'APK Release', vBeta: 'APK Beta', vInst: 'Kisakinishi', vPort: 'Portable', vApp: 'AppImage', vDeb: 'Furushi .deb',
    na: 'Haipatikani bado', prep: 'Inaandaliwa…',
    okA: 'Imepakuliwa. Fungua arifa (au Folda ya Vipakuliwa) na gusa kusakinisha. Ikiwa Android inaonya, ruhusu «Kusakinisha programu zisizojulikana» kwa kivinjari.',
    okW: 'Imepakuliwa. Endesha faili ya .exe kusakinisha — ikiwa Windows inaonya, bofya «Taarifa zaidi» → «Endesha hata hivyo».',
    okL: 'Imepakuliwa. AppImage: chmod +x faili kisha iendeshe. .deb: sudo dpkg -i faili.deb.',
    again: 'Pakua tena', err: 'Imeshindikana kupakua',
    rec: 'Inapendekezwa kwa mfumo wako', betaNote: 'kwa majaribio', relNote: 'imara',
    foot: 'Carsai Mozambique · Carsai LMS — kupakua salama kupitia jukwaa rasmi',
  },
  ar: {
    title: 'تطبيقات كارساي LMS', sub: 'نزّل أحدث إصدار، مباشرة من المنصة الرسمية',
    pick: 'اختر نوع الملف ثم انقر «تنزيل»',
    vRel: 'APK Release', vBeta: 'APK Beta', vInst: 'المُثبِّت', vPort: 'محمول', vApp: 'AppImage', vDeb: 'حزمة ‎.deb',
    na: 'غير متوفر بعد', prep: 'جارٍ التحضير…',
    okA: 'تم التنزيل. افتح الإشعار (أو مجلد التنزيلات) وانقر للتثبيت. إذا تنبه أندرويد، اسمح بـ«تثبيت تطبيقات غير معروفة» للمتصفح.',
    okW: 'تم التنزيل. شغّل ملف ‎.exe للتثبيت — إذا حذّرك ويندوز، انقر «معلومات أكثر» ← «تشغيل على أي حال».',
    okL: 'تم التنزيل. AppImage: chmod +x الملف ثم شغّله. ‏.deb: sudo dpkg -i الملف.',
    again: 'تنزيل مرة أخرى', err: 'تعذّر التنزيل',
    rec: 'موصى به لنظامك', betaNote: 'للتجربة', relNote: 'مستقر',
    foot: 'كارساي موزمبيق · كارساي LMS — تنزيل آمن عبر المنصة الرسمية',
  },
  zh: {
    title: 'Carsai LMS 应用', sub: '从官方平台直接获取最新版本',
    pick: '选择文件类型，然后点击「下载」',
    vRel: 'APK Release', vBeta: 'APK Beta', vInst: '安装程序', vPort: '便携版', vApp: 'AppImage', vDeb: '.deb 包',
    na: '尚未提供', prep: '准备中…',
    okA: '已下载。打开通知（或“下载”文件夹）并点按安装。如安卓提示，请为浏览器允许“安装未知应用”。',
    okW: '已下载。运行 .exe 文件进行安装——如 Windows 提示，请点击“更多信息”→“仍要运行”。',
    okL: '已下载。AppImage：chmod +x 文件后运行。.deb：sudo dpkg -i 文件。',
    again: '再次下载', err: '下载失败',
    rec: '为您的系统推荐', betaNote: '用于测试', relNote: '稳定',
    foot: 'Carsai Mozambique · Carsai LMS — 经官方平台安全下载',
  },
}

function pickLang(): { code: string; s: Strings } {
  try {
    const url = new URL(window.location.href)
    const fromUrl = url.searchParams.get('lang')
    const saved = fromUrl || localStorage.getItem('carsai_lang') || ''
    const nav = (saved || navigator.language || 'pt').toLowerCase()
    if (nav.startsWith('pt')) return { code: 'pt', s: L.pt }
    if (nav.startsWith('en')) return { code: 'en', s: L.en }
    if (nav.startsWith('es')) return { code: 'es', s: L.es }
    if (nav.startsWith('fr')) return { code: 'fr', s: L.fr }
    if (nav.startsWith('de')) return { code: 'de', s: L.de }
    if (nav.startsWith('sw')) return { code: 'sw', s: L.sw }
    if (nav.startsWith('ar')) return { code: 'ar', s: L.ar }
    if (nav.startsWith('zh')) return { code: 'zh', s: L.zh }
  } catch { /* SSR/privacy mode */ }
  return { code: 'pt', s: L.pt }
}

// v2.113: SÓ destaca o sistema do visitante (badge «recomendado») — NÃO
// descarrega nada automaticamente (dono: «não precisa baixar automaticamente,
// deve se clicar em baixar»)
function detectPlatform(): 'android' | 'windows' | 'linux' {
  const ua = navigator.userAgent || ''
  if (/android/i.test(ua)) return 'android'
  if (/windows|win64|win32/i.test(ua)) return 'windows'
  if (/linux/i.test(ua) && !/android/i.test(ua)) return 'linux'
  return 'android'
}

// Ícones SVG próprios (emoji de plataformas não renderiza em Android/Windows)
function IconAndroid({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M6.6 9.2c.6 0 1 .4 1 1v4.6a1 1 0 1 1-2 0v-4.6c0-.6.4-1 1-1Zm10.8 0c.6 0 1 .4 1 1v4.6a1 1 0 1 1-2 0v-4.6c0-.6.4-1 1-1Zm-8.2 6.1c0-.7.6-1.3 1.3-1.3h3c.7 0 1.3.6 1.3 1.3v.4a1 1 0 0 1-1 1h-3.6a1 1 0 0 1-1-1v-.4Z" />
      <path d="M7.9 8.1a4.6 4.6 0 0 1 8.2 0v.2H7.9v-.2Zm-1.5-.4L5.2 5.9a.4.4 0 0 1 .7-.4l1.2 1.9a5.9 5.9 0 0 1 4.9-1.5c1.8.2 3.4.7 4.6 1.5L17.8 5.5a.4.4 0 0 1 .7.4l-1.2 1.8" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="10" cy="6.4" r=".8" /><circle cx="14" cy="6.4" r=".8" />
    </svg>
  )
}
function IconWindows({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M3 5.5 10.5 4.4v7.1H3V5.5Zm0 13 7.5 1.1v-7H3v5.9ZM11.7 4.2 21 3v8.5h-9.3V4.2Zm0 15.6L21 21v-8.5h-9.3v7.3Z" />
    </svg>
  )
}
function IconLinux({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2c2.6 0 4.2 2 4.2 4.6 0 1.7-.3 3-.9 4.3-.4 1 .1 1.7 1.2 2.9 1.6 1.7 2.7 3.2 2.7 5 0 1.6-1.3 2.7-3.4 3-.9.2-2.3.2-3.8.2s-2.9 0-3.8-.2c-2.1-.3-3.4-1.4-3.4-3 0-1.8 1.1-3.3 2.7-5 1.1-1.2 1.6-1.9 1.2-2.9-.6-1.3-.9-2.6-.9-4.3C7.8 4 9.4 2 12 2Z" />
      <circle cx="10.2" cy="6.3" r="1" fill="#fff" /><circle cx="13.8" cy="6.3" r="1" fill="#fff" />
      <path d="M10.6 8.6h2.8l-1.4 1.6-1.4-1.6Z" fill="#fff" />
    </svg>
  )
}

type Platform = 'android' | 'windows' | 'linux'
const ICONS: Record<Platform, (p: { className?: string }) => React.ReactNode> = {
  android: IconAndroid, windows: IconWindows, linux: IconLinux,
}
const NAMES: Record<Platform, Record<string, string>> = {
  android: { pt: 'Android', en: 'Android', es: 'Android', fr: 'Android', de: 'Android', sw: 'Android', ar: 'أندرويد', zh: '安卓' },
  windows: { pt: 'Windows', en: 'Windows', es: 'Windows', fr: 'Windows', de: 'Windows', sw: 'Windows', ar: 'ويندوز', zh: 'Windows' },
  linux: { pt: 'Linux', en: 'Linux', es: 'Linux', fr: 'Linux', de: 'Linux', sw: 'Linux', ar: 'لينكس', zh: 'Linux' },
}

// v2.113: os 2 ficheiros de cada plataforma (ordem = ordem dos botões)
const VARIANTS: Record<Platform, { kind: Kind; key: 'vRel' | 'vBeta' | 'vInst' | 'vPort' | 'vApp' | 'vDeb' }[]> = {
  android: [{ kind: 'android', key: 'vRel' }, { kind: 'android_beta', key: 'vBeta' }],
  windows: [{ kind: 'windows', key: 'vInst' }, { kind: 'win_portable', key: 'vPort' }],
  linux: [{ kind: 'linux', key: 'vApp' }, { kind: 'lin_deb', key: 'vDeb' }],
}

export default function DownloadAppPage() {
  const [lang, setLang] = useState<{ code: string; s: Strings }>({ code: 'pt', s: L.pt })
  const [metas, setMetas] = useState<Partial<Record<Kind, Meta>>>({})
  const [state, setState] = useState<'idle' | 'working' | 'done' | 'error'>('idle')
  const [activeKind, setActiveKind] = useState<Kind | null>(null)
  const [error, setError] = useState('')
  const [platform, setPlatform] = useState<Platform>('android')

  const download = useCallback(async (kind: Kind) => {
    if (state === 'working') return
    setState('working')
    setActiveKind(kind)
    setError('')
    try {
      const m = metas[kind]
      if (!m?.version) throw new Error('nenhuma versão publicada ainda')
      // v2.115.1: SÓ GitHub Releases (dono: «precisamos tirar para que só use
      // releases») — o browser descarrega em NATIVO via /api/app-download
      // (streaming do servidor com o token da plataforma; sem JS a montar nada)
      const a = document.createElement('a')
      a.href = `/api/app-download?kind=${kind}`
      a.download = m.filename || `CarsaiLMS-v${m.version}`
      document.body.appendChild(a)
      a.click()
      a.remove()
      setState('done')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'erro inesperado')
      setState('error')
    }
  }, [state, metas])

  useEffect(() => {
    let alive = true
    // v2.115: react-hooks v7 proíbe setState síncrono no corpo do efeito —
    // língua/plataforma (sync, locais) entram por timeout 0
    const t = setTimeout(() => {
      if (!alive) return
      setLang(pickLang())
      setPlatform(detectPlatform())
    }, 0)
    ;(async () => {
      try {
        const [a, b, w, wp, l, deb] = await Promise.all([
          fetchMeta('android'), fetchMeta('android_beta'),
          fetchMeta('windows'), fetchMeta('win_portable'),
          fetchMeta('linux'), fetchMeta('lin_deb'),
        ])
        if (!alive) return
        setMetas({ android: a ?? undefined, android_beta: b ?? undefined, windows: w ?? undefined, win_portable: wp ?? undefined, linux: l ?? undefined, lin_deb: deb ?? undefined })
      } catch { /* cartões ficam «não disponível» */ }
    })()
    return () => { alive = false; clearTimeout(t) }
  }, [])

  const s = lang.s
  const rtl = lang.code === 'ar'
  const platforms: Platform[] = ['android', 'windows', 'linux']
  const okMsg = (p: Platform) => (p === 'android' ? s.okA : p === 'windows' ? s.okW : s.okL)
  const sizeOf = (m?: Meta) => (m?.size ? `${(m.size / 1048576).toFixed(1)} MB` : '')
  const versionOf = (p: Platform) => {
    for (const v of VARIANTS[p]) { const m = metas[v.kind]; if (m?.version) return m.version }
    return null
  }

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="min-h-screen bg-gradient-to-b from-orange-50 to-white dark:from-[#1c0f08] dark:to-[#0d0603] flex items-center justify-center p-6">
      <div className="max-w-3xl w-full text-center space-y-5 carsai-page-in">
        <img src="/brand/logo-print.jpg" alt="Carsai LMS" className="h-16 w-auto mx-auto" />
        <h1 className="text-2xl md:text-3xl font-black text-[#431407] dark:text-orange-100">{s.title}</h1>
        <p className="text-sm text-[#78350f]/80 dark:text-orange-200/70">{s.sub}</p>
        <p className="text-xs text-[#78350f]/70 dark:text-orange-200/60">{s.pick}</p>

        <div className="grid gap-4 md:grid-cols-3 text-start" dir={rtl ? 'rtl' : 'ltr'}>
          {platforms.map((p, idx) => {
            const Icon = ICONS[p]
            const rec = platform === p
            const ver = versionOf(p)
            return (
              <div
                key={p}
                data-testid={`dl-card-${p}`}
                className={`carsai-pop relative rounded-2xl border bg-white/80 dark:bg-white/5 backdrop-blur p-5 flex flex-col items-center gap-3 shadow-sm ${rec ? 'border-orange-500/70 ring-1 ring-orange-500/40' : 'border-orange-200/60 dark:border-orange-900/40'}`}
                style={{ animationDelay: `${idx * 120}ms` }}
              >
                {rec && (
                  <span className="absolute -top-2.5 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 rounded-full bg-orange-600 text-white text-[9px] font-bold uppercase tracking-wide px-2.5 py-0.5 whitespace-nowrap">
                    {s.rec}
                  </span>
                )}
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-orange-600/10 text-orange-700 dark:text-orange-300">
                  <Icon className="h-7 w-7" />
                </span>
                <span className="font-bold text-[#431407] dark:text-orange-50">{NAMES[p][lang.code] || NAMES[p].pt}</span>
                {ver ? (
                  <span className="text-xs text-[#78350f]/80 dark:text-orange-200/70">v{ver}</span>
                ) : (
                  <span className="text-xs text-muted-foreground">{s.na}</span>
                )}
                <div className="w-full space-y-2 mt-1">
                  {VARIANTS[p].map(({ kind, key }) => {
                    const m = metas[kind]
                    const isWorking = state === 'working' && activeKind === kind
                    const isDone = state === 'done' && activeKind === kind
                    const sz = sizeOf(m)
                    return (
                      <div key={kind} className="w-full">
                        <button
                          onClick={() => void download(kind)}
                          disabled={state === 'working' || !m?.version}
                          data-testid={`dl-btn-${kind}`}
                          className="w-full rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold px-3 py-2.5 text-sm transition-colors"
                        >
                          {isWorking ? s.prep : isDone ? s.again : m?.version ? s[key] : s.na}
                        </button>
                        {(m?.version || sz) && (
                          <p className="text-[10px] text-center text-[#78350f]/60 dark:text-orange-200/50 mt-0.5" data-testid={`dl-sub-${kind}`}>
                            {key === 'vBeta' ? s.betaNote : key === 'vRel' ? s.relNote : ''}{sz ? `${key === 'vBeta' || key === 'vRel' ? ' · ' : ''}${sz}` : ''}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        {state === 'done' && activeKind && (
          <p className="text-sm text-emerald-700 dark:text-emerald-400" data-testid="download-app-done">
            {okMsg(VARIANTS.android.some((v) => v.kind === activeKind) ? 'android' : VARIANTS.windows.some((v) => v.kind === activeKind) ? 'windows' : 'linux')}
          </p>
        )}
        {state === 'error' && (
          <p className="text-sm text-rose-600 dark:text-rose-400" data-testid="download-app-error">
            {s.err}: {error}
          </p>
        )}
        <p className="text-xs text-muted-foreground pt-2">{s.foot}</p>
      </div>
    </div>
  )
}
