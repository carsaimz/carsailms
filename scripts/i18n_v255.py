#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.55 (Lote X): adiciona as 15 chaves novas ×8 línguas.
# Mapeamento (ficheiro, ocorrência) → língua (como no v250…v254):
#   dicts-1: 1=pt 2=en 3=es · dicts-2: 1=fr 2=de 3=ar · dicts-3: 1=sw 2=zh
# Âncoras (cada uma com contagem esperada [3,3,2]):
#   pf.digestHint → pf.webcal* (X-1 revogar token WebCal + X-5 cartão em todas as áreas)
#   cp.lessons → cp.notes (X-3 ⌘K procura nas notas do caderno)
#   ad.digestInstrOk → ad.digestPreview*/digestStud/digestInstr (X-2 pré-visualização do digest)
#   in.syllabusOk → in.syllabusModules (X-4 cabeçalhos de módulo ignorados)

D1 = 'src/lib/i18n/dicts-1.ts'
D2 = 'src/lib/i18n/dicts-2.ts'
D3 = 'src/lib/i18n/dicts-3.ts'
FILES = [D1, D2, D3]
LANG_OF = {
    D1: {1: 'pt', 2: 'en', 3: 'es'},
    D2: {1: 'fr', 2: 'de', 3: 'ar'},
    D3: {1: 'sw', 2: 'zh'},
}

def q(s):
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"

NEW = {
    'pf.digestHint': [
        # pf.webcal* — X-1/X-5: cartão WebCal no perfil (todas as áreas)
        ('pf.webcalT', {'pt': 'Calendário WebCal', 'en': 'WebCal calendar', 'es': 'Calendario WebCal', 'fr': 'Agenda WebCal', 'de': 'WebCal-Kalender', 'ar': 'تقويم WebCal', 'sw': 'Kalenda ya WebCal', 'zh': 'WebCal 日历'}),
        ('pf.webcalCopy', {'pt': 'Copiar URL WebCal', 'en': 'Copy WebCal URL', 'es': 'Copiar URL WebCal', 'fr': 'Copier l\u2019URL WebCal', 'de': 'WebCal-URL kopieren', 'ar': 'نسخ رابط WebCal', 'sw': 'Nakili URL ya WebCal', 'zh': '复制 WebCal 链接'}),
        ('pf.webcalReset', {'pt': 'Gerar novo token', 'en': 'Generate new token', 'es': 'Generar nuevo token', 'fr': 'Générer un nouveau jeton', 'de': 'Neues Token generieren', 'ar': 'توليد رمز جديد', 'sw': 'Tengeneza tokeni mpya', 'zh': '生成新令牌'}),
        ('pf.webcalResetMsg', {'pt': 'Gerar um novo token invalida o URL de subscrição actual — terás de o colar outra vez no Google/Apple Calendar. Continuar?', 'en': 'Generating a new token invalidates your current subscription URL — you will have to paste it into Google/Apple Calendar again. Continue?', 'es': 'Generar un nuevo token invalida el URL de suscripción actual — tendrás que pegarlo otra vez en Google/Apple Calendar. ¿Continuar?', 'fr': 'Générer un nouveau jeton invalide l\u2019URL d\u2019abonnement actuel — tu devras le coller à nouveau dans Google/Apple Agenda. Continuer ?', 'de': 'Ein neues Token macht deine aktuelle Abo-URL ungültig — du musst sie erneut in Google/Apple Kalender einfügen. Fortfahren?', 'ar': 'توليد رمز جديد يُبطل رابط الاشتراك الحالي — سيتعين عليك لصقه مرة أخرى في تقويم Google/Apple. هل تريد المتابعة؟', 'sw': 'Kutengeneza tokeni mpya kunafuta URL ya usajili ya sasa — utalazimu kuiweka tena kwenye Google/Apple Calendar. Uendelee?', 'zh': '生成新令牌会使当前的订阅链接失效 — 你需要重新粘贴到 Google/Apple 日历。要继续吗？'}),
        ('pf.webcalResetOk', {'pt': 'Novo token gerado — o URL antigo deixa de funcionar; o novo URL foi copiado', 'en': 'New token generated — the old URL no longer works; the new URL was copied', 'es': 'Nuevo token generado — el URL antiguo deja de funcionar; el nuevo URL fue copiado', 'fr': 'Nouveau jeton généré — l\u2019ancien URL ne fonctionne plus ; le nouvel URL a été copié', 'de': 'Neues Token erstellt — die alte URL funktioniert nicht mehr; die neue URL wurde kopiert', 'ar': 'تم توليد رمز جديد — الرابط القديم لم يعد يعمل؛ تم نسخ الرابط الجديد', 'sw': 'Tokeni mpya imetengenezwa — URL ya zamani haifanyi kazi; URL mpya imenakiliwa', 'zh': '新令牌已生成 — 旧链接已失效；新链接已复制'}),
        ('pf.webcalHint', {'pt': 'Subscreve o teu calendário (Google/Apple/Outlook) com o URL pessoal: inclui as aulas ao vivo e os prazos dos cursos em que estás inscrito ou que lecionas. Gerar um novo token invalida o URL antigo.', 'en': 'Subscribe your calendar (Google/Apple/Outlook) with your personal URL: it includes live lessons and deadlines from courses you are enrolled in or teach. Generating a new token invalidates the old URL.', 'es': 'Suscribe tu calendario (Google/Apple/Outlook) con el URL personal: incluye las clases en vivo y los plazos de los cursos en los que estás inscrito o que impartes. Generar un nuevo token invalida el URL antiguo.', 'fr': 'Abonne ton agenda (Google/Apple/Outlook) avec ton URL personnel : il inclut les cours en direct et les échéances des cours où tu es inscrit ou que tu enseignes. Générer un nouveau jeton invalide l\u2019ancien URL.', 'de': 'Abonniere deinen Kalender (Google/Apple/Outlook) mit deiner persönlichen URL: sie enthält Live-Lektionen und Fristen der Kurse, in denen du eingeschrieben bist oder die du unterrichtest. Ein neues Token macht die alte URL ungültig.', 'ar': 'اشترك في تقويمك (Google/Apple/Outlook) برابطك الشخصي: يشمل الدروس المباشرة ومواعيد الدورات المسجل فيها أو التي تدرّسها. توليد رمز جديد يُبطل الرابط القديم.', 'sw': 'Jiandikishe kalenda yako (Google/Apple/Outlook) kwa URL yako ya kibinafsi: inajumuisha masomo ya moja kwa moja na muda wa mwisho wa kozi ulizojiandikisha au unayofundisha. Kutengeneza tokeni mpya kunafuta URL ya zamani.', 'zh': '使用个人链接订阅你的日历（Google/Apple/Outlook）：包含你注册或教授课程的直播课和截止日期。生成新令牌会使旧链接失效。'}),
    ],
    'cp.lessons': [
        # cp.notes — X-3: grupo das notas do utilizador no ⌘K
        ('cp.notes', {'pt': 'As minhas notas', 'en': 'My notes', 'es': 'Mis notas', 'fr': 'Mes notes', 'de': 'Meine Notizen', 'ar': 'ملاحظاتي', 'sw': 'Maelezo yangu', 'zh': '我的笔记'}),
    ],
    'ad.digestInstrOk': [
        # ad.digestPreview*/digestStud/digestInstr — X-2: pré-visualização do digest
        ('ad.digestPreviewT', {'pt': 'Pré-visualizar digest', 'en': 'Preview digest', 'es': 'Previsualizar resumen', 'fr': 'Prévisualiser le résumé', 'de': 'Digest-Vorschau', 'ar': 'معاينة الملخص', 'sw': 'Muhtasari wa kuonyesha', 'zh': '预览摘要'}),
        ('ad.digestPreviewHint', {'pt': 'Escolhe um utilizador e vê o resumo que ele receberia nesta semana (estudante e formador) — nada é enviado nem gravado.', 'en': 'Pick a user and see the digest they would receive this week (student and instructor) — nothing is sent or saved.', 'es': 'Elige un usuario y ve el resumen que recibiría esta semana (estudiante y formador) — no se envía ni se guarda nada.', 'fr': 'Choisis un utilisateur et vois le résumé qu\u2019il recevrait cette semaine (étudiant et formateur) — rien n\u2019est envoyé ni enregistré.', 'de': 'Wähle einen Benutzer und sieh den Digest, den er diese Woche erhalten würde (Schüler und Trainer) — nichts wird gesendet oder gespeichert.', 'ar': 'اختر مستخدماً واطلع على الملخص الذي سيصله هذا الأسبوع (طالب ومدرّب) — لا يُرسل ولا يُحفظ شيء.', 'sw': 'Chagua mtumiaji uone muhtasari angeupokea wiki hii (mwanafunzi na mwalimu) — hakuna kitu kinachotumwa au kuhifadhiwa.', 'zh': '选择一位用户，查看他本周会收到的摘要（学生和讲师）— 不会发送或保存任何内容。'}),
        ('ad.digestPreviewSearch', {'pt': 'Pesquisar utilizador por nome ou e-mail…', 'en': 'Search user by name or email…', 'es': 'Buscar usuario por nombre o correo…', 'fr': 'Rechercher un utilisateur par nom ou e-mail…', 'de': 'Benutzer nach Name oder E-Mail suchen…', 'ar': 'ابحث عن مستخدم بالاسم أو البريد…', 'sw': 'Tafuta mtumiaji kwa jina au barua pepe…', 'zh': '按姓名或邮箱搜索用户…'}),
        ('ad.digestStud', {'pt': 'Resumo do estudante', 'en': 'Student digest', 'es': 'Resumen del estudiante', 'fr': 'Résumé de l\u2019étudiant', 'de': 'Schüler-Digest', 'ar': 'ملخص الطالب', 'sw': 'Muhtasari wa mwanafunzi', 'zh': '学生摘要'}),
        ('ad.digestInstr', {'pt': 'Resumo do formador', 'en': 'Instructor digest', 'es': 'Resumen del formador', 'fr': 'Résumé du formateur', 'de': 'Trainer-Digest', 'ar': 'ملخص المدرّب', 'sw': 'Muhtasari wa mwalimu', 'zh': '讲师摘要'}),
        ('ad.digestPreviewNone', {'pt': 'Esta semana não há nada no digest deste utilizador.', 'en': 'Nothing in the digest for this user this week.', 'es': 'Esta semana no hay nada en el resumen de este usuario.', 'fr': 'Cette semaine, il n\u2019y a rien dans le résumé de cet utilisateur.', 'de': 'Diese Woche ist im Digest dieses Benutzers nichts enthalten.', 'ar': 'لا يوجد شيء في ملخص هذا المستخدم هذا الأسبوع.', 'sw': 'Wiki hii hakuna kitu kwenye muhtasari wa mtumiaji huyu.', 'zh': '该用户本周的摘要没有任何内容。'}),
        ('ad.digestPreviewFoot', {'pt': 'Pré-visualização — nada foi enviado nem gravado.', 'en': 'Preview — nothing was sent or saved.', 'es': 'Previsualización — no se envió ni guardó nada.', 'fr': 'Prévisualisation — rien n\u2019a été envoyé ni enregistré.', 'de': 'Vorschau — es wurde nichts gesendet oder gespeichert.', 'ar': 'معاينة — لم يُرسل أو يُحفظ أي شيء.', 'sw': 'Onyesho — hakuna kitu kilichotumwa au kuhifadhiwa.', 'zh': '预览 — 未发送或保存任何内容。'}),
    ],
    'in.syllabusOk': [
        # in.syllabusModules — X-4: cabeçalhos de módulo ignorados na importação
        ('in.syllabusModules', {'pt': '{m} cabeçalhos de módulo ignorados (o LMS ainda não agrupa por módulos)', 'en': '{m} module headings ignored (the LMS does not group by modules yet)', 'es': '{m} encabezados de módulo ignorados (el LMS aún no agrupa por módulos)', 'fr': '{m} en-têtes de module ignorés (le LMS ne regroupe pas encore par modules)', 'de': '{m} Modul-Überschriften ignoriert (das LMS gruppiert noch nicht nach Modulen)', 'ar': 'تم تجاهل {m} من عناوين الوحدات (النظام لا يجمع حسب الوحدات بعد)', 'sw': 'Vichwa {m} vya moduli vimepuuzwa (mfumo haujaunganisha kwa moduli bado)', 'zh': '已忽略 {m} 个模块标题（系统尚不支持按模块分组）'}),
    ],
}

def insert_after(path, anchor_key, pairs):
    """Insere os pares numa linha nova após CADA ocorrência da âncora, com a
    língua certa para (ficheiro, ocorrência) segundo LANG_OF."""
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

print('=== v2.55: inserção das chaves do Lote X ×8 línguas ===')
for anchor, pairs in NEW.items():
    counts = []
    for f in FILES:
        n = insert_after(f, anchor, pairs)
        counts.append(n)
    print(f"âncora {anchor}: inserções {counts} (esperado [3,3,2])")

# verificação: cada chave nova deve ter 8 ocorrências NO TOTAL
import re
all_keys = [k for pairs in NEW.values() for k, _ in pairs]
ok = True
for k in all_keys:
    total = sum(len(re.findall(re.escape(q(k)) + ':', open(f, encoding='utf-8').read())) for f in FILES)
    if total != 8:
        print(f"ERRO: {k} tem {total} ocorrências no total (esperado 8)")
        ok = False
if ok:
    print('OK: todas as chaves presentes ×8 línguas (3+3+2)')
