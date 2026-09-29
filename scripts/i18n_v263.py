#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.63 (Lote R): 27 chaves novas ×8 línguas
#   Fix schema: db.repairFromRepo/FromBundle/BundleVer (Reparar schema busca do repo)
#   R-3 A/B: ads.abTitle/abHint/abVariantB/abLinkB/abVariantRow
#   R-1 preferência: ads.repPref*/repFreq*
#   R-2 recibo simulado: ads.invoice* ({period}/{cpm})
#   R-4 denúncias: ads.reportFilter*/reportReasonAll/reportNone/reportMore ({n})
# Mapeamento (ficheiro, ocorrência) → língua:
#   dicts-1: 1=pt 2=en 3=es · dicts-2: 1=fr 2=de 3=ar · dicts-3: 1=sw 2=zh
# Âncoras em cadeia (cada grupo insere-se DEPOIS do anterior):
#   db.repairHint          → db.repairFrom* + BundleVer (3)
#   ads.reportNotifyHint   → ads.ab* (5)
#   ads.abVariantRow       → ads.repPref*/repFreq* (5)
#   ads.repFreqOff         → ads.invoice* (8)
#   ads.invoiceFootnote    → ads.reportFilter*/reason/none/more (6)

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

# ── Reparar schema: fonte/versão ─────────────────────────────────────────
DBREPAIR = [
    ('db.repairFromRepo', {'pt': 'Do repositório (GitHub)', 'en': 'From the repository (GitHub)', 'es': 'Del repositorio (GitHub)', 'fr': 'Depuis le dépôt (GitHub)', 'de': 'Aus dem Repository (GitHub)', 'ar': 'من المستودع (GitHub)', 'sw': 'Kutoka hazina (GitHub)', 'zh': '来自仓库（GitHub）'}),
    ('db.repairFromBundle', {'pt': 'Do bundle do deploy', 'en': 'From the deploy bundle', 'es': 'Del bundle del despliegue', 'fr': 'Depuis le bundle du déploiement', 'de': 'Aus dem Deploy-Bundle', 'ar': 'من حزمة النشر', 'sw': 'Kutoka kifurushi cha uwekaji', 'zh': '来自部署包'}),
    ('db.repairBundleVer', {'pt': 'Bundle local', 'en': 'Local bundle', 'es': 'Bundle local', 'fr': 'Bundle local', 'de': 'Lokales Bundle', 'ar': 'الحزمة المحلية', 'sw': 'Kifurushi cha ndani', 'zh': '本地部署包'}),
]
# ── R-3: teste A/B de criativos ──────────────────────────────────────────
AB = [
    ('ads.abTitle', {'pt': 'Teste A/B de criativos', 'en': 'A/B creative testing', 'es': 'Prueba A/B de creatividades', 'fr': 'Test A/B de créas', 'de': 'A/B-Test der Kreatives', 'ar': 'اختبار A/B للتصاميم', 'sw': 'Jaribio la A/B la tangazo', 'zh': 'A/B 创意测试'}),
    ('ads.abHint', {'pt': 'Com o criativo B preenchido, o anúncio alterna 50/50 entre A e B — compare o CTR no ranking', 'en': 'With creative B filled in, the ad alternates 50/50 between A and B — compare CTR in the ranking', 'es': 'Con el creativo B relleno, el anuncio alterna 50/50 entre A y B — compara el CTR en el ranking', 'fr': 'Avec la créa B remplie, la publicité alterne 50/50 entre A et B — comparez le CTR dans le classement', 'de': 'Mit ausgefüllter Variante B wechselt die Anzeige 50/50 zwischen A und B — vergleichen Sie die CTR im Ranking', 'ar': 'عند تعبئة التصميم ب، يتبدل الإعلان 50/50 بين أ وب — قارن معدل النقر في الترتيب', 'sw': 'Ukijaza tangazo B, tangazo hubadilika 50/50 kati ya A na B — linganisha CTR kwenye daraja', 'zh': '填写创意 B 后，广告将在 A 和 B 之间 50/50 轮播——在排名中比较 CTR'}),
    ('ads.abVariantB', {'pt': 'Criativo B (variante)', 'en': 'Creative B (variant)', 'es': 'Creativo B (variante)', 'fr': 'Créa B (variante)', 'de': 'Kreativ B (Variante)', 'ar': 'التصميم ب (البديل)', 'sw': 'Tangazo B (badiliko)', 'zh': '创意 B（变体）'}),
    ('ads.abLinkB', {'pt': 'Link do criativo B (opcional)', 'en': 'Creative B link (optional)', 'es': 'Enlace del creativo B (opcional)', 'fr': 'Lien de la créa B (facultatif)', 'de': 'Link von Kreativ B (optional)', 'ar': 'رابط التصميم ب (اختياري)', 'sw': 'Kiungo cha tangazo B (hiari)', 'zh': '创意 B 链接（可选）'}),
    ('ads.abVariantRow', {'pt': 'variante', 'en': 'variant', 'es': 'variante', 'fr': 'variante', 'de': 'Variante', 'ar': 'بديل', 'sw': 'badiliko', 'zh': '变体'}),
]
# ── R-1: preferência do relatório do parceiro ────────────────────────────
REPPREF = [
    ('ads.repPrefTitle', {'pt': 'Relatório por e-mail', 'en': 'Email report', 'es': 'Informe por correo', 'fr': 'Rapport par e-mail', 'de': 'Bericht per E-Mail', 'ar': 'تقرير بالبريد الإلكتروني', 'sw': 'Ripoti kwa barua pepe', 'zh': '邮件报告'}),
    ('ads.repPrefHint', {'pt': 'Com que frequência recebe o relatório de anúncios (notificação + push + e-mail)', 'en': 'How often you receive the ads report (notification + push + email)', 'es': 'Con qué frecuencia recibes el informe de anuncios (notificación + push + correo)', 'fr': 'À quelle fréquence vous recevez le rapport des publicités (notification + push + e-mail)', 'de': 'Wie oft Sie den Anzeigenbericht erhalten (Benachrichtigung + Push + E-Mail)', 'ar': 'كم مرة تتلقى تقرير الإعلانات (إشعار + push + بريد)', 'sw': 'Unapokea ripoti ya matangazo kwa nini (arifa + push + barua pepe)', 'zh': '接收广告报告的频率（通知 + 推送 + 邮件）'}),
    ('ads.repFreqDaily', {'pt': 'Diário (e semanal)', 'en': 'Daily (and weekly)', 'es': 'Diario (y semanal)', 'fr': 'Quotidien (et hebdomadaire)', 'de': 'Täglich (und wöchentlich)', 'ar': 'يومي (وأسبوعي)', 'sw': 'Kila siku (na kila wiki)', 'zh': '每日（及每周）'}),
    ('ads.repFreqWeekly', {'pt': 'Só semanal', 'en': 'Weekly only', 'es': 'Solo semanal', 'fr': 'Hebdomadaire seulement', 'de': 'Nur wöchentlich', 'ar': 'أسبوعي فقط', 'sw': 'Kila wiki tu', 'zh': '仅每周'}),
    ('ads.repFreqOff', {'pt': 'Desligado', 'en': 'Off', 'es': 'Apagado', 'fr': 'Désactivé', 'de': 'Aus', 'ar': 'إيقاف', 'sw': 'Imezimwa', 'zh': '关闭'}),
]
# ── R-2: recibo/factura simulada ─────────────────────────────────────────
INVOICE = [
    ('ads.invoiceTitle', {'pt': 'Recibo simulado da campanha', 'en': 'Simulated campaign receipt', 'es': 'Recibo simulado de la campaña', 'fr': 'Reçu simulé de la campagne', 'de': 'Simulierter Kampagnen-Beleg', 'ar': 'إيصال محاكى للحملة', 'sw': 'Risiti ya kampeni (mfano)', 'zh': '广告活动模拟收据'}),
    ('ads.invoicePrint', {'pt': 'Imprimir / Guardar PDF', 'en': 'Print / Save PDF', 'es': 'Imprimir / Guardar PDF', 'fr': 'Imprimer / Enregistrer en PDF', 'de': 'Drucken / PDF speichern', 'ar': 'طباعة / حفظ PDF', 'sw': 'Chapisha / Hifadhi PDF', 'zh': '打印 / 保存 PDF'}),
    ('ads.invoiceHint', {'pt': 'Valores do período: {period}. Documento apenas informativo — nada é cobrado.', 'en': 'Values for the period: {period}. Informational document only — nothing is charged.', 'es': 'Valores del período: {period}. Documento solo informativo — no se cobra nada.', 'fr': 'Valeurs de la période : {period}. Document informatif seulement — rien n’est facturé.', 'de': 'Werte für den Zeitraum: {period}. Nur informatives Dokument — nichts wird berechnet.', 'ar': 'قيم الفترة: {period}. وثيقة معلوماتية فقط — لا يُحصَّل أي مبلغ.', 'sw': 'Thamani za kipindi: {period}. Hati ya habari tu — hakuna kilichopaswa kulipwa.', 'zh': '该周期数据：{period}。仅供参考——不收取任何费用。'}),
    ('ads.invoiceSimulated', {'pt': 'Documento simulado (não fiscal)', 'en': 'Simulated document (not fiscal)', 'es': 'Documento simulado (no fiscal)', 'fr': 'Document simulé (non fiscal)', 'de': 'Simuliertes Dokument (nicht steuerlich)', 'ar': 'وثيقة محاكاة (غير مالية)', 'sw': 'Hati ya mfano (sio ya kodi)', 'zh': '模拟文件（非税务）'}),
    ('ads.invoiceValue', {'pt': 'Valor simulado', 'en': 'Simulated value', 'es': 'Valor simulado', 'fr': 'Valeur simulée', 'de': 'Simulierter Wert', 'ar': 'قيمة محاكاة', 'sw': 'Thamani ya mfano', 'zh': '模拟价值'}),
    ('ads.invoiceEmpty', {'pt': 'Sem anúncios no período selecionado', 'en': 'No ads in the selected period', 'es': 'Sin anuncios en el período seleccionado', 'fr': 'Aucune publicité sur la période choisie', 'de': 'Keine Anzeigen im gewählten Zeitraum', 'ar': 'لا إعلانات في الفترة المحددة', 'sw': 'Hakuna matangazo kwenye kipindi kilichochaguliwa', 'zh': '所选周期内没有广告'}),
    ('ads.invoiceTotal', {'pt': 'Total', 'en': 'Total', 'es': 'Total', 'fr': 'Total', 'de': 'Gesamt', 'ar': 'المجموع', 'sw': 'Jumla', 'zh': '合计'}),
    ('ads.invoiceFootnote', {'pt': 'Fórmula: impressões ÷ 1000 × CPM de referência ({cpm}). A plataforma NÃO cobra nada — valores só para planeamento.', 'en': 'Formula: impressions ÷ 1000 × reference CPM ({cpm}). The platform charges NOTHING — values for planning only.', 'es': 'Fórmula: impresiones ÷ 1000 × CPM de referencia ({cpm}). La plataforma NO cobra nada — valores solo para planificación.', 'fr': 'Formule : impressions ÷ 1000 × CPM de référence ({cpm}). La plateforme NE facture RIEN — valeurs pour planification seulement.', 'de': 'Formel: Impressionen ÷ 1000 × Referenz-CPM ({cpm}). Die Plattform berechnet NICHTS — Werte nur zur Planung.', 'ar': 'الصيغة: الظهور ÷ 1000 × CPM المرجعي ({cpm}). المنصة لا تُحصِّل شيئًا — قيم للتخطيط فقط.', 'sw': 'Fomula: maonekano ÷ 1000 × CPM ya marejeleo ({cpm}). Jukwaa HALIPISHI chochote — thamani kwa kupanga tu.', 'zh': '公式：展示 ÷ 1000 × 参考 CPM（{cpm}）。平台不收取任何费用——数值仅供规划。'}),
]
# ── R-4: filtros/paginação de denúncias ──────────────────────────────────
RPTFILTER = [
    ('ads.reportFilterAll', {'pt': 'Todos os estados', 'en': 'All statuses', 'es': 'Todos los estados', 'fr': 'Tous les états', 'de': 'Alle Status', 'ar': 'كل الحالات', 'sw': 'Hali zote', 'zh': '所有状态'}),
    ('ads.reportFilterOpen', {'pt': 'Abertas', 'en': 'Open', 'es': 'Abiertas', 'fr': 'Ouvertes', 'de': 'Offen', 'ar': 'مفتوحة', 'sw': 'Zilizofunguliwa', 'zh': '待处理'}),
    ('ads.reportFilterResolved', {'pt': 'Resolvidas', 'en': 'Resolved', 'es': 'Resueltas', 'fr': 'Résolues', 'de': 'Gelöst', 'ar': 'محلولة', 'sw': 'Zilizotatuliwa', 'zh': '已处理'}),
    ('ads.reportReasonAll', {'pt': 'Todos os motivos', 'en': 'All reasons', 'es': 'Todos los motivos', 'fr': 'Tous les motifs', 'de': 'Alle Gründe', 'ar': 'كل الأسباب', 'sw': 'Sababu zote', 'zh': '所有原因'}),
    ('ads.reportNone', {'pt': 'Nenhuma denúncia para este filtro', 'en': 'No reports for this filter', 'es': 'Ninguna denuncia para este filtro', 'fr': 'Aucun signalement pour ce filtre', 'de': 'Keine Meldungen für diesen Filter', 'ar': 'لا بلاغات لهذا الفلتر', 'sw': 'Hakuna ripoti kwa kichujio hiki', 'zh': '该筛选条件下没有举报'}),
    ('ads.reportMore', {'pt': 'Mostrar mais {n}', 'en': 'Show {n} more', 'es': 'Mostrar {n} más', 'fr': 'Afficher {n} de plus', 'de': '{n} weitere anzeigen', 'ar': 'عرض {n} أخرى', 'sw': 'Onyesha {n} zaidi', 'zh': '显示更多 {n} 条'}),
]

PASSES = [
    ('db.repairHint', DBREPAIR),
    ('ads.reportNotifyHint', AB),
    ('ads.abVariantRow', REPPREF),
    ('ads.repFreqOff', INVOICE),
    ('ads.invoiceFootnote', RPTFILTER),
]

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

if __name__ == '__main__':
    for f in FILES:
        for anchor, pairs in PASSES:
            n = insert_after(f, anchor, pairs)
            print(f"{f} :: após '{anchor}' → {n} ocorrência(s)")
        print('---')
    total = sum(len(p) for _, p in PASSES)
    print(f'{total} chaves ×8 = {total * 8} entradas')
