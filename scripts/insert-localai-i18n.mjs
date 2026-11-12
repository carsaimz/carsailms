#!/usr/bin/env node
// v2.163 (EE): insere as 6 chaves novas do modo IA LOCAL após 'cb.noProvider' ×8
import { readFileSync, writeFileSync } from 'node:fs'

const BASE = '/home/z/my-project/src/lib/i18n'

const KEYS = {
  'dict-pt.ts': {
    'cb.localEnable': 'Ativar IA local',
    'cb.localDisable': 'Desativar IA local',
    'cb.localOffer': 'Nenhuma IA na nuvem está configurada. Podes activar a IA LOCAL: corre no teu aparelho, sem servidor nem chaves — o modelo (~146 MB) é descarregado uma única vez e fica guardado. As respostas são mais simples e mais lentas que na nuvem.',
    'cb.localLoading': 'A preparar a IA local (descarrega só uma vez)',
    'cb.localFail': 'A IA local não conseguiu arrancar neste aparelho (memória ou rede insuficiente). Tenta de novo mais tarde.',
    'cb.localEngine': 'IA local · LFM2.5-230M',
  },
  'dict-en.ts': {
    'cb.localEnable': 'Enable on-device AI',
    'cb.localDisable': 'Disable on-device AI',
    'cb.localOffer': 'No cloud AI is configured. You can enable the LOCAL AI: it runs on your device, with no server or keys — the model (~146 MB) downloads once and stays saved. Answers are simpler and slower than the cloud.',
    'cb.localLoading': 'Preparing local AI (downloads only once)',
    'cb.localFail': 'Local AI could not start on this device (low memory or network). Try again later.',
    'cb.localEngine': 'Local AI · LFM2.5-230M',
  },
  'dict-es.ts': {
    'cb.localEnable': 'Activar IA local',
    'cb.localDisable': 'Desactivar IA local',
    'cb.localOffer': 'No hay IA en la nube configurada. Puedes activar la IA LOCAL: funciona en tu dispositivo, sin servidor ni claves — el modelo (~146 MB) se descarga una sola vez y queda guardado. Las respuestas son más simples y lentas que en la nube.',
    'cb.localLoading': 'Preparando la IA local (se descarga solo una vez)',
    'cb.localFail': 'La IA local no pudo arrancar en este dispositivo (memoria o red insuficiente). Inténtalo más tarde.',
    'cb.localEngine': 'IA local · LFM2.5-230M',
  },
  'dict-fr.ts': {
    'cb.localEnable': 'Activer l’IA locale',
    'cb.localDisable': 'Désactiver l’IA locale',
    'cb.localOffer': 'Aucune IA cloud n’est configurée. Tu peux activer l’IA LOCALE : elle fonctionne sur ton appareil, sans serveur ni clés — le modèle (~146 Mo) se télécharge une seule fois puis reste enregistré. Les réponses sont plus simples et plus lentes que dans le cloud.',
    'cb.localLoading': 'Préparation de l’IA locale (téléchargement unique)',
    'cb.localFail': 'L’IA locale n’a pas pu démarrer sur cet appareil (mémoire ou réseau insuffisant). Réessaie plus tard.',
    'cb.localEngine': 'IA locale · LFM2.5-230M',
  },
  'dict-de.ts': {
    'cb.localEnable': 'Lokale KI aktivieren',
    'cb.localDisable': 'Lokale KI deaktivieren',
    'cb.localOffer': 'Keine Cloud-KI konfiguriert. Du kannst die LOKALE KI aktivieren: sie läuft auf deinem Gerät, ohne Server oder Schlüssel — das Modell (~146 MB) wird nur einmal heruntergeladen und gespeichert. Antworten sind einfacher und langsamer als in der Cloud.',
    'cb.localLoading': 'Lokale KI wird vorbereitet (nur einmaliger Download)',
    'cb.localFail': 'Die lokale KI konnte auf diesem Gerät nicht starten (zu wenig Speicher oder Netzwerk). Versuche es später erneut.',
    'cb.localEngine': 'Lokale KI · LFM2.5-230M',
  },
  'dict-ar.ts': {
    'cb.localEnable': 'تشغيل الذكاء الاصطناعي المحلي',
    'cb.localDisable': 'إيقاف الذكاء الاصطناعي المحلي',
    'cb.localOffer': 'لا يوجد ذكاء اصطناعي سحابي مُهيَّأ. يمكنك تشغيل الذكاء الاصطناعي المحلي: يعمل على جهازك دون خادم أو مفاتيح — يُنزَّل النموذج (~146 MB) مرة واحدة فقط ويبقى محفوظاً. الإجابات أبسط وأبطأ من السحابة.',
    'cb.localLoading': 'جارٍ تجهيز الذكاء الاصطناعي المحلي (يُنزَّل مرة واحدة فقط)',
    'cb.localFail': 'لم يتمكن الذكاء الاصطناعي المحلي من التشغيل على هذا الجهاز (ذاكرة أو شبكة غير كافية). حاول لاحقاً.',
    'cb.localEngine': 'ذكاء اصطناعي محلي · LFM2.5-230M',
  },
  'dict-sw.ts': {
    'cb.localEnable': 'Washa AI ya ndani',
    'cb.localDisable': 'Zima AI ya ndani',
    'cb.localOffer': 'Hakuna AI ya wingu iliyosanidiwa. Unaweza kuwasha AI YA NDANI: inafanya kazi kwenye kifaa chako, bila seva wala funguo — mfumo (~146 MB) hupakuliwa mara moja tu na unabaki umehifadhiwa. Majibu ni rahisi na ya polepole zaidi kuliko wingu.',
    'cb.localLoading': 'Inaandaa AI ya ndani (hupakuliwa mara moja tu)',
    'cb.localFail': 'AI ya ndani haikuweza kuanza kwenye kifaa hiki (kumbukumbu au mtandao haitoshi). Jaribu tena baadaye.',
    'cb.localEngine': 'AI ya ndani · LFM2.5-230M',
  },
  'dict-zh.ts': {
    'cb.localEnable': '启用本地 AI',
    'cb.localDisable': '关闭本地 AI',
    'cb.localOffer': '未配置云端 AI。你可以启用本地 AI：它在你的设备上运行，无需服务器或密钥 — 模型（约 146 MB）只下载一次并保存。回答比云端更简单也更慢。',
    'cb.localLoading': '正在准备本地 AI（只需下载一次）',
    'cb.localFail': '本地 AI 无法在此设备上启动（内存或网络不足）。请稍后再试。',
    'cb.localEngine': '本地 AI · LFM2.5-230M',
  },
}

for (const [file, keys] of Object.entries(KEYS)) {
  const path = `${BASE}/${file}`
  const src = readFileSync(path, 'utf8')
  const anchor = src.search(/^  'cb\.noProvider':/m)
  if (anchor < 0) { console.error(`${file}: âncora cb.noProvider não encontrada`); process.exit(1) }
  const lineEnd = src.indexOf('\n', anchor)
  if (src.includes("'cb.localEnable'")) { console.log(`${file}: já inserido — salto`); continue }
  const block = Object.entries(keys).map(([k, v]) => `  '${k}': '${v.replace(/'/g, '\\u2019')}',`).join('\n')
  const out = src.slice(0, lineEnd + 1) + block + '\n' + src.slice(lineEnd + 1)
  writeFileSync(path, out)
  console.log(`${file}: +${Object.keys(keys).length} chaves`)
}
console.log('OK')
