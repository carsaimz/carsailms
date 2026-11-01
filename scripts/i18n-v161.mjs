// v2.161 (Lote DV/DW/DY): 5 chaves novas ×7 idiomas (pt já feito à mão)
// live.openLive · st.notifPushAlways · push.auto · push.blocked · dis.ev.lives
import { readFileSync, writeFileSync } from 'node:fs'

const K = {
  en: {
    'live.openLive': 'View live classes',
    'st.notifPushAlways': 'Always on — push is enabled by default and cannot be turned off; it reaches every registered device.',
    'push.auto': 'On by default — we register your device automatically; the browser may ask for confirmation once.',
    'push.blocked': 'The browser blocked notifications — unblock them in the browser settings to receive them.',
    'dis.ev.lives': 'Live classes scheduled',
  },
  es: {
    'live.openLive': 'Ver clases en vivo',
    'st.notifPushAlways': 'Siempre activadas — el push se habilita por defecto y no se puede apagar; llega a todos los dispositivos registrados.',
    'push.auto': 'Activadas por defecto — registramos tu dispositivo automáticamente; el navegador puede pedir confirmación una sola vez.',
    'push.blocked': 'El navegador bloqueó las notificaciones — desbloquéalas en los permisos del navegador para recibirlas.',
    'dis.ev.lives': 'Clases en vivo programadas',
  },
  fr: {
    'live.openLive': 'Voir les classes en direct',
    'st.notifPushAlways': 'Toujours actives — le push est activé par défaut et ne peut pas être désactivé ; il arrive sur tous les appareils enregistrés.',
    'push.auto': 'Activées par défaut — nous enregistrons votre appareil automatiquement ; le navigateur peut demander une confirmation une seule fois.',
    'push.blocked': 'Le navigateur a bloqué les notifications — débloquez-les dans les autorisations du navigateur pour les recevoir.',
    'dis.ev.lives': 'Classes en direct programmées',
  },
  de: {
    'live.openLive': 'Live-Unterricht ansehen',
    'st.notifPushAlways': 'Immer aktiv — Push ist standardmäßig aktiviert und kann nicht ausgeschaltet werden; es erreicht alle registrierten Geräte.',
    'push.auto': 'Standardmäßig aktiv — wir registrieren dein Gerät automatisch; der Browser fragt eventuell einmalig um Bestätigung.',
    'push.blocked': 'Der Browser hat Benachrichtigungen blockiert — hebe die Blockade in den Browser-Einstellungen auf, um sie zu erhalten.',
    'dis.ev.lives': 'Live-Unterricht geplant',
  },
  ar: {
    'live.openLive': 'عرض الدروس المباشرة',
    'st.notifPushAlways': 'مفعّلة دائماً — الإشعارات مفعّلة افتراضياً ولا يمكن إيقافها؛ تصل إلى جميع الأجهزة المسجلة.',
    'push.auto': 'مفعّلة افتراضياً — نسجّل جهازك تلقائياً؛ قد يطلب المتصفح التأكيد مرة واحدة فقط.',
    'push.blocked': 'حظر المتصفح الإشعارات — اسمح بها من إعدادات المتصفح لتصلك.',
    'dis.ev.lives': 'دروس مباشرة مجدولة',
  },
  sw: {
    'live.openLive': 'Ona madarasa ya moja kwa moja',
    'st.notifPushAlways': 'Imewashwa kila wakati — push inawashwa kwa chaguo-msingi na haiwezi kuzimwa; inafika kwenye vifaa vyote vilivosajiliwa.',
    'push.auto': 'Imewashwa kwa chaguo-msingi — tunasajilia kifaa chako kiotomatiki; kivinjari kinaweza kuomba uthibitisho mara moja.',
    'push.blocked': 'Kivinjari kimezuiya arifa — zidhinisha kwenye mipangilio ya kivinjari kupokea.',
    'dis.ev.lives': 'Madarasa ya moja kwa moja yaliyopangwa',
  },
  zh: {
    'live.openLive': '查看直播课',
    'st.notifPushAlways': '始终开启 — 推送默认启用且无法关闭；会送达所有已注册的设备。',
    'push.auto': '默认开启——我们会自动注册你的设备；浏览器可能只需确认一次。',
    'push.blocked': '浏览器已屏蔽通知——请在浏览器权限设置中允许接收。',
    'dis.ev.lives': '直播课已安排',
  },
}

// âncora → chaves que ficam logo a seguir (na mesma linha)
const ANCHORS = [
  ["'live.studentHint':", ['live.openLive']],
  ["'st.notifPushHint':", ['st.notifPushAlways']],
  ["'push.hint':", ['push.auto', 'push.blocked']],
  ["'dis.ev.materials':", ['dis.ev.lives']],
]

let total = 0
for (const lang of Object.keys(K)) {
  const file = new URL(`../src/lib/i18n/dict-${lang}.ts`, import.meta.url)
  let src = readFileSync(file, 'utf8')
  let count = 0
  for (const [anchor, keys] of ANCHORS) {
    const idx = src.indexOf(anchor)
    if (idx === -1) { console.error(`${lang}: ANCORRA AUSENTE ${anchor}`); process.exit(1) }
    // fim do valor da âncora: fecha a aspa do valor e vírgula
    const lineEnd = src.indexOf("\n", idx)
    let line = src.slice(idx, lineEnd)
    const insertions = keys.map((k) => ` '${k}': ${JSON.stringify(K[lang][k])},`).join('')
    // a âncora termina em ', (valor segue) — inserir ANTES da quebra de linha,
    // no fim da entrada (a linha pode conter mais entradas depois; anexar ao fim
    // da linha é seguro: continua dentro do objecto)
    line = line.replace(/,\s*$/, ',') + insertions
    src = src.slice(0, idx) + line + src.slice(lineEnd)
    count += keys.length
  }
  writeFileSync(file, src)
  total += count
  console.log(`${lang}: +${count} chaves`)
}
console.log(`TOTAL: +${total} chaves`)
