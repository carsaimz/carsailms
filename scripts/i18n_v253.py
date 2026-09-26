#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.53 (Lote V): adiciona as 22 chaves novas ×8 línguas.
# Mapeamento (ficheiro, ocorrência) → língua (o correcto, como no v250/v251/v252):
#   dicts-1: 1=pt 2=en 3=es · dicts-2: 1=fr 2=de 3=ar · dicts-3: 1=sw 2=zh
# Âncoras (cada uma com contagem esperada [3,3,2]):
#   ad.digestOk → ad.digestInstrOk
#   hm.more → wg.* (meta semanal)
#   shop.collectionPh → shop.bundle*
#   rp.thSatisfaction → rp.print*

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
    'ad.digestOk': [
        # ad.digestInstrOk — toast do botão manual (V-1 digest de formadores)
        ('ad.digestInstrOk', {'pt': 'Digest de formadores: {n} notificados, {e} e-mails', 'en': 'Instructor digest: {n} notified, {e} emails', 'es': 'Resumen para instructores: {n} notificados, {e} correos', 'fr': 'Résumé formateurs : {n} notifiés, {e} e-mails', 'de': 'Dozenten-Digest: {n} benachrichtigt, {e} E-Mails', 'ar': 'ملخص المدربين: تم إشعار {n}، {e} بريد إلكتروني', 'sw': 'Muhtasari wa waalimu: {n} wamearifiwa, barua pepe {e}', 'zh': '讲师摘要：已通知 {n} 人，{e} 封邮件'}),
    ],
    'hm.more': [
        # wg.* — meta semanal de estudo (V-2)
        ('wg.title', {'pt': 'Meta semanal de estudo', 'en': 'Weekly study goal', 'es': 'Meta semanal de estudio', 'fr': 'Objectif d\u2019étude hebdomadaire', 'de': 'Wöchentliches Lernziel', 'ar': 'هدف الدراسة الأسبوعي', 'sw': 'Lengo la wiki la kujifunza', 'zh': '每周学习目标'}),
        ('wg.perWeek', {'pt': 'aulas por semana', 'en': 'lessons per week', 'es': 'lecciones por semana', 'fr': 'leçons par semaine', 'de': 'Lektionen pro Woche', 'ar': 'دروس في الأسبوع', 'sw': 'masomo kwa wiki', 'zh': '节课 / 每周'}),
        ('wg.save', {'pt': 'Guardar meta', 'en': 'Save goal', 'es': 'Guardar meta', 'fr': 'Enregistrer l\u2019objectif', 'de': 'Ziel speichern', 'ar': 'حفظ الهدف', 'sw': 'Hifadhi lengo', 'zh': '保存目标'}),
        ('wg.progress', {'pt': '{done} de {target} aulas esta semana', 'en': '{done} of {target} lessons this week', 'es': '{done} de {target} lecciones esta semana', 'fr': '{done} leçons sur {target} cette semaine', 'de': '{done} von {target} Lektionen diese Woche', 'ar': '{done} من {target} دروس هذا الأسبوع', 'sw': '{done} kati ya masomo {target} wiki hii', 'zh': '本周已完成 {done}／{target} 节课'}),
        ('wg.reached', {'pt': 'Meta da semana alcançada!', 'en': 'Weekly goal reached!', 'es': '¡Meta semanal alcanzada!', 'fr': 'Objectif de la semaine atteint !', 'de': 'Wochenziel erreicht!', 'ar': 'تم تحقيق هدف الأسبوع!', 'sw': 'Lengo la wiki limefikiwa!', 'zh': '本周目标已达成！'}),
        ('wg.saved', {'pt': 'Meta guardada', 'en': 'Goal saved', 'es': 'Meta guardada', 'fr': 'Objectif enregistré', 'de': 'Ziel gespeichert', 'ar': 'تم حفظ الهدف', 'sw': 'Lengo limehifadhiwa', 'zh': '目标已保存'}),
        ('wg.invalid', {'pt': 'Meta inválida — escolhe entre 1 e 70 aulas por semana', 'en': 'Invalid goal — choose between 1 and 70 lessons per week', 'es': 'Meta inválida — elige entre 1 y 70 lecciones por semana', 'fr': 'Objectif invalide — choisis entre 1 et 70 leçons par semaine', 'de': 'Ungültiges Ziel — wähle 1 bis 70 Lektionen pro Woche', 'ar': 'هدف غير صالح — اختر بين 1 و 70 درساً في الأسبوع', 'sw': 'Lengo batili — chagua kati ya masomo 1 na 70 kwa wiki', 'zh': '目标无效 — 请选择每周 1 到 70 节课'}),
    ],
    'shop.collectionPh': [
        # shop.bundle* — pacotes de cosméticos (V-3)
        ('shop.bundles', {'pt': 'Pacotes com desconto', 'en': 'Discount bundles', 'es': 'Paquetes con descuento', 'fr': 'Lots à prix réduit', 'de': 'Rabatt-Bundles', 'ar': 'حزم بخصومات', 'sw': 'Fungasho zenye punguzo', 'zh': '折扣礼包'}),
        ('shop.bundleBuy', {'pt': 'Comprar pacote', 'en': 'Buy bundle', 'es': 'Comprar paquete', 'fr': 'Acheter le lot', 'de': 'Bundle kaufen', 'ar': 'شراء الحزمة', 'sw': 'Nunua fungasho', 'zh': '购买礼包'}),
        ('shop.bundleBought', {'pt': 'Pacote comprado — {n} item(ns) novo(s) no inventário', 'en': 'Bundle bought — {n} new item(s) in your inventory', 'es': 'Paquete comprado — {n} artículo(s) nuevo(s) en tu inventario', 'fr': 'Lot acheté — {n} nouvel(s) article(s) dans ton inventaire', 'de': 'Bundle gekauft — {n} neue(r) Artikel im Inventar', 'ar': 'تم شراء الحزمة — {n} عنصر جديد في مخزونك', 'sw': 'Fungasho limenunuliwa — vitu vipya {n} kwenye hesabu yako', 'zh': '礼包已购买 — {n} 件新物品已入库存'}),
        ('shop.bundleConfirm', {'pt': 'Comprar o pacote "{name}" por {price} pontos?', 'en': 'Buy the bundle "{name}" for {price} points?', 'es': '¿Comprar el paquete "{name}" por {price} puntos?', 'fr': 'Acheter le lot « {name} » pour {price} points ?', 'de': 'Das Bundle "{name}" für {price} Punkte kaufen?', 'ar': 'شراء الحزمة "{name}" مقابل {price} نقطة؟', 'sw': 'Nunua fungasho "{name}" kwa pointi {price}?', 'zh': '以 {price} 积分购买礼包"{name}"？'}),
        ('shop.bundleSave', {'pt': 'Poupa {n} pts', 'en': 'Save {n} pts', 'es': 'Ahorra {n} pts', 'fr': 'Économise {n} pts', 'de': '{n} P. sparen', 'ar': 'وفّر {n} نقطة', 'sw': 'Okoa pointi {n}', 'zh': '省 {n} 积分'}),
        ('shop.bundleAllOwned', {'pt': 'Já tens todos os itens', 'en': 'You already own all items', 'es': 'Ya tienes todos los artículos', 'fr': 'Tu as déjà tous les articles', 'de': 'Du besitzt bereits alle Artikel', 'ar': 'لديك جميع العناصر بالفعل', 'sw': 'Unavyo vitu vyote tayari', 'zh': '你已拥有全部物品'}),
        ('shop.bundleNew', {'pt': 'Novo pacote', 'en': 'New bundle', 'es': 'Nuevo paquete', 'fr': 'Nouveau lot', 'de': 'Neues Bundle', 'ar': 'حزمة جديدة', 'sw': 'Fungasho jipya', 'zh': '新建礼包'}),
        ('shop.bundleEdit', {'pt': 'Editar pacote', 'en': 'Edit bundle', 'es': 'Editar paquete', 'fr': 'Modifier le lot', 'de': 'Bundle bearbeiten', 'ar': 'تعديل الحزمة', 'sw': 'Hariri fungasho', 'zh': '编辑礼包'}),
        ('shop.bundleNone', {'pt': 'Sem pacotes — cria o primeiro com itens da loja.', 'en': 'No bundles — create the first one with shop items.', 'es': 'Sin paquetes — crea el primero con artículos de la tienda.', 'fr': 'Aucun lot — crée le premier avec des articles de la boutique.', 'de': 'Keine Bundles — erstelle das erste mit Shop-Artikeln.', 'ar': 'لا حزم — أنشئ الأولى بعناصر من المتجر.', 'sw': 'Hakuna fungasho — unda la kwanza na vitu vya duka.', 'zh': '暂无礼包 — 用商店物品创建第一个。'}),
        ('shop.bundleItems', {'pt': 'Itens do pacote', 'en': 'Bundle items', 'es': 'Artículos del paquete', 'fr': 'Articles du lot', 'de': 'Bundle-Artikel', 'ar': 'عناصر الحزمة', 'sw': 'Vitu vya fungasho', 'zh': '礼包内容'}),
        ('shop.bundleHint', {'pt': 'Soma individual dos itens: {n} pts — define o preço do pacote abaixo disso', 'en': 'Individual item sum: {n} pts — set the bundle price below that', 'es': 'Suma individual de los artículos: {n} pts — fija el precio del paquete por debajo', 'fr': 'Somme des articles : {n} pts — fixe le prix du lot en dessous', 'de': 'Summe der Artikel: {n} P. — lege den Bundle-Preis darunter fest', 'ar': 'مجموع العناصر فردياً: {n} نقطة — اجعل سعر الحزمة أقل من ذلك', 'sw': 'Jumla ya vitu binafsi: pointi {n} — weka bei ya fungasho chini ya hapo', 'zh': '物品单独总价：{n} 积分 — 请将礼包价格设得更低'}),
    ],
    'rp.thSatisfaction': [
        # rp.print* — relatórios imprimíveis (V-4)
        ('rp.print', {'pt': 'Versão PDF', 'en': 'PDF version', 'es': 'Versión PDF', 'fr': 'Version PDF', 'de': 'PDF-Version', 'ar': 'نسخة PDF', 'sw': 'Toleo la PDF', 'zh': 'PDF 版本'}),
        ('rp.printNow', {'pt': 'Imprimir / Guardar PDF', 'en': 'Print / Save PDF', 'es': 'Imprimir / Guardar PDF', 'fr': 'Imprimer / Enregistrer en PDF', 'de': 'Drucken / PDF speichern', 'ar': 'طباعة / حفظ PDF', 'sw': 'Chapisha / Hifadhi PDF', 'zh': '打印／保存 PDF'}),
        ('rp.printGenerated', {'pt': 'Gerado em', 'en': 'Generated on', 'es': 'Generado el', 'fr': 'Généré le', 'de': 'Erstellt am', 'ar': 'أُنشئ في', 'sw': 'Imetengenezwa', 'zh': '生成于'}),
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

print('=== v2.53: inserção das chaves do Lote V ×8 línguas ===')
for anchor, pairs in NEW.items():
    counts = []
    for f in FILES:
        n = insert_after(f, anchor, pairs)
        counts.append(n)
    print(f"âncora {anchor}: inserções {counts} (esperado [3,3,2])")

# verificação rápida: cada chave nova deve ter 8 ocorrências NO TOTAL
# (3 em dicts-1 [pt/en/es] + 3 em dicts-2 [fr/de/ar] + 2 em dicts-3 [sw/zh])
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
