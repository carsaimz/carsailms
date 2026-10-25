#!/usr/bin/env python3
# v2.136 — chaves novas (roadmap AA–AF): cert.preview*, st.notif* — ×8 idiomas
import re, sys

BASE = '/home/z/my-project/src/lib/i18n/'

# (dict_name, linha de chaves a inserir)
KEYS = {
 'PT': "  'cert.preview': 'Pré-visualização do certificado', 'cert.previewTitle': 'Certificado de Conclusão', 'cert.previewCourse': 'Título do curso', 'st.notifHint': 'Escolhe por onde a plataforma te avisa — o sino in-app fica sempre ligado.', 'st.notifEmail': 'E-mail de notificações', 'st.notifEmailHint': 'Desliga para não receber e-mails de notificações (resumo, fórum, cursos, inatividade). E-mails transaccionais — recuperar palavra-passe — continuam sempre.', 'st.notifPush': 'Notificações push', 'st.notifPushHint': 'Desliga para não receber push no telemóvel/desktop. As notificações dentro do site continuam sempre.',",
 'EN': "  'cert.preview': 'Live certificate preview', 'cert.previewTitle': 'Certificate of Completion', 'cert.previewCourse': 'Course title', 'st.notifHint': 'Choose where the platform reaches you — the in-app bell always stays on.', 'st.notifEmail': 'Notification emails', 'st.notifEmailHint': 'Turn off to stop notification emails (digest, forum, courses, inactivity). Transactional emails — password recovery — keep working.', 'st.notifPush': 'Push notifications', 'st.notifPushHint': 'Turn off to stop push on phone/desktop. In-site notifications always continue.',",
 'ES': "  'cert.preview': 'Vista previa del certificado', 'cert.previewTitle': 'Certificado de Finalización', 'cert.previewCourse': 'Título del curso', 'st.notifHint': 'Elige por dónde te avisa la plataforma: la campana dentro del sitio siempre está activa.', 'st.notifEmail': 'Correos de notificación', 'st.notifEmailHint': 'Desactívalo para dejar de recibir correos de notificación (resumen, foro, cursos, inactividad). Los correos transaccionales — recuperar contraseña — siguen siempre.', 'st.notifPush': 'Notificaciones push', 'st.notifPushHint': 'Desactívalo para dejar de recibir push en móvil/escritorio. Las notificaciones del sitio siguen siempre.',",
 'FR': "  'cert.preview': 'Aperçu du certificat', 'cert.previewTitle': 'Certificat de fin de cours', 'cert.previewCourse': 'Titre du cours', 'st.notifHint': 'Choisis comment la plateforme vous contacte — la cloche dans le site reste toujours active.', 'st.notifEmail': 'E-mails de notification', 'st.notifEmailHint': 'Désactivez pour ne plus recevoir les e-mails de notification (résumé, forum, cours, inactivité). Les e-mails transactionnels — récupération de mot de passe — continuent toujours.', 'st.notifPush': 'Notifications push', 'st.notifPushHint': 'Désactivez pour ne plus recevoir de push sur mobile/bureau. Les notifications dans le site continuent toujours.',",
 'DE': "  'cert.preview': 'Zertifikat-Vorschau', 'cert.previewTitle': 'Abschlusszertifikat', 'cert.previewCourse': 'Kurstitel', 'st.notifHint': 'Lege fest, wie die Plattform dich erreicht — die Glocke in der App bleibt immer an.', 'st.notifEmail': 'Benachrichtigungs-E-Mails', 'st.notifEmailHint': 'Ausschalten, um keine Benachrichtigungs-E-Mails mehr zu bekommen (Zusammenfassung, Forum, Kurse, Inaktivität). Transaktionale E-Mails — Passwort-Wiederherstellung — kommen immer an.', 'st.notifPush': 'Push-Benachrichtigungen', 'st.notifPushHint': 'Ausschalten, um kein Push mehr auf Handy/Desktop zu bekommen. Benachrichtigungen im Browser/App kommen immer an.',",
 'AR': "  'cert.preview': 'معاينة الشهادة', 'cert.previewTitle': 'شهادة إتمام الدورة', 'cert.previewCourse': 'عنوان الدورة', 'st.notifHint': 'اختر كيفية إشعارك — يبقى الجرس داخل المنصة فعالاً دائماً.', 'st.notifEmail': 'رسائل الإشعار البريدية', 'st.notifEmailHint': 'أطفئه للتوقف عن تلقي رسائل الإشعار (الملخص، المنتدى، الدورات، عدم النشاط). رسائل استعادة كلمة المرور تصل دائماً.', 'st.notifPush': 'الإشعارات الفورية', 'st.notifPushHint': 'أطفئه للتوقف عن تلقي الإشعارات الفورية على الهاتف/الحاسوب. الإشعارات داخل المنصة تصل دائماً.',",
 'SW': "  'cert.preview': 'Onyesho la awali la cheti', 'cert.previewTitle': 'Cheti cha Kumaliza Kozi', 'cert.previewCourse': 'Kichwa cha kozi', 'st.notifHint': 'Chagua jinsi jukwaa linavyokufikia — tanbi ndani ya tovuti inabaki imewaka daima.', 'st.notifEmail': 'Barua pepe za taarifa', 'st.notifEmailHint': 'Zima ili usipokee barua pepe za taarifa (muhtasari, jukwaa, kozi, utalali). Barua za lazima — kurejesha neno la siri — zinaendelea daima.', 'st.notifPush': 'Taarifa za push', 'st.notifPushHint': 'Zima ili usipokee push kwenye simu/kompyuta. Taarifa ndani ya tovuti zinaendelea daima.',",
 'ZH': "  'cert.preview': '证书实时预览', 'cert.previewTitle': '结业证书', 'cert.previewCourse': '课程标题', 'st.notifHint': '选择平台通过哪些渠道通知你——站内铃铛始终保持开启。', 'st.notifEmail': '通知邮件', 'st.notifEmailHint': '关闭后不再接收通知类邮件（摘要、论坛、课程、不活跃提醒）。找回密码等事务性邮件始终送达。', 'st.notifPush': '推送通知', 'st.notifPushHint': '关闭后不再接收手机/桌面推送。站内通知始终送达。',",
}

DICTS = {
 'dicts-1.ts': [('PT', 'PT'), ('EN', 'EN'), ('ES', 'ES')],
 'dicts-2.ts': [('FR', 'FR'), ('DE', 'DE'), ('AR', 'AR')],
 'dicts-3.ts': [('SW', 'SW'), ('ZH', 'ZH')],
}

NEW_KEYS = ['cert.preview', 'cert.previewTitle', 'cert.previewCourse',
            'st.notifHint', 'st.notifEmail', 'st.notifEmailHint', 'st.notifPush', 'st.notifPushHint']

def process(fname, pairs):
    path = BASE + fname
    src = open(path, encoding='utf-8').read()
    lines = src.split('\n')
    # localizar início de cada dict
    starts = []
    for i, l in enumerate(lines):
        m = re.match(r"export const (\w+): Dict = \{", l)
        if m:
            starts.append((i, m.group(1)))
    starts.append((len(lines), None))
    total = 0
    for idx in range(len(starts) - 1):
        line_no, name = starts[idx]
        if name not in [p[0] for p in pairs]:
            continue
        end = starts[idx + 1][0]
        # anchor: primeira linha com 'st.upFail' dentro do range
        anchor = None
        for i in range(line_no, end):
            if "'st.upFail':" in lines[i]:
                anchor = i
                break
        if anchor is None:
            print(f'ERRO: anchor st.upFail não encontrado para {name} em {fname}'); sys.exit(1)
        # já existe? (idempotente)
        block = '\n'.join(lines[line_no:end])
        if "'cert.preview':" in block:
            print(f'{name}: já existe — salto'); continue
        lines.insert(anchor + 1, KEYS[name])
        total += 1
        print(f'{fname} · {name}: inserido após linha {anchor + 1}')
    open(path, 'w', encoding='utf-8').write('\n'.join(lines))
    return total

n = 0
for f, pairs in DICTS.items():
    n += process(f, pairs)
print(f'OK — {n} blocos inseridos, {n * len(NEW_KEYS)} chaves ×8')
