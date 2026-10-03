#!/usr/bin/env python3
# v2.88.0 — insere chaves i18n (an.activityAll, an.revenue12, an.noDataPeriod)
# nos 8 idiomas, ancoradas APÓS 'an.noData' de cada bloco.
# Idempotente: se a chave já existir no ficheiro, SKIP.
import re, sys

KEYS = ('an.activityAll', 'an.revenue12', 'an.noDataPeriod')

VALUES = {
    'PT': {
        'an.activityAll': 'Atividade — histórico completo (por mês)',
        'an.revenue12': 'Receita por mês (12 meses)',
        'an.noDataPeriod': 'Sem registos neste período — os totais históricos continuam nos cartões acima',
    },
    'EN': {
        'an.activityAll': 'Activity — full history (monthly)',
        'an.revenue12': 'Revenue by month (12 months)',
        'an.noDataPeriod': 'No records in this period — historical totals remain in the cards above',
    },
    'ES': {
        'an.activityAll': 'Actividad — historial completo (por mes)',
        'an.revenue12': 'Ingresos por mes (12 meses)',
        'an.noDataPeriod': 'Sin registros en este período — los totales históricos siguen en las tarjetas de arriba',
    },
    'FR': {
        'an.activityAll': 'Activité — historique complet (par mois)',
        'an.revenue12': 'Revenus par mois (12 mois)',
        'an.noDataPeriod': 'Aucun enregistrement sur cette période — les totaux historiques restent dans les cartes ci-dessus',
    },
    'DE': {
        'an.activityAll': 'Aktivität — vollständiger Verlauf (monatlich)',
        'an.revenue12': 'Einnahmen pro Monat (12 Monate)',
        'an.noDataPeriod': 'Keine Einträge in diesem Zeitraum — die historischen Summen stehen weiterhin in den Karten oben',
    },
    'AR': {
        'an.activityAll': 'النشاط — السجل الكامل (شهرياً)',
        'an.revenue12': 'الإيرادات شهرياً (12 شهراً)',
        'an.noDataPeriod': 'لا توجد سجلات في هذه الفترة — تظل الإجماليات التاريخية في البطاقات أعلاه',
    },
    'SW': {
        'an.activityAll': 'Shughuli — historia kamili (kwa mwezi)',
        'an.revenue12': 'Mapato kwa mwezi (miezi 12)',
        'an.noDataPeriod': 'Hakuna kumbukumbu kwenye kipindi hiki — jumla za kihistoria bado ziko kwenye kadi za juu',
    },
    'ZH': {
        'an.activityAll': '活动 — 完整历史（按月）',
        'an.revenue12': '月度收入（12 个月）',
        'an.noDataPeriod': '该时间段内没有记录 — 历史总计仍显示在上方的卡片中',
    },
}

FILES = {
    'src/lib/i18n/dicts-1.ts': ['PT', 'EN', 'ES'],
    'src/lib/i18n/dicts-2.ts': ['FR', 'DE', 'AR'],
    'src/lib/i18n/dicts-3.ts': ['SW', 'ZH'],
}

BLOCK_RE = re.compile(r'^export const ([A-Z]{2}): Dict')
NO_RE = re.compile(r"^(\s*)'an\.noData':")

ok = True
for path, langs in FILES.items():
    if any(KEYS[0] in l for l in open(path, encoding='utf-8')):
        print(f'SKIP {path} (chaves já presentes)'); continue
    lines = open(path, encoding='utf-8').read().split('\n')
    out, cur = [], None
    n_ins = 0
    for ln in lines:
        m = BLOCK_RE.match(ln)
        if m: cur = m.group(1)
        mm = NO_RE.match(ln)
        if mm and cur in VALUES:
            ind = mm.group(1); v = VALUES[cur]
            for k in KEYS:
                out.append(f"{ind}'{k}': '{v[k]}',")
            n_ins += len(KEYS)
        out.append(ln)
    expected = len(langs) * len(KEYS)
    if n_ins != expected:
        print(f'ERRO {path}: inseridas {n_ins}, esperadas {expected}'); ok = False; continue
    open(path, 'w', encoding='utf-8').write('\n'.join(out))
    print(f'OK {path}: +{n_ins} chaves (blocos: {", ".join(langs)})')

sys.exit(0 if ok else 1)
