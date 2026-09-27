#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.57 (Lote Z): 6 chaves novas ×8 línguas + actualização do texto de
# chat.emptyContactsInstructor (mensagem do formador mais clara, menos
# "porta de inscrição"). Z-0: mensagens role-aware (admin inicia conversas).
# Mapeamento (ficheiro, ocorrência) → língua (como no v250…v256):
#   dicts-1: 1=pt 2=en 3=es · dicts-2: 1=fr 2=de 3=ar · dicts-3: 1=sw 2=zh
# Âncoras (cada uma com contagem esperada [3,3,2]):
#   chat.emptyContactsInstructor → chat.newConv / chat.newConvInstructor /
#                                  chat.emptyContactsAdmin (Z-0 mensagens)
#   in.backupOk → in.duplicate / in.dupOk / in.dupEmpty / in.copyTag (Z-1 duplicar curso)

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
    'chat.emptyContactsInstructor': [
        # Z-0: página de mensagens role-aware — admin também inicia conversas
        ('chat.newConv', {'pt': 'Nova conversa', 'en': 'New conversation', 'es': 'Nueva conversación', 'fr': 'Nouvelle conversation', 'de': 'Neue Unterhaltung', 'ar': 'محادثة جديدة', 'sw': 'Mazungumzo mapya', 'zh': '新对话'}),
        ('chat.newConvInstructor', {'pt': 'Conversar com os meus alunos', 'en': 'Talk to my students', 'es': 'Conversar con mis alumnos', 'fr': 'Discuter avec mes élèves', 'de': 'Mit meinen Teilnehmern sprechen', 'ar': 'التحدث مع طلابي', 'sw': 'Zungumza na wanafunzi wangu', 'zh': '与我的学生对话'}),
        ('chat.emptyContactsAdmin', {'pt': 'Sem outros utilizadores por agora — quando houver estudantes ou formadores, aparecem aqui.', 'en': 'No other users yet — students and instructors will appear here.', 'es': 'Sin otros usuarios por ahora — los estudiantes e instructores aparecerán aquí.', 'fr': 'Aucun autre utilisateur pour l\u2019instant — les élèves et les instructeurs apparaîtront ici.', 'de': 'Noch keine anderen Nutzer — Teilnehmer und Kursleiter erscheinen hier.', 'ar': 'لا يوجد مستخدمون آخرون بعد — سيظهر الطلاب والمدربون هنا.', 'sw': 'Hakuna watumiaji wengine kwa sasa — wanafunzi na waalimu wataonekana hapa.', 'zh': '暂时没有其他用户——学生和讲师会出现在这里。'}),
    ],
    'in.backupOk': [
        # Z-1: duplicar curso num clique (reutiliza a mecânica do backup Y-4)
        ('in.duplicate', {'pt': 'Duplicar curso', 'en': 'Duplicate course', 'es': 'Duplicar curso', 'fr': 'Dupliquer le cours', 'de': 'Kurs duplizieren', 'ar': 'تكرار الدورة', 'sw': 'Nakili kozi', 'zh': '复制课程'}),
        ('in.dupOk', {'pt': 'Curso duplicado — o novo curso está em rascunho', 'en': 'Course duplicated — the new course is a draft', 'es': 'Curso duplicado — el nuevo curso está en borrador', 'fr': 'Cours dupliqué — le nouveau cours est un brouillon', 'de': 'Kurs dupliziert — der neue Kurs ist ein Entwurf', 'ar': 'تم تكرار الدورة — الدورة الجديدة مسودة', 'sw': 'Kozi imenakiliwa — kozi mpya ni rasimu', 'zh': '课程已复制——新课程为草稿状态'}),
        ('in.dupEmpty', {'pt': 'O curso não tem aulas para duplicar', 'en': 'The course has no lessons to duplicate', 'es': 'El curso no tiene lecciones para duplicar', 'fr': 'Le cours n\u2019a pas de leçons à dupliquer', 'de': 'Der Kurs hat keine Lektionen zum Duplizieren', 'ar': 'الدورة لا تحتوي على دروس لتكرارها', 'sw': 'Kozi haina masomo ya kunakili', 'zh': '该课程没有可复制的课时'}),
        ('in.copyTag', {'pt': 'cópia', 'en': 'copy', 'es': 'copia', 'fr': 'copie', 'de': 'Kopie', 'ar': 'نسخة', 'sw': 'nakala', 'zh': '副本'}),
    ],
}

# texto novo de chat.emptyContactsInstructor ×8 (substituição de valor)
UPDATE_TEXT = {
    'pt': 'Ainda sem contactos — os alunos inscritos nos teus cursos e os teus amigos aparecem aqui.',
    'en': 'No contacts yet — students enrolled in your courses and your friends appear here.',
    'es': 'Aún sin contactos — los alumnos inscritos en tus cursos y tus amigos aparecen aquí.',
    'fr': 'Aucun contact pour l\u2019instant — les élèves inscrits à vos cours et vos amis apparaissent ici.',
    'de': 'Noch keine Kontakte — Teilnehmer deiner Kurse und deine Freunde erscheinen hier.',
    'ar': 'لا توجد جهات اتصال بعد — يظهر هنا الطلاب المسجلون في دوراتك وأصدقاؤك.',
    'sw': 'Hakuna anwani bado — wanafunzi waliojiandikisha kwenye kozi zako na marafiki zako huonekana hapa.',
    'zh': '还没有联系人——报名了你课程的学生和你的好友会出现在这里。',
}

def insert_after(path, anchor_key, pairs):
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

def update_value(path, key, lang):
    """Substitui o valor de `key` na ocorrência da língua `lang` neste ficheiro."""
    import re
    src = open(path, encoding='utf-8').read()
    anchor = f"'{key}'"
    occ = 0
    out = src
    idx = 0
    n = 0
    while True:
        pos = out.find(anchor, idx)
        if pos == -1:
            break
        occ += 1
        line_end = out.find('\n', pos)
        if line_end == -1:
            line_end = len(out)
        line = out[pos:line_end]
        if LANG_OF[path].get(occ) == lang:
            # substitui só o valor entre aspas a seguir aos dois-pontos
            new_line = re.sub(r":\s*'(.*)'\s*,?\s*$", lambda m: ": " + q(UPDATE_TEXT[lang]) + (',' if line.rstrip().endswith(',') else ''), line)
            out = out[:pos] + new_line + out[line_end:]
            n += 1
            idx = pos + len(new_line)
        else:
            idx = line_end
    open(path, 'w', encoding='utf-8').write(out)
    return n

print('=== v2.57: inserção das chaves do Lote Z ×8 línguas ===')
for anchor, pairs in NEW.items():
    counts = []
    for f in FILES:
        n = insert_after(f, anchor, pairs)
        counts.append(n)
    print(f"âncora {anchor}: inserções {counts} (esperado [3,3,2])")

print('=== actualização do texto de chat.emptyContactsInstructor ×8 ===')
total = 0
for f in FILES:
    for lang in LANG_OF[f].values():
        n = update_value(f, 'chat.emptyContactsInstructor', lang)
        total += n
print(f"valores substituídos: {total} (esperado 8)")

# verificação: cada chave nova deve ter 8 ocorrências NO TOTAL
import re
all_keys = [k for pairs in NEW.values() for k, _ in pairs]
ok = True
for k in all_keys:
    total = sum(len(re.findall(re.escape(q(k)) + ':', open(f, encoding='utf-8').read())) for f in FILES)
    if total != 8:
        ok = False
    print(f"  {k}: {total} {'OK' if total == 8 else 'ERRO'}")
# e a chave actualizada mantém 8
total = sum(len(re.findall(re.escape("'chat.emptyContactsInstructor'") + ':', open(f, encoding='utf-8').read())) for f in FILES)
print(f"  chat.emptyContactsInstructor: {total} {'OK' if total == 8 else 'ERRO'}")
ok = ok and total == 8
print('RESULTADO:', 'OK' if ok else 'FALHOU — rever antes de continuar')
