#!/usr/bin/env python3
# v2.87.1 — insere chaves i18n (an.chartsFail, an.chartsFailHint, dis.botNotInGuild)
# nos 8 idiomas, ancoradas APÓS 'an.activity' e 'dis.registerFail' de cada bloco.
# Idempotente: se a chave já existir no ficheiro, SKIP.
import re, sys

KEYS_AN = ('an.chartsFail', 'an.chartsFailHint')
KEY_DIS = 'dis.botNotInGuild'

VALUES = {
    'PT': {
        'an.chartsFail': 'Gráficos indisponíveis neste dispositivo',
        'an.chartsFailHint': 'Os números dos cartões continuam correctos. Actualize o WebView do sistema (ou use um navegador mais recente) para ver os gráficos.',
        'dis.botNotInGuild': 'O bot não está nesse servidor (ou o ID do servidor está errado) — convide o bot no portal do Discord (OAuth2 → URL Generator) e confirme o ID',
    },
    'EN': {
        'an.chartsFail': 'Charts unavailable on this device',
        'an.chartsFailHint': 'The numbers in the cards above remain correct. Update your system WebView (or use a newer browser) to see the charts.',
        'dis.botNotInGuild': 'The bot is not in that server (or the server ID is wrong) — invite the bot in the Discord portal (OAuth2 → URL Generator) and double-check the ID',
    },
    'ES': {
        'an.chartsFail': 'Gráficos no disponibles en este dispositivo',
        'an.chartsFailHint': 'Los números de las tarjetas siguen siendo correctos. Actualice el WebView del sistema (o use un navegador más reciente) para ver los gráficos.',
        'dis.botNotInGuild': 'El bot no está en ese servidor (o el ID del servidor es incorrecto): invita al bot en el portal de Discord (OAuth2 → URL Generator) y confirma el ID',
    },
    'FR': {
        'an.chartsFail': 'Graphiques indisponibles sur cet appareil',
        'an.chartsFailHint': 'Les chiffres des cartes restent corrects. Mettez à jour le WebView système (ou utilisez un navigateur récent) pour voir les graphiques.',
        'dis.botNotInGuild': 'Le bot n’est pas dans ce serveur (ou l’ID du serveur est incorrect) — invitez le bot depuis le portail Discord (OAuth2 → URL Generator) et vérifiez l’ID',
    },
    'DE': {
        'an.chartsFail': 'Diagramme auf diesem Gerät nicht verfügbar',
        'an.chartsFailHint': 'Die Zahlen der Karten bleiben korrekt. Aktualisieren Sie die System-WebView (oder nutzen Sie einen aktuellen Browser), um die Diagramme zu sehen.',
        'dis.botNotInGuild': 'Der Bot ist nicht in diesem Server (oder die Server-ID ist falsch) — laden Sie den Bot über das Discord-Portal ein (OAuth2 → URL Generator) und prüfen Sie die ID',
    },
    'AR': {
        'an.chartsFail': 'الرسوم البيانية غير متوفرة على هذا الجهاز',
        'an.chartsFailHint': 'الأرقام في البطاقات أعلاه تظل صحيحة. حدّث WebView الخاص بالنظام (أو استخدم متصفحاً أحدث) لرؤية الرسوم البيانية.',
        'dis.botNotInGuild': 'البوت ليس في ذلك السيرفر (أو معرّف السيرفر غير صحيح) — ادعُ البوت من بوابة Discord ثم تأكد من المعرّف',
    },
    'SW': {
        'an.chartsFail': 'Grafu hazipatikani kwenye kifaa hiki',
        'an.chartsFailHint': 'Namba kwenye kadi hapo juu bado ni sahihi. Sasisha WebView ya mfumo (au tumia kivinjari kipya) ili kuona grafu.',
        'dis.botNotInGuild': 'Boti haipo kwenye seva hiyo (au ID ya seva si sahihi) — karipu boti kutoka lango la Discord na uhakikishe ID',
    },
    'ZH': {
        'an.chartsFail': '图表在此设备上无法显示',
        'an.chartsFailHint': '上方卡片中的数字仍然正确。请更新系统 WebView（或使用较新的浏览器）以查看图表。',
        'dis.botNotInGuild': '机器人不在该服务器中（或服务器 ID 有误）——请在 Discord 开发者门户邀请机器人，并核对 ID',
    },
}

FILES = {
    'src/lib/i18n/dicts-1.ts': ['PT', 'EN', 'ES'],
    'src/lib/i18n/dicts-2.ts': ['FR', 'DE', 'AR'],
    'src/lib/i18n/dicts-3.ts': ['SW', 'ZH'],
}

BLOCK_RE = re.compile(r'^export const ([A-Z]{2}): Dict')
AN_RE = re.compile(r"^(\s*)'an\.activity':")
DIS_RE = re.compile(r"^(\s*)'dis\.registerFail':")

ok = True
for path, langs in FILES.items():
    if any((KEYS_AN[0] in l or KEY_DIS in l) for l in open(path, encoding='utf-8')):
        print(f'SKIP {path} (chaves já presentes)'); continue
    lines = open(path, encoding='utf-8').read().split('\n')
    out, cur = [], None
    n_ins = 0
    for ln in lines:
        m = BLOCK_RE.match(ln)
        if m: cur = m.group(1)
        mm = AN_RE.match(ln)
        if mm and cur in VALUES:
            ind = mm.group(1); v = VALUES[cur]
            out.append(f"{ind}'an.chartsFail': '{v['an.chartsFail']}',")
            out.append(f"{ind}'an.chartsFailHint': '{v['an.chartsFailHint']}',")
            n_ins += 2
        mmd = DIS_RE.match(ln)
        if mmd and cur in VALUES:
            ind = mmd.group(1); v = VALUES[cur]
            out.append(f"{ind}'dis.botNotInGuild': '{v['dis.botNotInGuild']}',")
            n_ins += 1
        out.append(ln)
    expected = len(langs) * 3
    if n_ins != expected:
        print(f'ERRO {path}: inseridas {n_ins}, esperadas {expected}'); ok = False; continue
    open(path, 'w', encoding='utf-8').write('\n'.join(out))
    print(f'OK {path}: +{n_ins} chaves (blocos: {", ".join(langs)})')

sys.exit(0 if ok else 1)
