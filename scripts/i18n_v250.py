#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.50: (1) REPARA as 7 chaves v2.47 que ficaram com valores PT/EN/ES nas
#            secções FR/DE/AR (dicts-2) e SW/ZH (dicts-3) — defeito do script
#            i18n_v247.py (o índice de língua recomeçava em cada ficheiro).
#        (2) Adiciona as chaves novas do Lote S + backlog ×8 línguas, agora com
#            mapeamento (ficheiro, ocorrência) → língua CORRECTO:
#            dicts-1: 1=pt 2=en 3=es · dicts-2: 1=fr 2=de 3=ar · dicts-3: 1=sw 2=zh
import sys

D1 = 'src/lib/i18n/dicts-1.ts'
D2 = 'src/lib/i18n/dicts-2.ts'
D3 = 'src/lib/i18n/dicts-3.ts'
FILES = [D1, D2, D3]
# língua por (ficheiro, n.º ocorrência da âncora)
LANG_OF = {
    D1: {1: 'pt', 2: 'en', 3: 'es'},
    D2: {1: 'fr', 2: 'de', 3: 'ar'},
    D3: {1: 'sw', 2: 'zh'},
}
LANGS = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']

# ── valores correctos das chaves v2.47 (fr, de, ar, sw, zh) ──
FIX_247 = {
    'st.lessonDone': {'fr': 'Leçon terminée', 'de': 'Lektion abgeschlossen', 'ar': 'تم إكمال الدرس', 'sw': 'Somo imekamilika', 'zh': '课程已完成'},
    'st.globalProgress': {'fr': 'Progression globale', 'de': 'Gesamtfortschritt', 'ar': 'التقدم الإجمالي', 'sw': 'Maendeleo ya jumla', 'zh': '总体进度'},
    'st.globalProgressHint': {'fr': '{done} leçons terminées sur {total} dans vos cours', 'de': '{done} von {total} Lektionen in deinen Kursen abgeschlossen', 'ar': 'أكملت {done} من {total} دروس في دوراتك', 'sw': '{done} kati ya {total} somo zimekamilika katika kozi zako', 'zh': '已完成课程中的 {done}/{total} 节课'},
    'th.look_sand': {'fr': 'Sable', 'de': 'Sand', 'ar': 'الرمل', 'sw': 'Mchanga', 'zh': '沙色'},
    'th.look_lavender': {'fr': 'Lavande', 'de': 'Lavendel', 'ar': 'اللافندر', 'sw': 'Lavenda', 'zh': '薰衣草'},
    'th.look_mint': {'fr': 'Menthe', 'de': 'Minze', 'ar': 'النعناع', 'sw': 'Nanasi', 'zh': '薄荷'},
    'th.look_slate': {'fr': 'Ardoise', 'de': 'Schiefer', 'ar': 'الأردواز', 'sw': 'Mawe', 'zh': '石板'},
}

def q(s):
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"

# ── reparação: substitui a linha inteira (a linha contém as 3-4 chaves juntas) ──
# As 7 chaves foram inseridas em 2 linhas: (st.*) e (th.look_*) — substituímos
# apenas o texto de cada chave dentro da linha da ocorrência.
def fix_247():
    for path, langs in ((D2, ['fr', 'de', 'ar']), (D3, ['sw', 'zh'])):
        src = open(path, encoding='utf-8').read()
        for idx, lang in enumerate(langs, start=1):
            for key, tr in FIX_247.items():
                val = tr[lang]
                # localiza a N-ésima ocorrência da chave e substitui o valor
                needle = f"'{key}'"
                pos = -1
                for _ in range(idx):
                    pos = src.find(needle, pos + 1)
                    if pos == -1:
                        print(f'AVISO: {needle} occ {idx} não encontrada em {path}')
                        break
                if pos == -1:
                    continue
                # substitui o valor (entre aspas) desta ocorrência
                vstart = src.find("'", src.find(':', pos) + 1)
                vend = src.find("'", vstart + 1)
                # o valor pode conter aspas escapadas — percorre até fechar a sério
                while vend != -1 and src[vend - 1] == '\\':
                    vend = src.find("'", vend + 1)
                src = src[:vstart] + q(val) + src[vend + 1:]
        open(path, 'w', encoding='utf-8').write(src)
    # verificação
    ok = True
    for path, langs in ((D2, ['fr', 'de', 'ar']), (D3, ['sw', 'zh'])):
        src = open(path, encoding='utf-8').read()
        for idx, lang in enumerate(langs, start=1):
            for key, tr in FIX_247.items():
                needle = f"'{key}'"
                pos = -1
                for _ in range(idx):
                    pos = src.find(needle, pos + 1)
                vstart = src.find("'", src.find(':', pos) + 1)
                vend = src.find("'", vstart + 1)
                got = src[vstart + 1:vend]
                if got != tr[lang]:
                    print(f'ERRO {path} {lang} {key}: "{got}" != "{tr[lang]}"')
                    ok = False
    return ok

# ── inserção correcta das chaves novas ──
# âncora → lista de (chave, {lang: valor})
NEW = {
    'st.speed': [  # dicts (sala de aula)
        ('qa.title', {'pt': 'Dúvidas da aula', 'en': 'Lesson Q&A', 'es': 'Preguntas de la lección', 'fr': 'Questions de la leçon', 'de': 'Fragen zur Lektion', 'ar': 'أسئلة الدرس', 'sw': 'Maswali ya somo', 'zh': '课程问答'}),
        ('qa.placeholder', {'pt': 'Escreve a tua dúvida sobre esta aula…', 'en': 'Write your question about this lesson…', 'es': 'Escribe tu pregunta sobre esta lección…', 'fr': 'Écris ta question sur cette leçon…', 'de': 'Schreibe deine Frage zu dieser Lektion…', 'ar': 'اكتب سؤالك عن هذا الدرس…', 'sw': 'Andika swali lako kuhusu somo hili…', 'zh': '写下你对本课的问题…'}),
        ('qa.ask', {'pt': 'Colocar dúvida', 'en': 'Ask', 'es': 'Preguntar', 'fr': 'Demander', 'de': 'Fragen', 'ar': 'اسأل', 'sw': 'Uliza', 'zh': '提问'}),
        ('qa.sent', {'pt': 'Dúvida enviada — o formador foi notificado', 'en': 'Question sent — the instructor was notified', 'es': 'Pregunta enviada — el instructor fue notificado', 'fr': 'Question envoyée — le formateur a été notifié', 'de': 'Frage gesendet — der Kursleiter wurde benachrichtigt', 'ar': 'تم إرسال السؤال — تم إشعار المدرب', 'sw': 'Swali limetumwa — mwalimu amefahamishwa', 'zh': '问题已发送 — 讲师已收到通知'}),
        ('qa.empty', {'pt': 'Ainda sem dúvidas — sê o primeiro a perguntar.', 'en': 'No questions yet — be the first to ask.', 'es': 'Aún sin preguntas — sé el primero en preguntar.', 'fr': 'Aucune question — sois le premier à demander.', 'de': 'Noch keine Fragen — sei der Erste, der fragt.', 'ar': 'لا أسئلة بعد — كن أول من يسأل.', 'sw': 'Hakuna maswali bado — kuwa wa kwanza kuuliza.', 'zh': '暂无问题 — 来提第一个问题吧。'}),
        ('qa.answered', {'pt': 'Respondido', 'en': 'Answered', 'es': 'Respondido', 'fr': 'Répondu', 'de': 'Beantwortet', 'ar': 'تمت الإجابة', 'sw': 'Imejibiwa', 'zh': '已回答'}),
        ('qa.waiting', {'pt': 'Sem resposta', 'en': 'Unanswered', 'es': 'Sin respuesta', 'fr': 'Sans réponse', 'de': 'Unbeantwortet', 'ar': 'بلا إجابة', 'sw': 'Haijajibiwa', 'zh': '待回答'}),
        ('qa.delete', {'pt': 'Apagar dúvida', 'en': 'Delete question', 'es': 'Eliminar pregunta', 'fr': 'Supprimer la question', 'de': 'Frage löschen', 'ar': 'حذف السؤال', 'sw': 'Futa swali', 'zh': '删除问题'}),
        ('qa.needSession', {'pt': 'Entra na tua conta para perguntar.', 'en': 'Sign in to ask a question.', 'es': 'Inicia sesión para preguntar.', 'fr': 'Connecte-toi pour poser une question.', 'de': 'Melde dich an, um zu fragen.', 'ar': 'سجّل الدخول لطرح سؤال.', 'sw': 'Ingia kwenye akaunti kuuliza.', 'zh': '登录后即可提问。'}),
        ('notes.title', {'pt': 'Caderno', 'en': 'Notebook', 'es': 'Cuaderno', 'fr': 'Carnet', 'de': 'Notizbuch', 'ar': 'دفتر الملاحظات', 'sw': 'Kitabu cha maelezo', 'zh': '笔记本'}),
        ('notes.placeholder', {'pt': 'Escreve as tuas notas desta aula (privadas)…', 'en': 'Write your private notes for this lesson…', 'es': 'Escribe tus notas privadas de esta lección…', 'fr': 'Écris tes notes privées pour cette leçon…', 'de': 'Schreibe deine privaten Notizen zu dieser Lektion…', 'ar': 'اكتب ملاحظاتك الخاصة عن هذا الدرس…', 'sw': 'Andika maelezo yako ya faragha ya somo hili…', 'zh': '写下本课的私人笔记…'}),
        ('notes.saving', {'pt': 'A guardar…', 'en': 'Saving…', 'es': 'Guardando…', 'fr': 'Enregistrement…', 'de': 'Speichern…', 'ar': 'جارٍ الحفظ…', 'sw': 'Inahifadhi…', 'zh': '保存中…'}),
        ('notes.saved', {'pt': 'Guardado', 'en': 'Saved', 'es': 'Guardado', 'fr': 'Enregistré', 'de': 'Gespeichert', 'ar': 'تم الحفظ', 'sw': 'Imehifadhiwa', 'zh': '已保存'}),
        ('notes.save', {'pt': 'Guardar', 'en': 'Save', 'es': 'Guardar', 'fr': 'Enregistrer', 'de': 'Speichern', 'ar': 'احفظ', 'sw': 'Hifadhi', 'zh': '保存'}),
        ('notes.privateHint', {'pt': 'Só tu vês estas notas.', 'en': 'Only you can see these notes.', 'es': 'Solo tú ves estas notas.', 'fr': 'Toi seul vois ces notes.', 'de': 'Nur du siehst diese Notizen.', 'ar': 'أنت وحده من يرى هذه الملاحظات.', 'sw': 'Wewe mwenyewe unaona maelezo haya.', 'zh': '只有你能看到这些笔记。'}),
        ('notes.searchPlaceholder', {'pt': 'Pesquisar no caderno do curso…', 'en': 'Search course notes…', 'es': 'Buscar en el cuaderno del curso…', 'fr': 'Chercher dans le carnet du cours…', 'de': 'Kursnotizen durchsuchen…', 'ar': 'ابحث في دفتر الدورة…', 'sw': 'Tafuta kwenye kitabu cha kozi…', 'zh': '搜索课程笔记…'}),
        ('notes.empty', {'pt': 'Sem notas que correspondam.', 'en': 'No matching notes.', 'es': 'Sin notas coincidentes.', 'fr': 'Aucune note correspondante.', 'de': 'Keine passenden Notizen.', 'ar': 'لا ملاحظات مطابقة.', 'sw': 'Hakuna maelezo yanayolingana.', 'zh': '没有匹配的笔记。'}),
        ('notes.lesson', {'pt': 'Aula', 'en': 'Lesson', 'es': 'Lección', 'fr': 'Leçon', 'de': 'Lektion', 'ar': 'درس', 'sw': 'Somo', 'zh': '课时'}),
        ('notes.needSession', {'pt': 'Entra na tua conta para usar o caderno.', 'en': 'Sign in to use the notebook.', 'es': 'Inicia sesión para usar el cuaderno.', 'fr': 'Connecte-toi pour utiliser le carnet.', 'de': 'Melde dich an, um das Notizbuch zu nutzen.', 'ar': 'سجّل الدخول لاستخدام الدفتر.', 'sw': 'Ingia kwenye akaunti kutumia kitabu cha maelezo.', 'zh': '登录后即可使用笔记本。'}),
        ('cal.title', {'pt': 'Calendário de estudos', 'en': 'Study calendar', 'es': 'Calendario de estudio', 'fr': 'Calendrier d\'étude', 'de': 'Lernkalender', 'ar': 'تقويم الدراسة', 'sw': 'Kalenda ya masomo', 'zh': '学习日历'}),
        ('cal.prev', {'pt': 'Mês anterior', 'en': 'Previous month', 'es': 'Mes anterior', 'fr': 'Mois précédent', 'de': 'Voriger Monat', 'ar': 'الشهر السابق', 'sw': 'Mwezi uliopita', 'zh': '上个月'}),
        ('cal.next', {'pt': 'Mês seguinte', 'en': 'Next month', 'es': 'Mes siguiente', 'fr': 'Mois suivant', 'de': 'Nächster Monat', 'ar': 'الشهر التالي', 'sw': 'Mwezi ujao', 'zh': '下个月'}),
        ('cal.d0', {'pt': 'Dom', 'en': 'Sun', 'es': 'Dom', 'fr': 'Dim', 'de': 'So', 'ar': 'أحد', 'sw': 'Jpi', 'zh': '日'}),
        ('cal.d1', {'pt': 'Seg', 'en': 'Mon', 'es': 'Lun', 'fr': 'Lun', 'de': 'Mo', 'ar': 'إثن', 'sw': 'Jtt', 'zh': '一'}),
        ('cal.d2', {'pt': 'Ter', 'en': 'Tue', 'es': 'Mar', 'fr': 'Mar', 'de': 'Di', 'ar': 'ثلا', 'sw': 'Jnn', 'zh': '二'}),
        ('cal.d3', {'pt': 'Qua', 'en': 'Wed', 'es': 'Mié', 'fr': 'Mer', 'de': 'Mi', 'ar': 'أرب', 'sw': 'Jtn', 'zh': '三'}),
        ('cal.d4', {'pt': 'Qui', 'en': 'Thu', 'es': 'Jue', 'fr': 'Jeu', 'de': 'Do', 'ar': 'خمي', 'sw': 'Alh', 'zh': '四'}),
        ('cal.d5', {'pt': 'Sex', 'en': 'Fri', 'es': 'Vie', 'fr': 'Ven', 'de': 'Fr', 'ar': 'جمع', 'sw': 'Iju', 'zh': '五'}),
        ('cal.d6', {'pt': 'Sáb', 'en': 'Sat', 'es': 'Sáb', 'fr': 'Sam', 'de': 'Sa', 'ar': 'سبت', 'sw': 'Jms', 'zh': '六'}),
        ('cal.hasAssignment', {'pt': 'Trabalho com prazo neste dia', 'en': 'Assignment due this day', 'es': 'Trabajo con plazo este día', 'fr': 'Devoir à rendre ce jour', 'de': 'Aufgabe an diesem Tag fällig', 'ar': 'واجب يستحق في هذا اليوم', 'sw': 'Kazi ina muda siku hii', 'zh': '当天有作业截止'}),
        ('cal.hasLive', {'pt': 'Aula ao vivo neste dia', 'en': 'Live lesson this day', 'es': 'Clase en vivo este día', 'fr': 'Cours en direct ce jour', 'de': 'Live-Lektion an diesem Tag', 'ar': 'درس مباشر في هذا اليوم', 'sw': 'Somo la moja kwa moja siku hii', 'zh': '当天有直播课'}),
        ('cal.pickDay', {'pt': 'Escolhe um dia no calendário', 'en': 'Pick a day in the calendar', 'es': 'Elige un día en el calendario', 'fr': 'Choisis un jour dans le calendrier', 'de': 'Wähle einen Tag im Kalender', 'ar': 'اختر يوماً في التقويم', 'sw': 'Chagua siku kalendani', 'zh': '在日历中选择一天'}),
        ('cal.noItems', {'pt': 'Sem prazos nem aulas ao vivo neste dia.', 'en': 'No deadlines or live lessons this day.', 'es': 'Sin plazos ni clases en vivo este día.', 'fr': 'Aucune échéance ni cours en direct ce jour.', 'de': 'Keine Fristen oder Live-Lektionen an diesem Tag.', 'ar': 'لا مواعيد نهائية ولا دروس مباشرة في هذا اليوم.', 'sw': 'Hakuna makowo wala masomo ya moja kwa moja siku hii.', 'zh': '当天没有截止日期或直播课。'}),
        ('rec.fromPath', {'pt': 'Seguinte na trilha: {path}', 'en': 'Next in path: {path}', 'es': 'Siguiente en la ruta: {path}', 'fr': 'Suivant dans le parcours : {path}', 'de': 'Nächstes im Pfad: {path}', 'ar': 'التالي في المسار: {path}', 'sw': 'Ifuatayo katika njia: {path}', 'zh': '路径中的下一课：{path}'}),
        ('rec.fromCategory', {'pt': 'Recomendado para ti', 'en': 'Recommended for you', 'es': 'Recomendado para ti', 'fr': 'Recommandé pour toi', 'de': 'Für dich empfohlen', 'ar': 'موصى به لك', 'sw': 'Imependekezwa kwa ajili yako', 'zh': '为你推荐'}),
        ('rec.forYou', {'pt': 'Sugestão para ti', 'en': 'Suggestion for you', 'es': 'Sugerencia para ti', 'fr': 'Suggestion pour toi', 'de': 'Vorschlag für dich', 'ar': 'اقتراح لك', 'sw': 'Pendekezo kwa ajili yako', 'zh': '给你的建议'}),
        ('rec.open', {'pt': 'Ver curso', 'en': 'View course', 'es': 'Ver curso', 'fr': 'Voir le cours', 'de': 'Kurs ansehen', 'ar': 'عرض الدورة', 'sw': 'Angalia kozi', 'zh': '查看课程'}),
    ],
    'co.duration': [  # certificado (cupão de trilha)
        ('cert.couponPlaceholder', {'pt': 'Código de cupão', 'en': 'Coupon code', 'es': 'Código de cupón', 'fr': 'Code du coupon', 'de': 'Gutscheincode', 'ar': 'رمز القسيمة', 'sw': 'Msimbo wa kuponí', 'zh': '优惠券代码'}),
        ('cert.couponApply', {'pt': 'Aplicar', 'en': 'Apply', 'es': 'Aplicar', 'fr': 'Appliquer', 'de': 'Anwenden', 'ar': 'تطبيق', 'sw': 'Tumia', 'zh': '应用'}),
        ('cert.couponOk', {'pt': 'Cupão aplicado — {pct}% de desconto', 'en': 'Coupon applied — {pct}% off', 'es': 'Cupón aplicado — {pct}% de descuento', 'fr': 'Coupon appliqué — {pct}% de réduction', 'de': 'Gutschein angewendet — {pct}% Rabatt', 'ar': 'تم تطبيق القسيمة — خصم {pct}%', 'sw': 'Kuponí imetumwa — {pct}% punguzo', 'zh': '优惠券已应用 — {pct}% 折扣'}),
        ('cert.couponBad', {'pt': 'Cupão inválido para esta trilha', 'en': 'Coupon invalid for this path', 'es': 'Cupón inválido para esta ruta', 'fr': 'Coupon invalide pour ce parcours', 'de': 'Gutschein für diesen Pfad ungültig', 'ar': 'القسيمة غير صالحة لهذا المسار', 'sw': 'Kuponí si sahihi kwa njia hii', 'zh': '优惠券对该路径无效'}),
        ('cert.couponFree', {'pt': 'Cupão de 100% — certificado emitido!', 'en': '100% coupon — certificate issued!', 'es': 'Cupón del 100% — ¡certificado emitido!', 'fr': 'Coupon de 100 % — certificat émis !', 'de': '100 %-Gutschein — Zertifikat ausgestellt!', 'ar': 'قسيمة 100% — تم إصدار الشهادة!', 'sw': 'Kuponí ya 100% — cheti kimetolewa!', 'zh': '100% 优惠券 — 证书已颁发！'}),
    ],
    'n.assignments': [
        ('n.calendar', {'pt': 'Calendário', 'en': 'Calendar', 'es': 'Calendario', 'fr': 'Calendrier', 'de': 'Kalender', 'ar': 'التقويم', 'sw': 'Kalenda', 'zh': '日历'}),
    ],
    'n.assessments': [
        ('n.reports', {'pt': 'Relatórios', 'en': 'Reports', 'es': 'Informes', 'fr': 'Rapports', 'de': 'Berichte', 'ar': 'التقارير', 'sw': 'Ripoti', 'zh': '报告'}),
        ('qa.instructorTitle', {'pt': 'Dúvidas dos alunos', 'en': 'Student questions', 'es': 'Preguntas de los alumnos', 'fr': 'Questions des élèves', 'de': 'Fragen der Schüler', 'ar': 'أسئلة الطلاب', 'sw': 'Maswali ya wanafunzi', 'zh': '学生提问'}),
        ('qa.unansweredBadge', {'pt': '{n} sem resposta', 'en': '{n} unanswered', 'es': '{n} sin respuesta', 'fr': '{n} sans réponse', 'de': '{n} unbeantwortet', 'ar': '{n} بلا إجابة', 'sw': '{n} hazijajibiwa', 'zh': '{n} 个待回答'}),
        ('qa.instructorEmpty', {'pt': 'Ainda sem dúvidas neste curso.', 'en': 'No questions in this course yet.', 'es': 'Aún sin preguntas en este curso.', 'fr': 'Aucune question dans ce cours.', 'de': 'Noch keine Fragen in diesem Kurs.', 'ar': 'لا أسئلة في هذه الدورة بعد.', 'sw': 'Hakuna maswali katika kozi hii bado.', 'zh': '该课程暂无提问。'}),
        ('qa.answerPlaceholder', {'pt': 'Escreve a tua resposta…', 'en': 'Write your answer…', 'es': 'Escribe tu respuesta…', 'fr': 'Écris ta réponse…', 'de': 'Schreibe deine Antwort…', 'ar': 'اكتب إجابتك…', 'sw': 'Andika jibu lako…', 'zh': '写下你的回答…'}),
        ('qa.answeredToast', {'pt': 'Resposta publicada — o estudante foi notificado', 'en': 'Answer published — the student was notified', 'es': 'Respuesta publicada — el estudiante fue notificado', 'fr': 'Réponse publiée — l\'élève a été notifié', 'de': 'Antwort veröffentlicht — der Schüler wurde benachrichtigt', 'ar': 'تم نشر الإجابة — تم إشعار الطالب', 'sw': 'Jibu limechapishwa — mwanafunzi amefahamishwa', 'zh': '回答已发布 — 学生已收到通知'}),
        ('qa.reply', {'pt': 'Responder', 'en': 'Reply', 'es': 'Responder', 'fr': 'Répondre', 'de': 'Antworten', 'ar': 'رد', 'sw': 'Jibu', 'zh': '回复'}),
        ('rp.title', {'pt': 'Relatórios do formador', 'en': 'Instructor reports', 'es': 'Informes del instructor', 'fr': 'Rapports du formateur', 'de': 'Kursleiter-Berichte', 'ar': 'تقارير المدرب', 'sw': 'Ripoti za mwalimu', 'zh': '讲师报告'}),
        ('rp.hint', {'pt': 'Retenção, resultados de quizzes e aulas mais assistidas — exportável em CSV.', 'en': 'Retention, quiz results and most-completed lessons — exportable as CSV.', 'es': 'Retención, resultados de quizzes y lecciones más completadas — exportable en CSV.', 'fr': 'Rétention, résultats des quiz et leçons les plus terminées — exportable en CSV.', 'de': 'Verbleib, Quiz-Ergebnisse und meistabgeschlossene Lektionen — als CSV exportierbar.', 'ar': 'الاحتفاظ ونتائج الاختبارات والدروس الأكثر إكمالاً — قابلة للتصدير CSV.', 'sw': 'Ushikaji, matokeo ya maswali na somo zinazokamilika zaidi — inaweza kuagizwa CSV.', 'zh': '留存、测验结果和完成最多的课时 — 可导出 CSV。'}),
        ('rp.error', {'pt': 'Não foi possível carregar os relatórios.', 'en': 'Reports could not be loaded.', 'es': 'No se pudieron cargar los informes.', 'fr': 'Impossible de charger les rapports.', 'de': 'Berichte konnten nicht geladen werden.', 'ar': 'تعذر تحميل التقارير.', 'sw': 'Ripoti hazikuweza kupakiwa.', 'zh': '无法加载报告。'}),
        ('rp.courses', {'pt': 'Cursos', 'en': 'Courses', 'es': 'Cursos', 'fr': 'Cours', 'de': 'Kurse', 'ar': 'الدورات', 'sw': 'Kozi', 'zh': '课程'}),
        ('rp.students', {'pt': 'Alunos', 'en': 'Students', 'es': 'Alumnos', 'fr': 'Élèves', 'de': 'Schüler', 'ar': 'الطلاب', 'sw': 'Wanafunzi', 'zh': '学生'}),
        ('rp.enrollments', {'pt': 'Inscrições', 'en': 'Enrollments', 'es': 'Inscripciones', 'fr': 'Inscriptions', 'de': 'Einschreibungen', 'ar': 'التسجيلات', 'sw': 'Usajili', 'zh': '注册'}),
        ('rp.completed', {'pt': 'Conclusões', 'en': 'Completions', 'es': 'Completados', 'fr': 'Achevées', 'de': 'Abgeschlossen', 'ar': 'الإكمالات', 'sw': 'Imekamilika', 'zh': '完成数'}),
        ('rp.retention', {'pt': 'Retenção por curso', 'en': 'Retention by course', 'es': 'Retención por curso', 'fr': 'Rétention par cours', 'de': 'Verbleib pro Kurs', 'ar': 'الاحتفاظ حسب الدورة', 'sw': 'Ushikaji kwa kozi', 'zh': '各课程留存率'}),
        ('rp.quizzes', {'pt': 'Resultados dos quizzes', 'en': 'Quiz results', 'es': 'Resultados de quizzes', 'fr': 'Résultats des quiz', 'de': 'Quiz-Ergebnisse', 'ar': 'نتائج الاختبارات', 'sw': 'Matokeo ya maswali', 'zh': '测验结果'}),
        ('rp.lessons', {'pt': 'Aulas mais assistidas', 'en': 'Most-completed lessons', 'es': 'Lecciones más completadas', 'fr': 'Leçons les plus terminées', 'de': 'Meistabgeschlossene Lektionen', 'ar': 'الدروس الأكثر إكمالاً', 'sw': 'Masomo yenye kukamilika zaidi', 'zh': '完成最多的课时'}),
        ('rp.noCourses', {'pt': 'Sem cursos para reportar ainda.', 'en': 'No courses to report yet.', 'es': 'Sin cursos para informar aún.', 'fr': 'Aucun cours à signaler pour l\'instant.', 'de': 'Noch keine Kurse zu berichten.', 'ar': 'لا دورات للتقرير بعد.', 'sw': 'Hakuna kozi za kuripoti bado.', 'zh': '暂无可报告的课程。'}),
        ('rp.noQuizzes', {'pt': 'Sem quizzes neste curso.', 'en': 'No quizzes in this course.', 'es': 'Sin quizzes en este curso.', 'fr': 'Aucun quiz dans ce cours.', 'de': 'Keine Quizze in diesem Kurs.', 'ar': 'لا اختبارات في هذه الدورة.', 'sw': 'Hakuna maswali katika kozi hii.', 'zh': '该课程没有测验。'}),
        ('rp.noLessons', {'pt': 'Sem conclusões de aulas registadas ainda.', 'en': 'No lesson completions recorded yet.', 'es': 'Sin completaciones de lecciones aún.', 'fr': 'Aucune leçon terminée pour l\'instant.', 'de': 'Noch keine abgeschlossenen Lektionen.', 'ar': 'لا إكمالات دروس مسجلة بعد.', 'sw': 'Hakuna kukamilika kwa masomo kurekodiwa bado.', 'zh': '尚无课时完成记录。'}),
        ('rp.thCourse', {'pt': 'Curso', 'en': 'Course', 'es': 'Curso', 'fr': 'Cours', 'de': 'Kurs', 'ar': 'الدورة', 'sw': 'Kozi', 'zh': '课程'}),
        ('rp.thStatus', {'pt': 'Estado', 'en': 'Status', 'es': 'Estado', 'fr': 'Statut', 'de': 'Status', 'ar': 'الحالة', 'sw': 'Hali', 'zh': '状态'}),
        ('rp.thEnrollments', {'pt': 'Inscrições', 'en': 'Enrollments', 'es': 'Inscripciones', 'fr': 'Inscriptions', 'de': 'Einschreibungen', 'ar': 'التسجيلات', 'sw': 'Usajili', 'zh': '注册'}),
        ('rp.thCompleted', {'pt': 'Concluídos', 'en': 'Completed', 'es': 'Completados', 'fr': 'Terminés', 'de': 'Abgeschlossen', 'ar': 'مكتملة', 'sw': 'Imekamilika', 'zh': '已完成'}),
        ('rp.thRate', {'pt': 'Taxa de conclusão', 'en': 'Completion rate', 'es': 'Tasa de finalización', 'fr': 'Taux d\'achèvement', 'de': 'Abschlussquote', 'ar': 'معدل الإكمال', 'sw': 'Kiwango cha kukamilika', 'zh': '完成率'}),
        ('rp.thProgress', {'pt': 'Progresso médio', 'en': 'Avg. progress', 'es': 'Progreso medio', 'fr': 'Progression moyenne', 'de': 'Ø Fortschritt', 'ar': 'متوسط التقدم', 'sw': 'Wastani wa maendeleo', 'zh': '平均进度'}),
        ('rp.thRating', {'pt': 'Avaliação média', 'en': 'Avg. rating', 'es': 'Valoración media', 'fr': 'Note moyenne', 'de': 'Ø Bewertung', 'ar': 'متوسط التقييم', 'sw': 'Wastani wa tathmini', 'zh': '平均评分'}),
        ('rp.thQuiz', {'pt': 'Quiz', 'en': 'Quiz', 'es': 'Quiz', 'fr': 'Quiz', 'de': 'Quiz', 'ar': 'اختبار', 'sw': 'Maswali', 'zh': '测验'}),
        ('rp.thAttempts', {'pt': 'Tentativas', 'en': 'Attempts', 'es': 'Intentos', 'fr': 'Tentatives', 'de': 'Versuche', 'ar': 'المحاولات', 'sw': 'Majaribio', 'zh': '尝试次数'}),
        ('rp.thAvgScore', {'pt': 'Média', 'en': 'Avg. score', 'es': 'Media', 'fr': 'Moyenne', 'de': 'Ø Ergebnis', 'ar': 'المتوسط', 'sw': 'Wastani', 'zh': '平均分'}),
        ('rp.thPassRate', {'pt': 'Aprovação', 'en': 'Pass rate', 'es': 'Aprobación', 'fr': 'Réussite', 'de': 'Bestehensquote', 'ar': 'نسبة النجاح', 'sw': 'Kiwango cha kufaulu', 'zh': '通过率'}),
        ('rp.thLesson', {'pt': 'Aula', 'en': 'Lesson', 'es': 'Lección', 'fr': 'Leçon', 'de': 'Lektion', 'ar': 'الدرس', 'sw': 'Somo', 'zh': '课时'}),
        ('rp.thCompletions', {'pt': 'Conclusões', 'en': 'Completions', 'es': 'Completaciones', 'fr': 'Achèvements', 'de': 'Abschlüsse', 'ar': 'الإكمالات', 'sw': 'Ukamilifu', 'zh': '完成次数'}),
    ],
    'cp.noResults': [
        ('cp.searching', {'pt': 'A pesquisar…', 'en': 'Searching…', 'es': 'Buscando…', 'fr': 'Recherche…', 'de': 'Suche…', 'ar': 'جارٍ البحث…', 'sw': 'Inatafuta…', 'zh': '搜索中…'}),
        ('cp.paths', {'pt': 'Trilhas', 'en': 'Paths', 'es': 'Rutas', 'fr': 'Parcours', 'de': 'Pfade', 'ar': 'المسارات', 'sw': 'Njia', 'zh': '学习路径'}),
        ('cp.lessons', {'pt': 'Aulas', 'en': 'Lessons', 'es': 'Lecciones', 'fr': 'Leçons', 'de': 'Lektionen', 'ar': 'الدروس', 'sw': 'Masomo', 'zh': '课时'}),
        ('cp.posts', {'pt': 'Posts do blog', 'en': 'Blog posts', 'es': 'Entradas del blog', 'fr': 'Articles du blog', 'de': 'Blog-Beiträge', 'ar': 'مقالات المدونة', 'sw': 'Machapisho ya blogu', 'zh': '博客文章'}),
    ],
    'rank.hint': [
        ('rank.byCategory', {'pt': 'Ranking por categoria', 'en': 'Ranking by category', 'es': 'Ranking por categoría', 'fr': 'Classement par catégorie', 'de': 'Ranking nach Kategorie', 'ar': 'الترتيب حسب الفئة', 'sw': 'Orodha kwa kategoria', 'zh': '按类别排名'}),
        ('rank.pickCategory', {'pt': 'Escolhe a categoria', 'en': 'Pick a category', 'es': 'Elige la categoría', 'fr': 'Choisis la catégorie', 'de': 'Kategorie wählen', 'ar': 'اختر الفئة', 'sw': 'Chagua kategoria', 'zh': '选择类别'}),
        ('rank.global', {'pt': 'Global', 'en': 'Global', 'es': 'Global', 'fr': 'Global', 'de': 'Global', 'ar': 'عام', 'sw': 'Jumla', 'zh': '全球'}),
        ('rank.catEmpty', {'pt': 'Ainda sem pontuação nesta categoria.', 'en': 'No scores in this category yet.', 'es': 'Aún sin puntuaciones en esta categoría.', 'fr': 'Aucun score dans cette catégorie.', 'de': 'Noch keine Punkte in dieser Kategorie.', 'ar': 'لا نقاط في هذه الفئة بعد.', 'sw': 'Hakuna alama katika kategoria hii bado.', 'zh': '该类别暂无积分。'}),
        ('rank.catCourses', {'pt': 'Cursos concluídos', 'en': 'Completed courses', 'es': 'Cursos completados', 'fr': 'Cours terminés', 'de': 'Abgeschlossene Kurse', 'ar': 'الدورات المكتملة', 'sw': 'Kozi zilizokamilika', 'zh': '完成课程'}),
        ('rank.catLessons', {'pt': 'Aulas concluídas', 'en': 'Completed lessons', 'es': 'Lecciones completadas', 'fr': 'Leçons terminées', 'de': 'Abgeschlossene Lektionen', 'ar': 'الدروس المكتملة', 'sw': 'Masomo yaliyokamilika', 'zh': '完成课时'}),
        ('rank.catFormula', {'pt': 'Pontos na categoria: 100 × cursos concluídos + 10 × aulas concluídas.', 'en': 'Category points: 100 × completed courses + 10 × completed lessons.', 'es': 'Puntos en la categoría: 100 × cursos completados + 10 × lecciones completadas.', 'fr': 'Points dans la catégorie : 100 × cours terminés + 10 × leçons terminées.', 'de': 'Kategoriepunkte: 100 × abgeschlossene Kurse + 10 × abgeschlossene Lektionen.', 'ar': 'نقاط الفئة: 100 × الدورات المكتملة + 10 × الدروس المكتملة.', 'sw': 'Alama za kategoria: 100 × kozi zilizokamilika + 10 × masomo yaliyokamilika.', 'zh': '类别积分：100 × 完成课程 + 10 × 完成课时。'}),
    ],
    'ad.couponAnyCat': [
        ('ad.couponAnyPath', {'pt': 'Qualquer trilha (cupões de certificado)', 'en': 'Any path (certificate coupons)', 'es': 'Cualquier ruta (cupones de certificado)', 'fr': 'Tout parcours (coupons de certificat)', 'de': 'Beliebiger Pfad (Zertifikatsgutscheine)', 'ar': 'أي مسار (قسائم الشهادات)', 'sw': 'Njia yoyote (kuponí za cheti)', 'zh': '任意路径（证书优惠券）'}),
        ('ad.couponPathLabel', {'pt': 'Trilha', 'en': 'Path', 'es': 'Ruta', 'fr': 'Parcours', 'de': 'Pfad', 'ar': 'المسار', 'sw': 'Njia', 'zh': '路径'}),
    ],
}

def insert_after(path, anchor_key, pairs):
    """Insere 1 par de chaves por ocorrência da âncora, com a língua certa
    para (ficheiro, ocorrência) segundo LANG_OF."""
    src = open(path, encoding='utf-8').read()
    anchor = f"'{anchor_key}'"
    occ = 0
    out = src
    idx = 0
    while True:
        pos = out.find(anchor, idx)
        if pos == -1:
            break
        occ += 1
        line_end = out.find('\n', pos)
        if line_end == -1:
            line_end = len(out)
        lang = LANG_OF[path].get(occ)
        if lang:
            chunk = ', '.join(f"{q(k)}: {q(tr[lang])}" for k, tr in pairs)
            ins = '\n  ' + chunk + ','
            out = out[:line_end] + ins + out[line_end:]
            idx = line_end + len(ins)
        else:
            idx = line_end
    open(path, 'w', encoding='utf-8').write(out)
    return occ

# ── executa ──
print('=== 1) reparação das chaves v2.47 (fr/de/ar/sw/zh) ===')
ok = fix_247()
print('reparação:', 'OK' if ok else 'FALHOU')
if not ok:
    sys.exit(1)

print('=== 2) inserção das chaves novas ×8 línguas ===')
for anchor, pairs in NEW.items():
    counts = []
    for f in FILES:
        n = insert_after(f, anchor, pairs)
        counts.append(n)
    print(f"âncora {anchor}: inserções {counts} (esperado [3,3,2])")

print('=== 3) verificação: cada chave nova deve aparecer 8× ===')
allok = True
for anchor, pairs in NEW.items():
    for k, _ in pairs:
        total = sum(open(f, encoding='utf-8').read().count(f"'{k}'") for f in FILES)
        if total != 8:
            print(f"ERRO: '{k}' aparece {total}× (esperado 8)")
            allok = False
print('TUDO OK' if allok else 'FALHOU')
sys.exit(0 if allok else 1)
