#!/usr/bin/env python3
# v2.101.0 — i18n: 4 chaves novas ×8 idiomas + 2 actualizações de valor:
#   dl.title     — título do diálogo «Idioma do documento» (baixar pede idioma)
#   dl.hint      — instruções do diálogo
#   dl.note      — nota: rótulos traduzidos; nomes/títulos mantêm o original
#   dis.pubOnly  — nota no admin: Discord é canal PÚBLICO (só anúncios)
#   dis.ev.courses (valor) — «Cursos aprovados e publicados»
#   dis.step7 (valor) — perdeu «(inclui o fórum)» (o fórum já não é espelhado)
# LIÇÕES das versões anteriores respeitadas:
#   • âncora ÚNICA por idioma (pc.certSavedDevice — valor distinto nas 8 línguas);
#   • idempotência POR IDIOMA (par chave+valor completo);
#   • contagem de ocorrências da âncora == 1, senão ABORTA sem escrever;
#   • substituição de valores com scanner que respeita \' escapado (francês).
import sys

BASE = '/home/z/my-project/src/lib/i18n'

# (ficheiro, âncora pc.certSavedDevice, dl.title, dl.hint, dl.note, dis.pubOnly, ev.courses novo, step7 novo)
LANGS = [
    ('dicts-1.ts', 'Certificado guardado no dispositivo',
     'Idioma do documento', 'Escolhe o idioma da versão para baixar:',
     'Rótulos traduzidos — nomes próprios e títulos de cursos mantêm o original. (Árabe e chinês chegam em breve.)',
     'O Discord é o canal público da comunidade: mensagens privadas, de grupos e eventos individuais nunca são enviados.',
     'Cursos aprovados e publicados',
     'Opcional: cola o webhook do canal no campo «Webhook» e escolhe os anúncios públicos a espelhar.'),
    ('dicts-1.ts', 'Certificate saved to device',
     'Document language', 'Choose the language of the download:',
     'Labels are translated — proper names and course titles keep the original. (Arabic and Chinese coming soon.)',
     'Discord is the public community channel: private and group messages, and individual events, are never sent.',
     'Courses approved & published',
     'Optional: paste the channel webhook into «Webhook» and pick the public announcements to mirror.'),
    ('dicts-1.ts', 'Certificado guardado en el dispositivo',
     'Idioma del documento', 'Elige el idioma de la descarga:',
     'Etiquetas traducidas — nombres propios y títulos de cursos mantienen el original. (Árabe y chino llegarán pronto.)',
     'Discord es el canal público de la comunidad: los mensajes privados, de grupos y los eventos individuales nunca se envían.',
     'Cursos aprobados y publicados',
     'Opcional: pega el webhook del canal en «Webhook» y elige los anuncios públicos a reflejar.'),
    ('dicts-2.ts', "Certificat enregistré sur l\\'appareil",
     'Langue du document', 'Choisissez la langue du téléchargement :',
     "Libellés traduits — les noms propres et les titres de cours gardent l\\'original. (Arabe et chinois bientôt disponibles.)",
     'Discord est le canal public de la communauté : les messages privés, de groupe et les événements individuels ne sont jamais envoyés.',
     'Cours approuvés et publiés',
     'Optionnel : colle le webhook du canal dans «Webhook» et choisis les annonces publiques à refléter.'),
    ('dicts-2.ts', 'Zertifikat auf dem Gerät gespeichert',
     'Dokumentsprache', 'Wähle die Sprache des Downloads:',
     'Beschriftungen werden übersetzt — Eigennamen und Kurstitel bleiben im Original. (Arabisch und Chinesisch folgen bald.)',
     'Discord ist der öffentliche Kanal der Community: private und Gruppen-Nachrichten sowie einzelne Ereignisse werden nie gesendet.',
     'Genehmigte & veröffentlichte Kurse',
     'Optional: den Kanal-Webhook in «Webhook» einfügen und die öffentlichen Ankündigungen zum Spiegeln wählen.'),
    ('dicts-2.ts', 'تم حفظ الشهادة على الجهاز',
     'لغة المستند', 'اختر لغة النسخة للتنزيل:',
     'تُترجم التسميات — تبقى الأسماء الخاصة وعناوين الدورات كما هي. (العربية والصينية قريباً.)',
     'ديسكورد قناة عامة للمجتمع: الرسائل الخاصة وجماعية والأحداث الفردية لا تُرسل أبداً.',
     'دورات معتمدة ومنشورة',
     'اختياري: الصق رابط الويب هوك للقناة في «Webhook» واختر الإعلانات العامة المراد نسخها.'),
    ('dicts-3.ts', 'Cheti kimehifadhiwa kwenye kifaa',
     'Lugha ya hati', 'Chagua lugha ya kupakua:',
     'Lebo hutafsiriwa — majina ya kibinafsi na vichwa vya kozi hubaki kama vilivyo. (Kiarabu na Kichina hivi karibuni.)',
     'Discord ni chaneli ya umma ya jumuiya: ujumbe wa kibinafsi, wa vikundi na matukio ya kibinafsi hayatumwi kamwe.',
     'Kozi zilizoidhinishwa na kuchapishwa',
     'Hiari: bandika webhook ya chaneli kwenye «Webhook» ue alama matangazo ya umma ya kuakisi.'),
    ('dicts-3.ts', '证书已保存到设备',
     '文档语言', '选择下载语言：',
     '标签已翻译——人名与课程标题保持原文。（阿拉伯语和中文即将支持。）',
     'Discord 是社区的公共频道：私信、群聊消息和个人事件绝不会发送到 Discord。',
     '课程已通过审核并发布',
     '可选：将频道 webhook 粘贴到 «Webhook»，并选择要同步的公开公告。'),
]


def replace_value(src, key, new_val):
    """Substitui o VALOR de «'key': '…'» respeitando apóstrofos escapados (\\')."""
    exact = f"'{key}': '{new_val}'"
    if exact in src:
        return src, 'SAME'
    needle = f"'{key}': '"
    s = src.find(needle)
    if s < 0:
        return src, 'MISS'
    i = s + len(needle)
    n = len(src)
    while i < n:
        c = src[i]
        if c == '\\':
            i += 2
            continue
        if c == "'" and (i + 1 >= n or src[i + 1] in ',}\n'):
            break
        i += 1
    else:
        return src, 'MISS'
    return src[:s] + exact + src[i + 1:], 'OK'


fails = 0
for fname, anchor_val, dl_t, dl_h, dl_n, pub, ev_courses, step7 in LANGS:
    path = f'{BASE}/{fname}'
    with open(path, encoding='utf-8') as f:
        src = f.read()
    if f"'dl.title': '{dl_t}'" in src:
        print(f'SKIP {fname} [{dl_t[:18]}…] — chaves já presentes neste idioma')
        continue
    anchor = f"'pc.certSavedDevice': '{anchor_val}'"
    n = src.count(anchor)
    if n != 1:
        print(f'❌ {fname}: âncora pc.certSavedDevice[{anchor_val[:14]}…] aparece {n}× (esperado 1) — ABORTA')
        fails += 1
        continue
    repl = (
        f"{anchor}, 'dl.title': '{dl_t}', 'dl.hint': '{dl_h}', "
        f"'dl.note': '{dl_n}', 'dis.pubOnly': '{pub}'"
    )
    src = src.replace(anchor, repl, 1)
    src, r1 = replace_value(src, 'dis.ev.courses', ev_courses)
    src, r2 = replace_value(src, 'dis.step7', step7)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(src)
    print(f'✅ {fname} [{dl_t[:18]}…] — 4 chaves inseridas; ev.courses={r1}; step7={r2}')

sys.exit(1 if fails else 0)
