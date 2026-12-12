#!/usr/bin/env python3
# v2.184: insere as chaves db.manualTitle / db.manualHint / db.manualApplied
# a seguir a 'db.sqlVia' em cada dicionário i18n (fallback manual no editor SQL).
import re, pathlib

NEW = {
    'pt': (
        "'db.sqlVia': 'Executado via',",
        "'db.manualTitle': 'Ligação manual (fallback)', "
        "'db.manualHint': 'Só preenche se alguma variável oficial faltar ao deployment — as da integração Supabase↔Vercel têm sempre prioridade. Aceita connection string postgres:// ou DSN PDO pgsql:host=…;dbname=…, SUPABASE_ACCESS_TOKEN e SUPABASE_PROJECT_REF; vale só para este pedido, nada fica guardado.', "
        "'db.manualApplied': 'Campos manuais em uso neste pedido (fallback)',",
    ),
    'en': (
        "'db.sqlVia': 'Executed via',",
        "'db.manualTitle': 'Manual connection (fallback)', "
        "'db.manualHint': 'Fill these only if an official variable is missing from the deployment — integration variables always win. Accepts a postgres:// connection string or PDO DSN pgsql:host=…;dbname=…, SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_REF; applies to this request only, nothing is stored.', "
        "'db.manualApplied': 'Manual fields in use for this request (fallback)',",
    ),
    'es': (
        "'db.sqlVia': 'Ejecutado vía',",
        "'db.manualTitle': 'Conexión manual (fallback)', "
        "'db.manualHint': 'Rellena sólo si falta alguna variable oficial en el deployment — las de la integración Supabase↔Vercel tienen prioridad. Acepta connection string postgres:// o DSN PDO pgsql:host=…;dbname=…, SUPABASE_ACCESS_TOKEN y SUPABASE_PROJECT_REF; vale sólo para esta petición, no se guarda nada.', "
        "'db.manualApplied': 'Campos manuales en uso en esta petición (fallback)',",
    ),
    'de': (
        "'db.sqlVia': 'Ausgeführt über',",
        "'db.manualTitle': 'Manuelle Verbindung (Fallback)', "
        "'db.manualHint': 'Nur ausfüllen, wenn eine offizielle Variable im Deployment fehlt — Integrationsvariablen haben immer Vorrang. Akzeptiert postgres://-Connection-String oder PDO-DSN pgsql:host=…;dbname=…, SUPABASE_ACCESS_TOKEN und SUPABASE_PROJECT_REF; gilt nur für diese Anfrage, nichts wird gespeichert.', "
        "'db.manualApplied': 'Manuelle Felder für diese Anfrage in Verwendung (Fallback)',",
    ),
    'fr': (
        "'db.sqlVia': 'Exécuté via',",
        "'db.manualTitle': 'Connexion manuelle (fallback)', "
        "'db.manualHint': 'À remplir uniquement si une variable officielle manque au déploiement — celles de l\\'intégration Supabase↔Vercel ont toujours la priorité. Accepte une connection string postgres:// ou un DSN PDO pgsql:host=…;dbname=…, SUPABASE_ACCESS_TOKEN et SUPABASE_PROJECT_REF ; vaut pour cette requête seulement, rien n\\'est stocké.', "
        "'db.manualApplied': 'Champs manuels utilisés pour cette requête (fallback)',",
    ),
    'zh': (
        "'db.sqlVia': '执行方式',",
        "'db.manualTitle': '手动连接（备用）', "
        "'db.manualHint': '仅当部署缺少某个官方变量时填写 — Supabase↔Vercel 集成变量始终优先。支持 postgres:// 连接字符串或 PDO DSN（pgsql:host=…;dbname=…）、SUPABASE_ACCESS_TOKEN 与 SUPABASE_PROJECT_REF；仅对本次请求生效，不会保存。', "
        "'db.manualApplied': '本次请求正在使用手动字段（备用）',",
    ),
    'ar': (
        "'db.sqlVia': 'تم التنفيذ عبر',",
        "'db.manualTitle': 'اتصال يدوي (بديل)', "
        "'db.manualHint': 'املأ هذه الحقول فقط إذا كان متغير رسمي ناقصاً في النشر — متغيرات تكامل Supabase↔Vercel لها الأولوية دائماً. يقبل سلسلة اتصال postgres:// أو DSN بصيغة PDO (pgsql:host=…;dbname=…) و SUPABASE_ACCESS_TOKEN و SUPABASE_PROJECT_REF؛ يسري على هذا الطلب فقط ولا يُخزَّن شيء.', "
        "'db.manualApplied': 'الحقول اليدوية قيد الاستخدام في هذا الطلب (بديل)',",
    ),
    'sw': (
        "'db.sqlVia': 'Imetekelezwa kupitia',",
        "'db.manualTitle': 'Muunganisho wa mkono (fallback)', "
        "'db.manualHint': 'Jaza tu endapo mojawapo ya vigezo rasmi inakosekana kwenye deployment — vigezo vya ushirikiano wa Supabase↔Vercel vina kipaumbele kila wakati. Inakubali connection string ya postgres:// au DSN ya PDO (pgsql:host=…;dbname=…), SUPABASE_ACCESS_TOKEN na SUPABASE_PROJECT_REF; hutumika kwa ombi hili tu, hakuna kinachohifadhiwa.', "
        "'db.manualApplied': 'Sehemu za mkono zinatumika kwa ombi hili (fallback)',",
    ),
}

base = pathlib.Path('/home/z/my-project/src/lib/i18n')
for lang, (anchor, insert) in NEW.items():
    p = base / f'dict-{lang}.ts'
    txt = p.read_text(encoding='utf-8')
    if "'db.manualTitle'" in txt:
        print(f'{lang}: já tem as chaves — skip')
        continue
    assert anchor in txt, f'{lang}: âncora db.sqlVia não encontrada'
    txt = txt.replace(anchor, anchor + ' ' + insert, 1)
    p.write_text(txt, encoding='utf-8')
    print(f'{lang}: 3 chaves inseridas após db.sqlVia')
