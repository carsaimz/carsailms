// Carsai Academy — v2.122.0: página pública de DOWNLOAD com TODOS OS TIPOS
// v2.122 (regra: «adicione botão para voltar para home ou header e footer na
// página de download (e logo deve ser sem fundo)»): LOGO TRANSPARENTE
// (/brand/logo.png — vermelho sem caixa branca) + BOTÃO «Voltar ao início»
// fixo no canto superior + link para a home no rodapé (a página é standalone,
// fora do header/footer do site — o botão cumpre o papel do header).
// (regra: «deve ter todos tipos» + «não precisa baixar automaticamente, deve se
// clicar em baixar») — 3 cartões (Android/Windows/Linux), cada um com 2 botões.
// v2.115: os FICHEIROS saíram da base de dados (site_settings estava em 93% da
// quota de 500 MB) e vivem nos GitHub Release Assets — o clique abre
// /api/app-download?kind=… que faz streaming do ficheiro (sem montar nada no
// browser). v2.115.1 (regra: «precisamos tirar para que só use releases»): o
// caminho legado (partes base64 em site_settings) foi REMOVIDO — esta página
// serve ficheiros EXCLUSIVAMENTE dos GitHub Release Assets; da BD vem só a
// meta (~2 KB/tipo) para mostrar versão/tamanho nos cartões.
// PT: O repo GitHub é PRIVADO — o visitante nunca vê o GitHub; o servidor
//     serve o binário em streaming com o token guardado na própria plataforma.
'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { getSupabasePublishableKey, getSupabaseUrl } from '@/lib/env-supabase'

// v2.183: leitura via env-supabase — aceita também os nomes da integração
// Supabase↔Vercel (SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY) além dos clássicos
const SUPABASE_URL = getSupabaseUrl()
const ANON = getSupabasePublishableKey()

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
  rec: string; recLong: string; betaNote: string; relNote: string
  home: string
  nov: string; novEmpty: string
  // v2.156 (CN): TABS + VERSÕES ANTERIORES
  how: string; prev: string; prevEmpty: string; latest: string
}
const L: Record<string, Strings> = {
  pt: {
    title: 'Aplicações Carsai Academy', sub: 'Descarregue a versão mais recente, direto da plataforma oficial',
    pick: 'Escolha o tipo de ficheiro e clique em «Descarregar»',
    vRel: 'APK Release', vBeta: 'APK Beta', vInst: 'Instalador', vPort: 'Portátil', vApp: 'AppImage', vDeb: 'Pacote .deb',
    na: 'Ainda não disponível', prep: 'A preparar…',
    okA: 'Descarregado. Abra a notificação (ou a pasta Descargas) e toque em instalar. Se o Android avisar, autorize «Instalar apps desconhecidas» para o navegador.',
    okW: 'Descarregado. Execute o ficheiro .exe para instalar — se o Windows avisar, clique «Mais informações» → «Executar mesmo assim».',
    okL: 'Descarregado. No AppImage: chmod +x ficheiro e execute-o. No .deb: sudo dpkg -i ficheiro.deb.',
    again: 'Descarregar de novo', err: 'Não foi possível descarregar',
    // v2.157 (CP): badge compacto — o rótulo comprimia o nome/versão letra a letra
    rec: 'Recomendado', recLong: 'Recomendado para o seu sistema', betaNote: 'para testes', relNote: 'estável',
    home: 'Voltar ao início',
    foot: 'Carsai Mozambique · Carsai Academy — descarregamento seguro através da plataforma oficial',
    nov: 'Novidades da versão', novEmpty: 'Sem novidades publicadas para esta versão.',
    how: 'Como instalar', prev: 'Versões anteriores', prevEmpty: 'Ainda não há versões anteriores desta plataforma.', latest: 'mais recente',
  },
  en: {
    title: 'Carsai Academy apps', sub: 'Get the latest version, straight from the official platform',
    pick: 'Pick a file type and click “Download”',
    vRel: 'APK Release', vBeta: 'APK Beta', vInst: 'Installer', vPort: 'Portable', vApp: 'AppImage', vDeb: '.deb package',
    na: 'Not available yet', prep: 'Preparing…',
    okA: 'Downloaded. Open the notification (or Downloads) and tap to install. If Android asks, allow “Install unknown apps” for your browser.',
    okW: 'Downloaded. Run the .exe to install — if Windows warns, click “More info” → “Run anyway”.',
    okL: 'Downloaded. AppImage: chmod +x file and run it. .deb: sudo dpkg -i file.deb.',
    again: 'Download again', err: 'Could not download',
    rec: 'Recommended', recLong: 'Recommended for your system', betaNote: 'for testing', relNote: 'stable',
    home: 'Back to home',
    foot: 'Carsai Mozambique · Carsai Academy — secure download through the official platform',
    nov: "What's new in this version", novEmpty: 'No release notes published for this version yet.',
    how: 'How to install', prev: 'Previous versions', prevEmpty: 'No previous versions of this platform yet.', latest: 'latest',
  },
  es: {
    title: 'Aplicaciones Carsai Academy', sub: 'Descarga la versión más reciente, directo de la plataforma oficial',
    pick: 'Elige el tipo de archivo y pulsa «Descargar»',
    vRel: 'APK Release', vBeta: 'APK Beta', vInst: 'Instalador', vPort: 'Portátil', vApp: 'AppImage', vDeb: 'Paquete .deb',
    na: 'Todavía no disponible', prep: 'Preparando…',
    okA: 'Descargado. Abre la notificación (o Descargas) y toca para instalar. Si Android avisa, permite «Instalar apps desconocidas» para el navegador.',
    okW: 'Descargado. Ejecuta el .exe para instalar — si Windows avisa, pulsa «Más información» → «Ejecutar de todas formas».',
    okL: 'Descargado. AppImage: chmod +x archivo y ejecútalo. .deb: sudo dpkg -i archivo.deb.',
    again: 'Descargar de nuevo', err: 'No se pudo descargar',
    rec: 'Recomendado', recLong: 'Recomendado para tu sistema', betaNote: 'para pruebas', relNote: 'estable',
    home: 'Volver al inicio',
    foot: 'Carsai Mozambique · Carsai Academy — descarga segura a través de la plataforma oficial',
    nov: 'Novedades de la versión', novEmpty: 'Aún no hay novedades publicadas para esta versión.',
    how: 'Cómo instalar', prev: 'Versiones anteriores', prevEmpty: 'Todavía no hay versiones anteriores de esta plataforma.', latest: 'más reciente',
  },
  fr: {
    title: 'Applications Carsai Academy', sub: 'Téléchargez la dernière version, directement depuis la plateforme officielle',
    pick: 'Choisissez le type de fichier et cliquez sur « Télécharger »',
    vRel: 'APK Release', vBeta: 'APK Beta', vInst: 'Installateur', vPort: 'Portable', vApp: 'AppImage', vDeb: 'Paquet .deb',
    na: 'Pas encore disponible', prep: 'Préparation…',
    okA: 'Téléchargé. Ouvrez la notification (ou Téléchargements) et touchez pour installer. Si Android le demande, autorisez « Installer des applications inconnues » pour le navigateur.',
    okW: 'Téléchargé. Exécutez le .exe pour installer — si Windows avertit, cliquez « Plus d’infos » → « Exécuter quand même ».',
    okL: 'Téléchargé. AppImage : chmod +x fichier puis exécutez-le. .deb : sudo dpkg -i fichier.deb.',
    again: 'Télécharger à nouveau', err: 'Impossible de télécharger',
    rec: 'Recommandé', recLong: 'Recommandé pour votre système', betaNote: 'pour tester', relNote: 'stable',
    home: 'Retour à l’accueil',
    foot: 'Carsai Mozambique · Carsai Academy — téléchargement sécurisé via la plateforme officielle',
    nov: 'Nouveautés de cette version', novEmpty: 'Pas encore de notes publiées pour cette version.',
    how: 'Comment installer', prev: 'Versions précédentes', prevEmpty: 'Pas encore de versions précédentes pour cette plateforme.', latest: 'plus récente',
  },
  de: {
    title: 'Carsai-Academy-Apps', sub: 'Hol dir die neueste Version, direkt von der offiziellen Plattform',
    pick: 'Dateityp wählen und auf „Herunterladen“ klicken',
    vRel: 'APK Release', vBeta: 'APK Beta', vInst: 'Installer', vPort: 'Portable', vApp: 'AppImage', vDeb: '.deb-Paket',
    na: 'Noch nicht verfügbar', prep: 'Wird vorbereitet…',
    okA: 'Geladen. Öffne die Benachrichtigung (oder Downloads) und tippe zum Installieren. Wenn Android fragt, erlaube „Unbekannte Apps installieren“ für den Browser.',
    okW: 'Geladen. Führe die .exe aus, um zu installieren — wenn Windows warnt, klicke „Weitere Informationen“ → „Trotzdem ausführen“.',
    okL: 'Geladen. AppImage: chmod +x datei und ausführen. .deb: sudo dpkg -i datei.deb.',
    again: 'Erneut herunterladen', err: 'Download fehlgeschlagen',
    rec: 'Empfohlen', recLong: 'Für dein System empfohlen', betaNote: 'zum Testen', relNote: 'stabil',
    home: 'Zurück zur Startseite',
    foot: 'Carsai Mozambique · Carsai Academy — sicherer Download über die offizielle Plattform',
    nov: 'Neu in dieser Version', novEmpty: 'Für diese Version gibt es noch keine Hinweise.',
    how: 'Installation', prev: 'Frühere Versionen', prevEmpty: 'Noch keine früheren Versionen dieser Plattform.', latest: 'neueste',
  },
  sw: {
    title: 'Programu za Carsai Academy', sub: 'Pakua toleo jipya zaidi, moja kwa moja kutoka jukwaa rasmi',
    pick: 'Chagua aina ya faili kisha bofya «Pakua»',
    vRel: 'APK Release', vBeta: 'APK Beta', vInst: 'Kisakinishi', vPort: 'Portable', vApp: 'AppImage', vDeb: 'Furushi .deb',
    na: 'Haipatikani bado', prep: 'Inaandaliwa…',
    okA: 'Imepakuliwa. Fungua arifa (au Folda ya Vipakuliwa) na gusa kusakinisha. Ikiwa Android inaonya, ruhusu «Kusakinisha programu zisizojulikana» kwa kivinjari.',
    okW: 'Imepakuliwa. Endesha faili ya .exe kusakinisha — ikiwa Windows inaonya, bofya «Taarifa zaidi» → «Endesha hata hivyo».',
    okL: 'Imepakuliwa. AppImage: chmod +x faili kisha iendeshe. .deb: sudo dpkg -i faili.deb.',
    again: 'Pakua tena', err: 'Imeshindikana kupakua',
    rec: 'Inapendekezwa', recLong: 'Inapendekezwa kwa mfumo wako', betaNote: 'kwa majaribio', relNote: 'imara',
    home: 'Rudi ukurasa wa mwanzo',
    foot: 'Carsai Mozambique · Carsai Academy — kupakua salama kupitia jukwaa rasmi',
    nov: 'Habari mpya za toleo', novEmpty: 'Hakuna taarifa mpya zilizochapishwa kwa toleo hili bado.',
    how: 'Jinsi ya kusakinisha', prev: 'Matoleo ya zamani', prevEmpty: 'Hakuna matoleo ya zamani ya jukwaa hili bado.', latest: 'mpya zaidi',
  },
  ar: {
    title: 'تطبيقات Carsai Academy', sub: 'نزّل أحدث إصدار، مباشرة من المنصة الرسمية',
    pick: 'اختر نوع الملف ثم انقر «تنزيل»',
    vRel: 'APK Release', vBeta: 'APK Beta', vInst: 'المُثبِّت', vPort: 'محمول', vApp: 'AppImage', vDeb: 'حزمة ‎.deb',
    na: 'غير متوفر بعد', prep: 'جارٍ التحضير…',
    okA: 'تم التنزيل. افتح الإشعار (أو مجلد التنزيلات) وانقر للتثبيت. إذا تنبه أندرويد، اسمح بـ«تثبيت تطبيقات غير معروفة» للمتصفح.',
    okW: 'تم التنزيل. شغّل ملف ‎.exe للتثبيت — إذا حذّرك ويندوز، انقر «معلومات أكثر» ← «تشغيل على أي حال».',
    okL: 'تم التنزيل. AppImage: chmod +x الملف ثم شغّله. ‏.deb: sudo dpkg -i الملف.',
    again: 'تنزيل مرة أخرى', err: 'تعذّر التنزيل',
    rec: 'موصى به', recLong: 'موصى به لنظامك', betaNote: 'للتجربة', relNote: 'مستقر',
    home: 'العودة إلى الصفحة الرئيسية',
    foot: 'كارساي موزمبيق · Carsai Academy — تنزيل آمن عبر المنصة الرسمية',
    nov: 'جديد هذا الإصدار', novEmpty: 'لا توجد ملاحظات منشورة لهذا الإصدار بعد.',
    how: 'طريقة التثبيت', prev: 'الإصدارات السابقة', prevEmpty: 'لا توجد إصدارات سابقة لهذه المنصة بعد.', latest: 'الأحدث',
  },
  zh: {
    title: 'Carsai Academy 应用', sub: '从官方平台直接获取最新版本',
    pick: '选择文件类型，然后点击「下载」',
    vRel: 'APK Release', vBeta: 'APK Beta', vInst: '安装程序', vPort: '便携版', vApp: 'AppImage', vDeb: '.deb 包',
    na: '尚未提供', prep: '准备中…',
    okA: '已下载。打开通知（或“下载”文件夹）并点按安装。如安卓提示，请为浏览器允许“安装未知应用”。',
    okW: '已下载。运行 .exe 文件进行安装——如 Windows 提示，请点击“更多信息”→“仍要运行”。',
    okL: '已下载。AppImage：chmod +x 文件后运行。.deb：sudo dpkg -i 文件。',
    again: '再次下载', err: '下载失败',
    rec: '推荐', recLong: '为您的系统推荐', betaNote: '用于测试', relNote: '稳定',
    home: '返回首页',
    foot: 'Carsai Mozambique · Carsai Academy — 经官方平台安全下载',
    nov: '本版本更新内容', novEmpty: '此版本暂无发布说明。',
    how: '安装方法', prev: '历史版本', prevEmpty: '该平台暂无历史版本。', latest: '最新',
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
// descarrega nada automaticamente (regra: «não precisa baixar automaticamente,
// deve se clicar em baixar»)
function detectPlatform(): 'android' | 'windows' | 'linux' {
  const ua = navigator.userAgent || ''
  if (/android/i.test(ua)) return 'android'
  if (/windows|win64|win32/i.test(ua)) return 'windows'
  if (/linux/i.test(ua) && !/android/i.test(ua)) return 'linux'
  return 'android'
}

// v2.119: ícones OFICIAIS das plataformas (traçados de simple-icons: a cabeça
// do robô Android actual, o logotipo de 4 painéis da Microsoft e o Tux
// verdadeiro) — o Regra: «os ícones de Android e Linux nem se parecem com
// originais». Cores de marca próprias por cartão (BRAND abaixo).
function IconAndroid({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M18.4395 5.5586c-.675 1.1664-1.352 2.3318-2.0274 3.498-.0366-.0155-.0742-.0286-.1113-.043-1.8249-.6957-3.484-.8-4.42-.787-1.8551.0185-3.3544.4643-4.2597.8203-.084-.1494-1.7526-3.021-2.0215-3.4864a1.1451 1.1451 0 0 0-.1406-.1914c-.3312-.364-.9054-.4859-1.379-.203-.475.282-.7136.9361-.3886 1.5019 1.9466 3.3696-.0966-.2158 1.9473 3.3593.0172.031-.4946.2642-1.3926 1.0177C2.8987 12.176.452 14.772 0 18.9902h24c-.119-1.1108-.3686-2.099-.7461-3.0683-.7438-1.9118-1.8435-3.2928-2.7402-4.1836a12.1048 12.1048 0 0 0-2.1309-1.6875c.6594-1.122 1.312-2.2559 1.9649-3.3848.2077-.3615.1886-.7956-.0079-1.1191a1.1001 1.1001 0 0 0-.8515-.5332c-.5225-.0536-.9392.3128-1.0488.5449zm-.0391 8.461c.3944.5926.324 1.3306-.1563 1.6503-.4799.3197-1.188.0985-1.582-.4941-.3944-.5927-.324-1.3307.1563-1.6504.4727-.315 1.1812-.1086 1.582.4941zM7.207 13.5273c.4803.3197.5506 1.0577.1563 1.6504-.394.5926-1.1038.8138-1.584.4941-.48-.3197-.5503-1.0577-.1563-1.6504.4008-.6021 1.1087-.8106 1.584-.4941z" />
    </svg>
  )
}
function IconWindows({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M0,0H11.377V11.372H0ZM12.623,0H24V11.372H12.623ZM0,12.623H11.377V24H0Zm12.623,0H24V24H12.623" />
    </svg>
  )
}
function IconLinux({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12.504 0c-.155 0-.315.008-.48.021-4.226.333-3.105 4.807-3.17 6.298-.076 1.092-.3 1.953-1.05 3.02-.885 1.051-2.127 2.75-2.716 4.521-.278.832-.41 1.684-.287 2.489a.424.424 0 00-.11.135c-.26.268-.45.6-.663.839-.199.199-.485.267-.797.4-.313.136-.658.269-.864.68-.09.189-.136.394-.132.602 0 .199.027.4.055.536.058.399.116.728.04.97-.249.68-.28 1.145-.106 1.484.174.334.535.47.94.601.81.2 1.91.135 2.774.6.926.466 1.866.67 2.616.47.526-.116.97-.464 1.208-.946.587-.003 1.23-.269 2.26-.334.699-.058 1.574.267 2.577.2.025.134.063.198.114.333l.003.003c.391.778 1.113 1.132 1.884 1.071.771-.06 1.592-.536 2.257-1.306.631-.765 1.683-1.084 2.378-1.503.348-.199.629-.469.649-.853.023-.4-.2-.811-.714-1.376v-.097l-.003-.003c-.17-.2-.25-.535-.338-.926-.085-.401-.182-.786-.492-1.046h-.003c-.059-.054-.123-.067-.188-.135a.357.357 0 00-.19-.064c.431-1.278.264-2.55-.173-3.694-.533-1.41-1.465-2.638-2.175-3.483-.796-1.005-1.576-1.957-1.56-3.368.026-2.152.236-6.133-3.544-6.139zm.529 3.405h.013c.213 0 .396.062.584.198.19.135.33.332.438.533.105.259.158.459.166.724 0-.02.006-.04.006-.06v.105a.086.086 0 01-.004-.021l-.004-.024a1.807 1.807 0 01-.15.706.953.953 0 01-.213.335.71.71 0 00-.088-.042c-.104-.045-.198-.064-.284-.133a1.312 1.312 0 00-.22-.066c.05-.06.146-.133.183-.198.053-.128.082-.264.088-.402v-.02a1.21 1.21 0 00-.061-.4c-.045-.134-.101-.2-.183-.333-.084-.066-.167-.132-.267-.132h-.016c-.093 0-.176.03-.262.132a.8.8 0 00-.205.334 1.18 1.18 0 00-.09.4v.019c.002.089.008.179.02.267-.193-.067-.438-.135-.607-.202a1.635 1.635 0 01-.018-.2v-.02a1.772 1.772 0 01.15-.768c.082-.22.232-.406.43-.533a.985.985 0 01.594-.2zm-2.962.059h.036c.142 0 .27.048.399.135.146.129.264.288.344.465.09.199.14.4.153.667v.004c.007.134.006.2-.002.266v.08c-.03.007-.056.018-.083.024-.152.055-.274.135-.393.2.012-.09.013-.18.003-.267v-.015c-.012-.133-.04-.2-.082-.333a.613.613 0 00-.166-.267.248.248 0 00-.183-.064h-.021c-.071.006-.13.04-.186.132a.552.552 0 00-.12.27.944.944 0 00-.023.33v.015c.012.135.037.2.08.334.046.134.098.2.166.268.01.009.02.018.034.024-.07.057-.117.07-.176.136a.304.304 0 01-.131.068 2.62 2.62 0 01-.275-.402 1.772 1.772 0 01-.155-.667 1.759 1.759 0 01.08-.668 1.43 1.43 0 01.283-.535c.128-.133.26-.2.418-.2zm1.37 1.706c.332 0 .733.065 1.216.399.293.2.523.269 1.052.468h.003c.255.136.405.266.478.399v-.131a.571.571 0 01.016.47c-.123.31-.516.643-1.063.842v.002c-.268.135-.501.333-.775.465-.276.135-.588.292-1.012.267a1.139 1.139 0 01-.448-.067 3.566 3.566 0 01-.322-.198c-.195-.135-.363-.332-.612-.465v-.005h-.005c-.4-.246-.616-.512-.686-.71-.07-.268-.005-.47.193-.6.224-.135.38-.271.483-.336.104-.074.143-.102.176-.131h.002v-.003c.169-.202.436-.47.839-.601.139-.036.294-.065.466-.065zm2.8 2.142c.358 1.417 1.196 3.475 1.735 4.473.286.534.855 1.659 1.102 3.024.156-.005.33.018.513.064.646-1.671-.546-3.467-1.089-3.966-.22-.2-.232-.335-.123-.335.59.534 1.365 1.572 1.646 2.757.13.535.16 1.104.021 1.67.067.028.135.06.205.067 1.032.534 1.413.938 1.23 1.537v-.043c-.06-.003-.12 0-.18 0h-.016c.151-.467-.182-.825-1.065-1.224-.915-.4-1.646-.336-1.77.465-.008.043-.013.066-.018.135-.068.023-.139.053-.209.064-.43.268-.662.669-.793 1.187-.13.533-.17 1.156-.205 1.869v.003c-.02.334-.17.838-.319 1.35-1.5 1.072-3.58 1.538-5.348.334a2.645 2.645 0 00-.402-.533 1.45 1.45 0 00-.275-.333c.182 0 .338-.03.465-.067a.615.615 0 00.314-.334c.108-.267 0-.697-.345-1.163-.345-.467-.931-.995-1.788-1.521-.63-.4-.986-.87-1.15-1.396-.165-.534-.143-1.085-.015-1.645.245-1.07.873-2.11 1.274-2.763.107-.065.037.135-.408.974-.396.751-1.14 2.497-.122 3.854a8.123 8.123 0 01.647-2.876c.564-1.278 1.743-3.504 1.836-5.268.048.036.217.135.289.202.218.133.38.333.59.465.21.201.477.335.876.335.039.003.075.006.11.006.412 0 .73-.134.997-.268.29-.134.52-.334.74-.4h.005c.467-.135.835-.402 1.044-.7zm2.185 8.958c.037.6.343 1.245.882 1.377.588.134 1.434-.333 1.791-.765l.211-.01c.315-.007.577.01.847.268l.003.003c.208.199.305.53.391.876.085.4.154.78.409 1.066.486.527.645.906.636 1.14l.003-.007v.018l-.003-.012c-.015.262-.185.396-.498.595-.63.401-1.746.712-2.457 1.57-.618.737-1.37 1.14-2.036 1.191-.664.053-1.237-.2-1.574-.898l-.005-.003c-.21-.4-.12-1.025.056-1.69.176-.668.428-1.344.463-1.897.037-.714.076-1.335.195-1.814.12-.465.308-.797.641-.984l.045-.022zm-10.814.049h.01c.053 0 .105.005.157.014.376.055.706.333 1.023.752l.91 1.664.003.003c.243.533.754 1.064 1.189 1.637.434.598.77 1.131.729 1.57v.006c-.057.744-.48 1.148-1.125 1.294-.645.135-1.52.002-2.395-.464-.968-.536-2.118-.469-2.857-.602-.369-.066-.61-.2-.723-.4-.11-.2-.113-.602.123-1.23v-.004l.002-.003c.117-.334.03-.752-.027-1.118-.055-.401-.083-.71.043-.94.16-.334.396-.4.69-.533.294-.135.64-.202.915-.47h.002v-.002c.256-.268.445-.601.668-.838.19-.201.38-.336.663-.336zm7.159-9.074c-.435.201-.945.535-1.488.535-.542 0-.97-.267-1.28-.466-.154-.134-.28-.268-.373-.335-.164-.134-.144-.333-.074-.333.109.016.129.134.199.2.096.066.215.2.36.333.292.2.68.467 1.167.467.485 0 1.053-.267 1.398-.466.195-.135.445-.334.648-.467.156-.136.149-.267.279-.267.128.016.034.134-.147.332a8.097 8.097 0 01-.69.468zm-1.082-1.583V5.64c-.006-.02.013-.042.029-.05.074-.043.18-.027.26.004.063 0 .16.067.15.135-.006.049-.085.066-.135.066-.055 0-.092-.043-.141-.068-.052-.018-.146-.008-.163-.065zm-.551 0c-.02.058-.113.049-.166.066-.047.025-.086.068-.14.068-.05 0-.13-.02-.136-.068-.01-.066.088-.133.15-.133.08-.031.184-.047.259-.005.019.009.036.03.03.05v.02h.003z" />
    </svg>
  )
}

type Platform = 'android' | 'windows' | 'linux'
const ICONS: Record<Platform, (p: { className?: string }) => React.ReactNode> = {
  android: IconAndroid, windows: IconWindows, linux: IconLinux,
}
// v2.119: cores de marca oficiais (verde Android, azul Microsoft, Tux escuro)
const BRAND: Record<Platform, { chip: string; icon: string }> = {
  android: { chip: 'bg-[#3DDC84]/15', icon: 'text-[#20a565] dark:text-[#3DDC84]' },
  windows: { chip: 'bg-[#0078D4]/15', icon: 'text-[#0078D4] dark:text-[#4db2ff]' },
  linux: { chip: 'bg-neutral-900/10 dark:bg-white/15', icon: 'text-neutral-800 dark:text-neutral-100' },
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
  // v2.156 (CN): TABS — a tab activa é o sistema mostrado; arranca na plataforma
  // detectada (o badge «recomendado» vive agora na tab)
  const [tab, setTab] = useState<Platform>('android')
  // v2.156 (CO): VERSÕES ANTERIORES — últimas releases do hub (tag/data/assets)
  const [releases, setReleases] = useState<{ tag: string; version: string; date: string; assets: { kind: string; name: string; size: number }[] }[]>([])
  // v2.130: «novidades» — changelog das últimas versões, lido de /api/app-version
  const [log, setLog] = useState<{ version: string; date: string; title: string; body: string }[]>([])

  // v2.156 (CO): o download aceita TAG — versões anteriores saem da release
  // específica (/api/app-download?kind=…&tag=vX.Y.Z); sem tag é a corrente
  const download = useCallback(async (kind: Kind, tag?: string) => {
    if (state === 'working') return
    setState('working')
    setActiveKind(kind)
    setError('')
    try {
      const m = metas[kind]
      if (!tag && !m?.version) throw new Error('nenhuma versão publicada ainda')
      // v2.115.1: SÓ GitHub Releases (regra: «precisamos tirar para que só use
      // releases») — o browser descarrega em NATIVO via /api/app-download
      // (streaming do servidor com o token da plataforma; sem JS a montar nada)
      const a = document.createElement('a')
      a.href = tag ? `/api/app-download?kind=${kind}&tag=${encodeURIComponent(tag)}` : `/api/app-download?kind=${kind}`
      a.download = tag ? `CarsaiAcademy-${tag}` : (m?.filename || `CarsaiAcademy-v${m?.version}`)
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
      // v2.156 (CN): a tab inicial é a plataforma do visitante
      setTab(detectPlatform())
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
        // v2.130: changelog (falha silenciosa — a secção fica vazia)
        // v2.156 (CO): + releases (versões anteriores; falha silenciosa)
        try {
          const r = await fetch('/api/app-version', { headers: { Accept: 'application/json' } })
          const j = (await r.json()) as { changelog?: { version: string; date: string; title: string; body: string }[]; releases?: { tag: string; version: string; date: string; assets: { kind: string; name: string; size: number }[] }[] }
          if (alive && Array.isArray(j.changelog)) setLog(j.changelog.slice(0, 3))
          if (alive && Array.isArray(j.releases)) setReleases(j.releases)
        } catch { /* secções ficam vazias */ }
      } catch { /* cartões ficam «não disponível» */ }
    })()
    return () => { alive = false; clearTimeout(t) }
  }, [])

  const s = lang.s
  const rtl = lang.code === 'ar'
  const platforms: Platform[] = ['android', 'windows', 'linux']

  // v2.157 (CX): navegação por setas nas tabs (padrão WAI-ARIA) — ←/→ (com RTL
  // invertido), Home/End movem o foco E a selecção; a tecla já era clicável.
  const onTablistKey = (e: React.KeyboardEvent) => {
    const idx = platforms.indexOf(tab)
    const rtlDir = lang.code === 'ar' ? -1 : 1
    let next = -1
    if (e.key === 'ArrowRight') next = (idx + rtlDir + platforms.length) % platforms.length
    else if (e.key === 'ArrowLeft') next = (idx - rtlDir + platforms.length) % platforms.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = platforms.length - 1
    if (next < 0) return
    e.preventDefault()
    setTab(platforms[next])
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLButtonElement>(`[data-testid="dl-tab-${platforms[next]}"]`)
      el?.focus()
    })
  }
  const okMsg = (p: Platform) => (p === 'android' ? s.okA : p === 'windows' ? s.okW : s.okL)
  const sizeOf = (m?: Meta) => (m?.size ? `${(m.size / 1048576).toFixed(1)} MB` : '')
  const versionOf = (p: Platform) => {
    for (const v of VARIANTS[p]) { const m = metas[v.kind]; if (m?.version) return m.version }
    return null
  }

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="min-h-screen bg-gradient-to-b from-orange-50 to-white dark:from-[#1c0f08] dark:to-[#0d0603] flex items-center justify-center p-6">
      {/* v2.122: botão fixo «Voltar ao início» — a página é standalone (sem o
          header do site); canto superior no lado inicial (RTL-aware) */}
      <a
        href="/"
        data-testid="dl-back-home"
        className="carsai-press fixed top-4 start-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-orange-300/70 dark:border-orange-800/60 bg-white/85 dark:bg-white/10 backdrop-blur px-3.5 py-2 text-xs font-bold text-[#431407] dark:text-orange-100 shadow-sm hover:shadow-md hover:border-orange-500/70 hover:text-orange-700 dark:hover:text-orange-300 transition-[border-color,box-shadow,color] duration-200 motion-reduce:hover:transform-none"
      >
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5 rtl:-scale-x-100">
          <path d="M19 12H5m7-7-7 7 7 7" />
        </svg>
        {s.home}
      </a>
      <div className="max-w-3xl w-full text-center space-y-5 carsai-page-in">
        {/* v2.122: logo SEM FUNDO (PNG transparente — vermelho puro, sem caixa branca) */}
        <img src="/brand/logo.png" alt="Carsai Academy" className="h-16 w-auto mx-auto" />
        <h1 className="text-2xl md:text-3xl font-black text-[#431407] dark:text-orange-100">{s.title}</h1>
        <p className="text-sm text-[#78350f]/80 dark:text-orange-200/70">{s.sub}</p>
        <p className="text-xs text-[#78350f]/70 dark:text-orange-200/60">{s.pick}</p>

        {/* v2.156 (CN): TABS por sistema — «ao invés de ter sistemas em secções,
            vamos usar tabs, cada tab acionado vem com informações e sistema
            específico». A tab activa abre o painel do sistema (versão, ficheiros,
            como instalar) e o espaço das VERSÕES ANTERIORES (CO). Os botões
            continuam EMPILHADOS (regra permanente). */}
        <div className="text-start" dir={rtl ? 'rtl' : 'ltr'}>
          <div role="tablist" aria-label={s.title} onKeyDown={onTablistKey} className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl border border-orange-200/60 dark:border-orange-900/40 bg-white/70 dark:bg-white/5 backdrop-blur" data-testid="dl-tabs">
            {platforms.map((p) => {
              const Icon = ICONS[p]
              const active = tab === p
              const rec = platform === p
              return (
                <button
                  key={p}
                  role="tab"
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setTab(p)}
                  data-testid={`dl-tab-${p}`}
                  className={`relative flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-bold transition-colors ${active ? 'bg-orange-600 text-white shadow-sm' : 'text-[#78350f]/80 dark:text-orange-200/70 hover:bg-orange-500/10'}`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden />
                  <span className="truncate">{NAMES[p][lang.code] || NAMES[p].pt}</span>
                  {rec && !active && <span className="absolute top-1 end-1 h-1.5 w-1.5 rounded-full bg-orange-500" aria-hidden />}
                </button>
              )
            })}
          </div>

          {/* painel da tab activa — key={tab} reinicia a animação de entrada */}
          <div key={tab} role="tabpanel" data-testid={`dl-panel-${tab}`} className="carsai-pop mt-3 rounded-2xl border border-orange-200/60 dark:border-orange-900/40 bg-white/80 dark:bg-white/5 backdrop-blur p-5 shadow-sm">
            {(() => {
              const Icon = ICONS[tab]
              const rec = platform === tab
              const ver = versionOf(tab)
              const hint = tab === 'android' ? s.okA : tab === 'windows' ? s.okW : s.okL
              return (
                <>
                  {/* v2.157 (CP): flex-wrap + min-width no bloco de texto — quando o
                      badge «recomendado» não cabe, ele desce para a sua própria linha
                      em vez de esmagar o nome/versão letra a letra (relatório de uso). */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${BRAND[tab].chip}`}>
                      <Icon className={`h-7 w-7 ${BRAND[tab].icon}`} />
                    </span>
                    <div className="flex-1 min-w-[9rem]">
                      <p className="font-bold text-[#431407] dark:text-orange-50 leading-tight">{NAMES[tab][lang.code] || NAMES[tab].pt}</p>
                      {ver ? (
                        <p className="text-xs text-[#78350f]/80 dark:text-orange-200/70 mt-0.5" data-testid="dl-panel-version">
                          v{ver} · {s.latest}
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground mt-0.5">{s.na}</p>
                      )}
                    </div>
                    {rec && (
                      <span title={s.recLong} data-testid="dl-rec-badge" className="ms-auto shrink-0 rounded-full bg-orange-600 text-white text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 whitespace-nowrap">
                        {s.rec}
                      </span>
                    )}
                  </div>

                  {/* ficheiros desta plataforma — EMPILHADOS, como sempre */}
                  <div className="w-full space-y-2 mt-4">
                    {VARIANTS[tab].map(({ kind, key }) => {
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

                  {/* informação específica do sistema: como instalar */}
                  <div className="mt-4 rounded-xl bg-orange-500/5 border border-orange-200/50 dark:border-orange-900/30 p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-orange-700 dark:text-orange-300">{s.how}</p>
                    <p className="text-xs text-[#78350f]/80 dark:text-orange-200/70 mt-1 leading-relaxed">{hint}</p>
                  </div>

                  {/* v2.156 (CO): VERSÕES ANTERIORES — últimas releases do hub com
                      ficheiro desta plataforma; download sai da release específica
                      (/api/app-download?kind=…&tag=vX.Y.Z). Máx. 5, botões empilhados. */}
                  {(() => {
                    const cur = versionOf(tab)
                    const kinds = new Set<string>(VARIANTS[tab].map((v) => v.kind as string))
                    const older = releases
                      .filter((r) => r.version !== cur && r.assets.some((a) => kinds.has(a.kind)))
                      .slice(0, 5)
                    const fmtB = (n: number) => (n ? `${(n / 1048576).toFixed(1)} MB` : '')
                    return (
                      <div className="mt-4" data-testid="dl-prev">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-[#78350f]/70 dark:text-orange-200/60">{s.prev}</p>
                        {older.length === 0 ? (
                          <p className="text-xs text-muted-foreground mt-1">{s.prevEmpty}</p>
                        ) : (
                          <div className="mt-2 space-y-2">
                            {older.map((r) => (
                              <div key={r.tag} className="rounded-xl border border-orange-200/50 dark:border-orange-900/30 p-3" data-testid={`dl-prev-${r.tag}`}>
                                <p className="text-xs font-bold text-orange-700 dark:text-orange-300">
                                  v{r.version}{r.date ? ` · ${r.date}` : ''}
                                </p>
                                <div className="w-full space-y-1.5 mt-2">
                                  {VARIANTS[tab].flatMap(({ kind, key }) => {
                                    const a = r.assets.find((x) => x.kind === kind)
                                    if (!a) return []
                                    return [(
                                      <button
                                        key={kind}
                                        onClick={() => void download(kind, r.tag)}
                                        disabled={state === 'working'}
                                        data-testid={`dl-prev-btn-${r.tag}-${kind}`}
                                        className="w-full rounded-lg border border-orange-300/70 dark:border-orange-800/60 bg-white/70 dark:bg-white/5 hover:bg-orange-500/10 px-3 py-1.5 text-xs font-bold text-[#431407] dark:text-orange-100 transition-colors disabled:opacity-50"
                                      >
                                        {state === 'working' && activeKind === kind ? s.prep : s[key]}{fmtB(a.size) ? ` · ${fmtB(a.size)}` : ''}
                                      </button>
                                    )]
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })()}
                </>
              )
            })()}
          </div>
        </div>

        {/* v2.130: novidades (changelog) das últimas versões — Regra: «updates devem
            vir com changelogs no app (ou na página de download)» */}
        <div className="text-start rounded-2xl border border-orange-200/60 dark:border-orange-900/40 bg-white/80 dark:bg-white/5 backdrop-blur p-5" data-testid="dl-changelog">
          <h2 className="font-bold text-[#431407] dark:text-orange-50 text-sm uppercase tracking-wide">{s.nov}</h2>
          {log.length === 0 ? (
            <p className="text-xs text-muted-foreground mt-1.5">{s.novEmpty}</p>
          ) : (
            <div className="mt-2 space-y-3 max-h-64 overflow-y-auto pe-1">
              {log.map((e) => (
                <div key={e.version} className="border-t border-orange-200/50 dark:border-orange-900/30 pt-2 first:border-0 first:pt-0">
                  <p className="text-xs font-bold text-orange-700 dark:text-orange-300">v{e.version}{e.date ? ` — ${e.date}` : ''}{e.title ? ` · ${e.title}` : ''}</p>
                  <p className="text-xs text-[#78350f]/80 dark:text-orange-200/70 whitespace-pre-line mt-1">{e.body}</p>
                </div>
              ))}
            </div>
          )}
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
        {/* v2.122: rodapé com link para a home (papel do footer nesta página standalone) */}
        <p className="text-xs text-muted-foreground pt-2">
          {s.foot} · <a href="/" className="font-semibold text-orange-600 dark:text-orange-400 hover:underline underline-offset-2">carsailms.vercel.app</a>
        </p>
      </div>
    </div>
  )
}
