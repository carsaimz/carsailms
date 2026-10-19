#!/usr/bin/env python3
# v2.123.0 — 5 chaves db.* ×8 idiomas (idempotente): repairPooler, sqlPgFail,
# execSqlCopy, execSqlHint, scanNote — inseridas a seguir a 'db.sqlNoServiceRole'
import pathlib
ROOT = pathlib.Path('/home/z/my-project')

K = {
'pt': [
 ('db.repairPooler', 'O host directo db.<ref>.supabase.co não responde por IPv4 — as ligações directas do Supabase são apenas IPv6 e o servidor só resolve IPv4. Usa a connection string do SESSION POOLER (painel do Supabase → Connect → Session pooler; porta 5432, utilizador postgres.<ref>) ou define SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF para aplicar via Management API.'),
 ('db.sqlPgFail', 'A ligação postgres directa falhou (o host db.<ref>.supabase.co é apenas IPv6) — usa a connection string do SESSION POOLER (porta 5432) ou cria a função exec_sql no painel do Supabase com o botão «Copiar SQL do exec_sql».'),
 ('db.execSqlCopy', 'Copiar SQL do exec_sql'),
 ('db.execSqlHint', '— cola no SQL Editor do painel do Supabase (Database → SQL Editor) e executa; cria a função sem ligação postgres.'),
 ('db.scanNote', 'Pesquisa feita por varredura das {n} linhas mais recentes — colunas jsonb não suportam pesquisa directa.'),
],
'en': [
 ('db.repairPooler', 'The direct host db.<ref>.supabase.co does not respond over IPv4 — Supabase direct connections are IPv6-only and the server resolves IPv4 only. Use the SESSION POOLER connection string (Supabase dashboard → Connect → Session pooler; port 5432, user postgres.<ref>) or set SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF to apply via the Management API.'),
 ('db.sqlPgFail', 'The direct postgres connection failed (the db.<ref>.supabase.co host is IPv6-only) — use the SESSION POOLER connection string (port 5432) or create the exec_sql function in the Supabase dashboard with the “Copy exec_sql SQL” button.'),
 ('db.execSqlCopy', 'Copy exec_sql SQL'),
 ('db.execSqlHint', '— paste it in the Supabase dashboard SQL Editor (Database → SQL Editor) and run; creates the function without a postgres connection.'),
 ('db.scanNote', 'Search done by scanning the {n} most recent rows — jsonb columns do not support direct search.'),
],
'es': [
 ('db.repairPooler', 'El host directo db.<ref>.supabase.co no responde por IPv4 — las conexiones directas de Supabase son solo IPv6 y el servidor solo resuelve IPv4. Usa la connection string del SESSION POOLER (panel de Supabase → Connect → Session pooler; puerto 5432, usuario postgres.<ref>) o define SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF para aplicar vía Management API.'),
 ('db.sqlPgFail', 'La conexión postgres directa falló (el host db.<ref>.supabase.co es solo IPv6) — usa la connection string del SESSION POOLER (puerto 5432) o crea la función exec_sql en el panel de Supabase con el botón «Copiar SQL del exec_sql».'),
 ('db.execSqlCopy', 'Copiar SQL del exec_sql'),
 ('db.execSqlHint', '— pégalo en el SQL Editor del panel de Supabase (Database → SQL Editor) y ejecuta; crea la función sin conexión postgres.'),
 ('db.scanNote', 'Búsqueda por barrido de las {n} filas más recientes — las columnas jsonb no admiten búsqueda directa.'),
],
'fr': [
 ('db.repairPooler', 'L’hôte direct db.<ref>.supabase.co ne répond pas en IPv4 — les connexions directes de Supabase sont IPv6 uniquement et le serveur ne résout qu’IPv4. Utilise la chaîne de connexion du SESSION POOLER (tableau Supabase → Connect → Session pooler ; port 5432, utilisateur postgres.<ref>) ou définis SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF pour passer par la Management API.'),
 ('db.sqlPgFail', 'La connexion postgres directe a échoué (l’hôte db.<ref>.supabase.co est IPv6 uniquement) — utilise la chaîne du SESSION POOLER (port 5432) ou crée la fonction exec_sql dans le tableau Supabase avec le bouton « Copier le SQL de exec_sql ».'),
 ('db.execSqlCopy', 'Copier le SQL de exec_sql'),
 ('db.execSqlHint', '— colle-le dans le SQL Editor du tableau Supabase (Database → SQL Editor) et exécute ; crée la fonction sans connexion postgres.'),
 ('db.scanNote', 'Recherche par balayage des {n} lignes les plus récentes — les colonnes jsonb ne supportent pas la recherche directe.'),
],
'de': [
 ('db.repairPooler', 'Der direkte Host db.<ref>.supabase.co antwortet nicht über IPv4 — direkte Supabase-Verbindungen sind nur IPv6 und der Server löst nur IPv4 auf. Nutze die Connection-String des SESSION POOLERS (Supabase-Dashboard → Connect → Session pooler; Port 5432, Benutzer postgres.<ref>) oder setze SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF für die Management API.'),
 ('db.sqlPgFail', 'Die direkte Postgres-Verbindung ist fehlgeschlagen (der Host db.<ref>.supabase.co ist nur IPv6) — nutze die Connection-String des SESSION POOLERS (Port 5432) oder lege die Funktion exec_sql im Supabase-Dashboard mit der Schaltfläche „exec_sql-SQL kopieren“ an.'),
 ('db.execSqlCopy', 'exec_sql-SQL kopieren'),
 ('db.execSqlHint', '— im SQL Editor des Supabase-Dashboards einfügen (Database → SQL Editor) und ausführen; legt die Funktion ohne Postgres-Verbindung an.'),
 ('db.scanNote', 'Suche durch Scannen der {n} neuesten Zeilen — jsonb-Spalten unterstützen keine direkte Suche.'),
],
'ar': [
 ('db.repairPooler', 'المضيف المباشر db.<ref>.supabase.co لا يستجيب عبر IPv4 — الاتصالات المباشرة لـ Supabase تعمل بـ IPv6 فقط والخادم يحلّ IPv4 فقط. استخدم سلسلة اتصال SESSION POOLER (لوحة Supabase ← Connect ← Session pooler؛ المنفذ 5432، المستخدم postgres.<ref>) أو اضبط SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF للتطبيق عبر Management API.'),
 ('db.sqlPgFail', 'فشل الاتصال المباشر بـ postgres (المضيف db.<ref>.supabase.co يعمل بـ IPv6 فقط) — استخدم سلسلة اتصال SESSION POOLER (المنفذ 5432) أو أنشئ الدالة exec_sql في لوحة Supabase بزر «نسخ SQL الخاص بـ exec_sql».'),
 ('db.execSqlCopy', 'نسخ SQL الخاص بـ exec_sql'),
 ('db.execSqlHint', '— الصقه في محرر SQL في لوحة Supabase (Database ← SQL Editor) ونفّذه؛ ينشئ الدالة دون اتصال postgres.'),
 ('db.scanNote', 'تم البحث بمسح أحدث {n} صفاً — أعمدة jsonb لا تدعم البحث المباشر.'),
],
'sw': [
 ('db.repairPooler', 'Mwenyeji wa moja kwa moja db.<ref>.supabase.co hujibu kwa IPv4 — miunganisho ya moja kwa moja ya Supabase ni IPv6 pekee na seva hutatua IPv4 pekee. Tumia connection string ya SESSION POOLER (dashibodi ya Supabase → Connect → Session pooler; lango 5432, mtumiaji postgres.<ref>) au weka SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF ili kutumia Management API.'),
 ('db.sqlPgFail', 'Muunganisho wa postgres wa moja kwa moja umeshindikana (mwenyeji db.<ref>.supabase.co ni IPv6 pekee) — tumia connection string ya SESSION POOLER (lango 5432) au unda function exec_sql kwenye dashibodi ya Supabase kwa kitufe «Nakili SQL ya exec_sql».'),
 ('db.execSqlCopy', 'Nakili SQL ya exec_sql'),
 ('db.execSqlHint', '— bandika kwenye SQL Editor ya dashibodi ya Supabase (Database → SQL Editor) kisha iendeshe; inaunda function bila muunganisho wa postgres.'),
 ('db.scanNote', 'Utafutaji umefanywa kwa kusafiri mistari {n} ya hivi karibuni — safu wima za jsonb hazitumii utafutaji wa moja kwa moja.'),
],
'zh': [
 ('db.repairPooler', '直连主机 db.<ref>.supabase.co 不响应 IPv4 — Supabase 直连仅支持 IPv6，而服务器只能解析 IPv4。请使用 SESSION POOLER 的连接字符串（Supabase 控制面板 → Connect → Session pooler；端口 5432，用户 postgres.<ref>），或设置 SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF 通过 Management API 应用。'),
 ('db.sqlPgFail', 'Postgres 直连失败（主机 db.<ref>.supabase.co 仅支持 IPv6）— 请使用 SESSION POOLER 连接字符串（端口 5432），或在 Supabase 控制面板中用「复制 exec_sql SQL」按钮创建 exec_sql 函数。'),
 ('db.execSqlCopy', '复制 exec_sql SQL'),
 ('db.execSqlHint', '— 粘贴到 Supabase 控制面板的 SQL 编辑器（Database → SQL Editor）并执行；无需 postgres 连接即可创建函数。'),
 ('db.scanNote', '搜索通过扫描最近 {n} 行完成 — jsonb 列不支持直接搜索。'),
],
}

FILES = {
 'src/lib/i18n/dicts-1.ts': ['pt', 'en', 'es'],
 'src/lib/i18n/dicts-2.ts': ['fr', 'de', 'ar'],
 'src/lib/i18n/dicts-3.ts': ['sw', 'zh'],
}
ANCHOR = "'db.sqlNoServiceRole':"
total = 0
for rel, langs in FILES.items():
    p = ROOT / rel
    text = p.read_text(encoding='utf-8')
    idxs = [i for i, line in enumerate(text.splitlines()) if ANCHOR in line]
    assert len(idxs) == len(langs), f'{rel}: {len(idxs)} âncoras para {len(langs)} línguas'
    # processa de trás para frente para não invalidar os índices
    for (line_no, lang) in reversed(list(zip(idxs, langs))):
        lines = text.splitlines(keepends=True)
        # secção da língua = do código desta até ao código da língua seguinte (ou +800 linhas)
        nxt = None
        for j, line2 in enumerate(lines):
            if j > line_no and ANCHOR in line2:
                nxt = j
                break
        section = ''.join(lines[line_no:nxt if nxt else line_no + 900])
        if all(f"'{k}'" in section for k, _ in K[lang]):
            print(f'SKIP {rel} {lang}')
            continue
        block = ''.join(f"  '{k}': '{v}',\n" for k, v in K[lang])
        lines.insert(line_no + 1, block)
        text = ''.join(lines)
        total += len(K[lang])
        print(f'OK {rel} {lang} (+{len(K[lang])})')
    p.write_text(text, encoding='utf-8')
print(f'total {total}')
