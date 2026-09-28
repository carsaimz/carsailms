#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.59 (Lote N): 11 chaves novas ×8 línguas
#   N-1 mensagens: pesquisa + não lidas (msg.search*, msg.filterOn, c.clear)
#   N-2 relatórios: tempo real + abandono por aula (rp.started/abandon/timeAvg)
#   N-3 módulos: arrastar para dentro/fora (in.moduleMoved, in.noModule)
#   N-4 pódio: histórico público (rank.podHistory)
# Mapeamento (ficheiro, ocorrência) → língua (como no v250…v258):
#   dicts-1: 1=pt 2=en 3=es · dicts-2: 1=fr 2=de 3=ar · dicts-3: 1=sw 2=zh
# Âncoras (cada uma com contagem esperada [3,3,2]):
#   msg.tabChats      → msg.search* / msg.filterOn / c.clear
#   rp.thSatisfaction → rp.started / rp.abandon / rp.timeAvg
#   in.modulePh       → in.moduleMoved / in.noModule
#   rank.catFormula   → rank.podHistory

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
    'msg.tabChats': [
        # N-1: pesquisa de conversas e mensagens
        ('msg.searchPh', {'pt': 'Pesquisar conversas ou mensagens…', 'en': 'Search chats or messages…', 'es': 'Buscar conversas o mensajes…', 'fr': 'Rechercher des discussions ou messages…', 'de': 'Chats oder Nachrichten suchen…', 'ar': 'ابحث في المحادثات أو الرسائل…', 'sw': 'Tafuta mazungumzo au jumbe…', 'zh': '搜索聊天或消息…'}),
        ('msg.searchResults', {'pt': 'Mensagens encontradas', 'en': 'Messages found', 'es': 'Mensajes encontrados', 'fr': 'Messages trouvés', 'de': 'Gefundene Nachrichten', 'ar': 'الرسائل التي تم العثور عليها', 'sw': 'Jumbe zilizopatikana', 'zh': '找到的消息'}),
        ('msg.searchNone', {'pt': 'Sem resultados', 'en': 'No results', 'es': 'Sin resultados', 'fr': 'Aucun résultat', 'de': 'Keine Ergebnisse', 'ar': 'لا توجد نتائج', 'sw': 'Hakuna matokeo', 'zh': '无结果'}),
        ('msg.filterOn', {'pt': 'a mostrar', 'en': 'shown', 'es': 'mostrando', 'fr': 'affichés', 'de': 'angezeigt', 'ar': 'معروضة', 'sw': 'zinaonyeshwa', 'zh': '条显示'}),
        # X do campo de pesquisa
        ('c.clear', {'pt': 'Limpar', 'en': 'Clear', 'es': 'Limpiar', 'fr': 'Effacer', 'de': 'Löschen', 'ar': 'مسح', 'sw': 'Futa', 'zh': '清除'}),
    ],
    'rp.thSatisfaction': [
        # N-2: tempo real de visualização e abandono por aula (relatórios do formador)
        ('rp.started', {'pt': 'Iniciadas', 'en': 'Started', 'es': 'Iniciadas', 'fr': 'Commencées', 'de': 'Begonnen', 'ar': 'بدأها', 'sw': 'Zilizoanza', 'zh': '开始人数'}),
        ('rp.abandon', {'pt': 'Abandono', 'en': 'Drop-off', 'es': 'Abandono', 'fr': 'Abandon', 'de': 'Abbruchquote', 'ar': 'التسرّب', 'sw': 'Kukatisha', 'zh': '流失率'}),
        ('rp.timeAvg', {'pt': 'Tempo médio', 'en': 'Avg. time', 'es': 'Tiempo medio', 'fr': 'Temps moyen', 'de': 'Ø Zeit', 'ar': 'متوسط الوقت', 'sw': 'Muda wa wastani', 'zh': '平均时长'}),
    ],
    'in.modulePh': [
        # N-3: arrastar aulas entre módulos no editor
        ('in.moduleMoved', {'pt': 'Aula movida de módulo', 'en': 'Lesson moved between modules', 'es': 'Lección movida de módulo', 'fr': 'Leçon déplacée entre modules', 'de': 'Lektion zwischen Modulen verschoben', 'ar': 'تم نقل الدرس بين الوحدات', 'sw': 'Somo limetasuliwa kati ya moduli', 'zh': '课程已在模块间移动'}),
        ('in.noModule', {'pt': 'Larga aqui para tirar a aula do módulo', 'en': 'Drop here to remove the lesson from a module', 'es': 'Suelta aquí para sacar la lección del módulo', 'fr': 'Déposez ici pour sortir la leçon du module', 'de': 'Hier ablegen, um die Lektion aus dem Modul zu entfernen', 'ar': 'أفلت هنا لإخراج الدرس من الوحدة', 'sw': 'Dondoka hapa kutoa somo kutoka kwenye moduli', 'zh': '放到这里可将课程移出模块'}),
    ],
    'rank.catFormula': [
        # N-4: histórico público do pódio (todos os períodos fechados)
        ('rank.podHistory', {'pt': 'Histórico do pódio', 'en': 'Podium history', 'es': 'Historial del podio', 'fr': 'Historique du podium', 'de': 'Podiums-Verlauf', 'ar': 'سجل المنصة', 'sw': 'Historia ya kilele', 'zh': '领奖台历史'}),
    ],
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

print('=== v2.59: inserção das chaves do Lote N ×8 línguas ===')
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
        ok = False
        print(f"ERRO: {k} tem {total} ocorrências (esperado 8)")
print('verificação:', f"OK — {len(all_keys)} chaves ×8" if ok else 'FALHOU')
if not ok:
    raise SystemExit(1)
