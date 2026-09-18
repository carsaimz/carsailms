# -*- coding: utf-8 -*-
# v2.12 — chaves de cupons (st./ad.), histórico (c.history) e geração de quiz por IA (qb.ai*) nos 8 idiomas
# Âncora: linha 'n.wizard': dentro de cada secção de idioma (export const XX: Dict = {)
import io, re

NEW = {
    'PT': [
        ("'c.history'", 'Histórico'),
        ("'st.coupon'", 'Cupom de desconto'),
        ("'st.couponApply'", 'Aplicar'),
        ("'st.couponApplied'", 'Cupom aplicado ✓'),
        ("'st.couponInvalid'", 'Cupom inválido ou expirado'),
        ("'st.couponHint'", 'Tem um cupom? Escolha o curso, digite o código e clique em Aplicar para ver o valor com desconto.'),
        ("'st.finalAmount'", 'Valor com desconto'),
        ("'ad.couponAny'", 'Todos os cursos (sem restrição)'),
        ("'ad.couponAnyCat'", 'Todas as categorias (sem restrição)'),
        ("'ad.couponReport'", 'Relatório de uso de cupons'),
        ("'ad.couponNoUsage'", 'Nenhum cupom utilizado ainda'),
        ("'qb.aiGenerate'", 'Gerar com IA'),
        ("'qb.aiTitle'", 'Gerar perguntas com IA'),
        ("'qb.aiTopic'", 'Tema'),
        ("'qb.aiTopicPh'", 'ex.: Noções básicas de poupança em Meticais'),
        ("'qb.aiType'", 'Tipo de perguntas'),
        ("'qb.aiMixed'", 'Misto (escolha múltipla + resposta curta)'),
        ("'qb.aiDifficulty'", 'Dificuldade'),
        ("'qb.aiCount'", 'Quantidade (1–10)'),
        ("'qb.aiHint'", 'As perguntas geradas são acrescentadas ao teste para revisão antes de guardar — pode editar ou eliminar cada uma.'),
        ("'qb.aiDone'", 'Perguntas geradas e adicionadas'),
        ("'qb.aiFail'", 'Não foi possível gerar — verifique o provedor IA em Configurações → Chatbot'),
    ],
    'EN': [
        ("'c.history'", 'History'),
        ("'st.coupon'", 'Discount coupon'),
        ("'st.couponApply'", 'Apply'),
        ("'st.couponApplied'", 'Coupon applied ✓'),
        ("'st.couponInvalid'", 'Invalid or expired coupon'),
        ("'st.couponHint'", 'Have a coupon? Choose the course, type the code and click Apply to see the discounted amount.'),
        ("'st.finalAmount'", 'Discounted amount'),
        ("'ad.couponAny'", 'All courses (no restriction)'),
        ("'ad.couponAnyCat'", 'All categories (no restriction)'),
        ("'ad.couponReport'", 'Coupon usage report'),
        ("'ad.couponNoUsage'", 'No coupon used yet'),
        ("'qb.aiGenerate'", 'Generate with AI'),
        ("'qb.aiTitle'", 'Generate questions with AI'),
        ("'qb.aiTopic'", 'Topic'),
        ("'qb.aiTopicPh'", 'e.g. Savings basics in Metical'),
        ("'qb.aiType'", 'Question type'),
        ("'qb.aiMixed'", 'Mixed (multiple choice + short answer)'),
        ("'qb.aiDifficulty'", 'Difficulty'),
        ("'qb.aiCount'", 'Quantity (1–10)'),
        ("'qb.aiHint'", 'Generated questions are added to the quiz for review before saving — you can edit or delete each one.'),
        ("'qb.aiDone'", 'Questions generated and added'),
        ("'qb.aiFail'", 'Could not generate — check the AI provider in Settings → Chatbot'),
    ],
    'ES': [
        ("'c.history'", 'Historial'),
        ("'st.coupon'", 'Cupón de descuento'),
        ("'st.couponApply'", 'Aplicar'),
        ("'st.couponApplied'", 'Cupón aplicado ✓'),
        ("'st.couponInvalid'", 'Cupón inválido o caducado'),
        ("'st.couponHint'", '¿Tienes un cupón? Elige el curso, escribe el código y pulsa Aplicar para ver el importe con descuento.'),
        ("'st.finalAmount'", 'Importe con descuento'),
        ("'ad.couponAny'", 'Todos los cursos (sin restricción)'),
        ("'ad.couponAnyCat'", 'Todas las categorías (sin restricción)'),
        ("'ad.couponReport'", 'Informe de uso de cupones'),
        ("'ad.couponNoUsage'", 'Ningún cupón utilizado todavía'),
        ("'qb.aiGenerate'", 'Generar con IA'),
        ("'qb.aiTitle'", 'Generar preguntas con IA'),
        ("'qb.aiTopic'", 'Tema'),
        ("'qb.aiTopicPh'", 'ej.: Conceptos básicos de ahorro en Meticais'),
        ("'qb.aiType'", 'Tipo de preguntas'),
        ("'qb.aiMixed'", 'Mixto (opción múltiple + respuesta corta)'),
        ("'qb.aiDifficulty'", 'Dificultad'),
        ("'qb.aiCount'", 'Cantidad (1–10)'),
        ("'qb.aiHint'", 'Las preguntas generadas se añaden al test para revisión antes de guardar — puedes editar o eliminar cada una.'),
        ("'qb.aiDone'", 'Preguntas generadas y añadidas'),
        ("'qb.aiFail'", 'No se pudo generar — verifica el proveedor de IA en Configuración → Chatbot'),
    ],
    'FR': [
        ("'c.history'", 'Historique'),
        ("'st.coupon'", 'Coupon de réduction'),
        ("'st.couponApply'", 'Appliquer'),
        ("'st.couponApplied'", 'Coupon appliqué ✓'),
        ("'st.couponInvalid'", 'Coupon invalide ou expiré'),
        ("'st.couponHint'", "Vous avez un coupon ? Choisissez le cours, tapez le code et cliquez sur Appliquer pour voir le montant réduit."),
        ("'st.finalAmount'", 'Montant réduit'),
        ("'ad.couponAny'", 'Tous les cours (sans restriction)'),
        ("'ad.couponAnyCat'", 'Toutes les catégories (sans restriction)'),
        ("'ad.couponReport'", "Rapport d'utilisation des coupons"),
        ("'ad.couponNoUsage'", 'Aucun coupon utilisé pour le moment'),
        ("'qb.aiGenerate'", "Générer avec l'IA"),
        ("'qb.aiTitle'", "Générer des questions avec l'IA"),
        ("'qb.aiTopic'", 'Sujet'),
        ("'qb.aiTopicPh'", "ex. : Bases de l'épargne en Metical"),
        ("'qb.aiType'", 'Type de questions'),
        ("'qb.aiMixed'", 'Mixte (choix multiple + réponse courte)'),
        ("'qb.aiDifficulty'", 'Difficulté'),
        ("'qb.aiCount'", 'Quantité (1–10)'),
        ("'qb.aiHint'", 'Les questions générées sont ajoutées au quiz pour révision avant enregistrement — vous pouvez les modifier ou les supprimer.'),
        ("'qb.aiDone'", 'Questions générées et ajoutées'),
        ("'qb.aiFail'", "Impossible de générer — vérifiez le fournisseur d'IA dans Paramètres → Chatbot"),
    ],
    'DE': [
        ("'c.history'", 'Verlauf'),
        ("'st.coupon'", 'Gutschein'),
        ("'st.couponApply'", 'Anwenden'),
        ("'st.couponApplied'", 'Gutschein angewendet ✓'),
        ("'st.couponInvalid'", 'Ungültiger oder abgelaufener Gutschein'),
        ("'st.couponHint'", 'Haben Sie einen Gutschein? Wählen Sie den Kurs, geben Sie den Code ein und klicken Sie auf Anwenden, um den reduzierten Betrag zu sehen.'),
        ("'st.finalAmount'", 'Reduzierter Betrag'),
        ("'ad.couponAny'", 'Alle Kurse (ohne Einschränkung)'),
        ("'ad.couponAnyCat'", 'Alle Kategorien (ohne Einschränkung)'),
        ("'ad.couponReport'", 'Gutschein-Nutzungsbericht'),
        ("'ad.couponNoUsage'", 'Noch kein Gutschein verwendet'),
        ("'qb.aiGenerate'", 'Mit KI generieren'),
        ("'qb.aiTitle'", 'Fragen mit KI generieren'),
        ("'qb.aiTopic'", 'Thema'),
        ("'qb.aiTopicPh'", 'z. B. Grundlagen des Sparens in Metical'),
        ("'qb.aiType'", 'Fragetyp'),
        ("'qb.aiMixed'", 'Gemischt (Multiple Choice + Kurzantwort)'),
        ("'qb.aiDifficulty'", 'Schwierigkeit'),
        ("'qb.aiCount'", 'Anzahl (1–10)'),
        ("'qb.aiHint'", 'Die generierten Fragen werden vor dem Speichern zum Test hinzugefügt — Sie können jede bearbeiten oder löschen.'),
        ("'qb.aiDone'", 'Fragen generiert und hinzugefügt'),
        ("'qb.aiFail'", 'Generierung fehlgeschlagen — prüfen Sie den KI-Anbieter unter Einstellungen → Chatbot'),
    ],
    'AR': [
        ("'c.history'", 'السجل'),
        ("'st.coupon'", 'قسيمة خصم'),
        ("'st.couponApply'", 'تطبيق'),
        ("'st.couponApplied'", 'تم تطبيق القسيمة ✓'),
        ("'st.couponInvalid'", 'قسيمة غير صالحة أو منتهية الصلاحية'),
        ("'st.couponHint'", 'لديك قسيمة؟ اختر الدورة، اكتب الرمز وانقر على تطبيق لرؤية المبلغ بعد الخصم.'),
        ("'st.finalAmount'", 'المبلغ بعد الخصم'),
        ("'ad.couponAny'", 'جميع الدورات (بدون قيود)'),
        ("'ad.couponAnyCat'", 'جميع الفئات (بدون قيود)'),
        ("'ad.couponReport'", 'تقرير استخدام القسائم'),
        ("'ad.couponNoUsage'", 'لم تُستخدم أي قسيمة بعد'),
        ("'qb.aiGenerate'", 'التوليد بالذكاء الاصطناعي'),
        ("'qb.aiTitle'", 'توليد الأسئلة بالذكاء الاصطناعي'),
        ("'qb.aiTopic'", 'الموضوع'),
        ("'qb.aiTopicPh'", 'مثال: أساسيات الادخار بالمتيكال'),
        ("'qb.aiType'", 'نوع الأسئلة'),
        ("'qb.aiMixed'", 'مختلط (اختيار متعدد + إجابة قصيرة)'),
        ("'qb.aiDifficulty'", 'الصعوبة'),
        ("'qb.aiCount'", 'الكمية (1–10)'),
        ("'qb.aiHint'", 'تُضاف الأسئلة المولّدة إلى الاختبار للمراجعة قبل الحفظ — يمكنك تعديل كل سؤال أو حذفه.'),
        ("'qb.aiDone'", 'تم توليد الأسئلة وإضافتها'),
        ("'qb.aiFail'", 'تعذر التوليد — تحقق من مزود الذكاء الاصطناعي في الإعدادات → Chatbot'),
    ],
    'SW': [
        ("'c.history'", 'Historia'),
        ("'st.coupon'", 'Kuponi ya punguzo'),
        ("'st.couponApply'", 'Tumia'),
        ("'st.couponApplied'", 'Kuponi imetumika ✓'),
        ("'st.couponInvalid'", 'Kuponi batili au iliyoisha muda'),
        ("'st.couponHint'", 'Una kuponi? Chagua kozi, andika msimbo kisha bofya Tumia ili kuona kiasi baada ya punguzo.'),
        ("'st.finalAmount'", 'Kiasi baada ya punguzo'),
        ("'ad.couponAny'", 'Kozi zote (bila kikomo)'),
        ("'ad.couponAnyCat'", 'Kategoria zote (bila kikomo)'),
        ("'ad.couponReport'", 'Ripoti ya matumizi ya kuponi'),
        ("'ad.couponNoUsage'", 'Hakuna kuponi iliyotumika bado'),
        ("'qb.aiGenerate'", 'Tengeneza kwa AI'),
        ("'qb.aiTitle'", 'Tengeneza maswali kwa AI'),
        ("'qb.aiTopic'", 'Mada'),
        ("'qb.aiTopicPh'", 'mfano: Misingi ya kuokoba kwa Metical'),
        ("'qb.aiType'", 'Aina ya maswali'),
        ("'qb.aiMixed'", 'Mchanganyiko (chaguo nyingi + jibu fupi)'),
        ("'qb.aiDifficulty'", 'Ugumu'),
        ("'qb.aiCount'", 'Idadi (1–10)'),
        ("'qb.aiHint'", 'Maswali yaliyotengenezwa yanaongezwa kwenye mtihani kwa ukaguzi kabla ya kuhifadhi — unaweza kuhariri au kufuta kila moja.'),
        ("'qb.aiDone'", 'Maswali yametengenezwa na kuongezwa'),
        ("'qb.aiFail'", 'Imeshindikana kutengeneza — angalia mtoa huduma wa AI kwenye Mipangilio → Chatbot'),
    ],
    'ZH': [
        ("'c.history'", '历史'),
        ("'st.coupon'", '优惠券'),
        ("'st.couponApply'", '应用'),
        ("'st.couponApplied'", '优惠券已应用 ✓'),
        ("'st.couponInvalid'", '优惠券无效或已过期'),
        ("'st.couponHint'", '有优惠券？选择课程，输入代码并点击应用，查看折后金额。'),
        ("'st.finalAmount'", '折后金额'),
        ("'ad.couponAny'", '所有课程（无限制）'),
        ("'ad.couponAnyCat'", '所有分类（无限制）'),
        ("'ad.couponReport'", '优惠券使用报告'),
        ("'ad.couponNoUsage'", '尚未使用过优惠券'),
        ("'qb.aiGenerate'", '用 AI 生成'),
        ("'qb.aiTitle'", '用 AI 生成题目'),
        ("'qb.aiTopic'", '主题'),
        ("'qb.aiTopicPh'", '例如：梅蒂卡尔储蓄基础'),
        ("'qb.aiType'", '题目类型'),
        ("'qb.aiMixed'", '混合（选择题 + 简答题）'),
        ("'qb.aiDifficulty'", '难度'),
        ("'qb.aiCount'", '数量（1–10）'),
        ("'qb.aiHint'", '生成的题目会添加到测验中，保存前可以逐题编辑或删除。'),
        ("'qb.aiDone'", '题目已生成并添加'),
        ("'qb.aiFail'", '无法生成 — 请在 设置 → Chatbot 中检查 AI 提供商'),
    ],
}

TARGETS = [
    ('src/lib/i18n/dicts-1.ts', ['PT', 'EN', 'ES']),
    ('src/lib/i18n/dicts-2.ts', ['FR', 'DE', 'AR']),
    ('src/lib/i18n/dicts-3.ts', ['SW', 'ZH']),
]

def block(lang):
    lines = []
    for k, v in NEW[lang]:
        val = v.replace('\\', '\\\\').replace("'", "\\'")
        lines.append(f"  {k}: '{val}',")
    return '\n'.join(lines)

ok = True
for path, langs in TARGETS:
    with io.open(path, 'r', encoding='utf-8') as f:
        src = f.read()
    for lang in langs:
        m = re.search(r'export const %s: Dict = \{' % lang, src)
        if not m:
            print(f'ERRO: secção {lang} não encontrada em {path}'); ok = False; continue
        sec_start = m.end()
        a = src.find("'n.wizard':", sec_start)
        nxt = src.find('export const', sec_start + 5)
        sec_end = nxt if nxt > 0 else len(src)
        if a < 0 or a > sec_end:
            print(f'ERRO: âncora n.wizard não encontrada na secção {lang} de {path}'); ok = False; continue
        j = src.find('\n', a)
        src = src[:j] + '\n' + block(lang) + src[j:]
    with io.open(path, 'w', encoding='utf-8') as f:
        f.write(src)
    print(f'{path}: chaves inseridas para {", ".join(langs)}')

print('Concluído.' if ok else 'COM ERROS')
