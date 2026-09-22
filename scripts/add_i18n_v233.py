#!/usr/bin/env python3
# Carsai LMS v2.33 — chaves i18n novas:
#  · Certificado pago (250 MT) → cert.*
#  · Conversão MZN→USD no checkout → ck.usdEquiv / ck.usdAuto / ck.usdManual
#  · Últimos posts na página inicial → h.posts / h.postsSub
#  · Settings: certificado, saques por verificação, moeda → set.*
import re

NEW = {
"PT": """
  // v2.33 — Certificado pago (250 MT) + conversão MZN→USD + últimos posts
  'cert.available': 'Certificado disponível', 'cert.get': 'Obter certificado',
  'cert.feeHint': 'Taxa única para emitir o certificado deste curso',
  'cert.dialogTitle': 'Obter certificado', 'cert.feeLabel': 'Taxa do certificado',
  'cert.sent': 'Pedido enviado — o certificado é emitido após a aprovação do pagamento.',
  'cert.pendingInfo': 'Assim que o pagamento for aprovado, o certificado aparece no teu perfil (secção Certificados).',
  'cert.completedHint': 'Pede o teu certificado no topo da página.',
  'cert.issued': 'Certificado emitido — disponível no teu perfil',
  'cert.viewProfile': 'Ver no perfil',
  'ck.usdEquiv': 'Equivalente em USD',
  'ck.usdAuto': 'Stripe/PayPal cobram em USD — ≈ {usd} (taxa {rate} MT/USD, definida pela plataforma).',
  'ck.usdManual': 'Este método cobra em USD — transfere ≈ {usd} (taxa {rate} MT/USD).',
  'h.posts': 'Últimos posts', 'h.postsSub': 'Novidades, dicas e histórias da comunidade Carsai',
  'set.certWdTitle': 'Certificados, saques e moeda',
  'set.certWdHint': 'Taxa do certificado, conversão MZN→USD e mínimos de saque por estado de verificação.',
  'set.certFee': 'Taxa do certificado (MT)', 'set.certFeeHint': '0 = certificados grátis',
  'set.usdRate': '1 USD em MT', 'set.usdRateHint': 'Converte no checkout (Stripe/PayPal e métodos USD)',
  'set.wdMinVerified': 'Mínimo de saque (verificado)', 'set.wdMinUnverified': 'Mínimo de saque (não verificado)',
""",
"EN": """
  // v2.33 — Paid certificate (250 MT) + MZN→USD conversion + latest posts
  'cert.available': 'Certificate available', 'cert.get': 'Get certificate',
  'cert.feeHint': 'One-off fee to issue this course certificate',
  'cert.dialogTitle': 'Get certificate', 'cert.feeLabel': 'Certificate fee',
  'cert.sent': 'Request sent — the certificate is issued once the payment is approved.',
  'cert.pendingInfo': 'As soon as the payment is approved, the certificate appears in your profile (Certificates section).',
  'cert.completedHint': 'Request your certificate at the top of the page.',
  'cert.issued': 'Certificate issued — available in your profile',
  'cert.viewProfile': 'View in profile',
  'ck.usdEquiv': 'USD equivalent',
  'ck.usdAuto': 'Stripe/PayPal charge in USD — ≈ {usd} (rate {rate} MT/USD, set by the platform).',
  'ck.usdManual': 'This method charges in USD — transfer ≈ {usd} (rate {rate} MT/USD).',
  'h.posts': 'Latest posts', 'h.postsSub': 'News, tips and stories from the Carsai community',
  'set.certWdTitle': 'Certificates, withdrawals & currency',
  'set.certWdHint': 'Certificate fee, MZN→USD rate and withdrawal minimums per verification status.',
  'set.certFee': 'Certificate fee (MT)', 'set.certFeeHint': '0 = free certificates',
  'set.usdRate': '1 USD in MT', 'set.usdRateHint': 'Converts at checkout (Stripe/PayPal and USD methods)',
  'set.wdMinVerified': 'Withdrawal minimum (verified)', 'set.wdMinUnverified': 'Withdrawal minimum (unverified)',
""",
"ES": """
  // v2.33 — Certificado de pago (250 MT) + conversión MZN→USD + últimas publicaciones
  'cert.available': 'Certificado disponible', 'cert.get': 'Obtener certificado',
  'cert.feeHint': 'Tarifa única para emitir el certificado de este curso',
  'cert.dialogTitle': 'Obtener certificado', 'cert.feeLabel': 'Tarifa del certificado',
  'cert.sent': 'Solicitud enviada — el certificado se emite tras la aprobación del pago.',
  'cert.pendingInfo': 'Cuando el pago se apruebe, el certificado aparecerá en tu perfil (sección Certificados).',
  'cert.completedHint': 'Solicita tu certificado en la parte superior de la página.',
  'cert.issued': 'Certificado emitido — disponible en tu perfil',
  'cert.viewProfile': 'Ver en el perfil',
  'ck.usdEquiv': 'Equivalente en USD',
  'ck.usdAuto': 'Stripe/PayPal cobran en USD — ≈ {usd} (tasa {rate} MT/USD, definida por la plataforma).',
  'ck.usdManual': 'Este método cobra en USD — transfiere ≈ {usd} (tasa {rate} MT/USD).',
  'h.posts': 'Últimas publicaciones', 'h.postsSub': 'Noticias, consejos e historias de la comunidad Carsai',
  'set.certWdTitle': 'Certificados, retiros y moneda',
  'set.certWdHint': 'Tarifa del certificado, tasa MZN→USD y mínimos de retiro según verificación.',
  'set.certFee': 'Tarifa del certificado (MT)', 'set.certFeeHint': '0 = certificados gratis',
  'set.usdRate': '1 USD en MT', 'set.usdRateHint': 'Convierte en el checkout (Stripe/PayPal y métodos USD)',
  'set.wdMinVerified': 'Mínimo de retiro (verificado)', 'set.wdMinUnverified': 'Mínimo de retiro (no verificado)',
""",
"FR": """
  // v2.33 — Certificat payant (250 MT) + conversion MZN→USD + derniers articles
  'cert.available': 'Certificat disponible', 'cert.get': 'Obtenir le certificat',
  'cert.feeHint': "Frais uniques pour émettre le certificat de ce cours",
  'cert.dialogTitle': 'Obtenir le certificat', 'cert.feeLabel': 'Frais du certificat',
  'cert.sent': "Demande envoyée — le certificat est émis après l'approbation du paiement.",
  'cert.pendingInfo': "Dès que le paiement est approuvé, le certificat apparaît dans votre profil (section Certificats).",
  'cert.completedHint': 'Demandez votre certificat en haut de la page.',
  'cert.issued': 'Certificat émis — disponible dans votre profil',
  'cert.viewProfile': 'Voir dans le profil',
  'ck.usdEquiv': 'Équivalent en USD',
  'ck.usdAuto': 'Stripe/PayPal facturent en USD — ≈ {usd} (taux {rate} MT/USD, défini par la plateforme).',
  'ck.usdManual': 'Ce moyen facture en USD — transférez ≈ {usd} (taux {rate} MT/USD).',
  'h.posts': 'Derniers articles', 'h.postsSub': 'Actualités, conseils et histoires de la communauté Carsai',
  'set.certWdTitle': 'Certificats, retraits et devise',
  'set.certWdHint': "Frais de certificat, taux MZN→USD et minimums de retrait selon la vérification.",
  'set.certFee': 'Frais du certificat (MT)', 'set.certFeeHint': '0 = certificats gratuits',
  'set.usdRate': '1 USD en MT', 'set.usdRateHint': 'Convertit au paiement (Stripe/PayPal et moyens USD)',
  'set.wdMinVerified': 'Retrait minimum (vérifié)', 'set.wdMinUnverified': 'Retrait minimum (non vérifié)',
""",
"DE": """
  // v2.33 — Kostenpflichtiges Zertifikat (250 MT) + MZN→USD-Umrechnung + neueste Beiträge
  'cert.available': 'Zertifikat verfügbar', 'cert.get': 'Zertifikat holen',
  'cert.feeHint': 'Einmalige Gebühr für das Zertifikat dieses Kurses',
  'cert.dialogTitle': 'Zertifikat holen', 'cert.feeLabel': 'Zertifikatsgebühr',
  'cert.sent': 'Antrag gesendet — das Zertifikat wird nach Zahlungsbestätigung ausgestellt.',
  'cert.pendingInfo': 'Sobald die Zahlung genehmigt ist, erscheint das Zertifikat in deinem Profil (Abschnitt Zertifikate).',
  'cert.completedHint': 'Fordere dein Zertifikat oben auf der Seite an.',
  'cert.issued': 'Zertifikat ausgestellt — in deinem Profil verfügbar',
  'cert.viewProfile': 'Im Profil ansehen',
  'ck.usdEquiv': 'USD-Äquivalent',
  'ck.usdAuto': 'Stripe/PayPal berechnen in USD — ≈ {usd} (Kurs {rate} MT/USD, von der Plattform festgelegt).',
  'ck.usdManual': 'Diese Methode berechnet in USD — überweise ≈ {usd} (Kurs {rate} MT/USD).',
  'h.posts': 'Neueste Beiträge', 'h.postsSub': 'Neuigkeiten, Tipps und Geschichten der Carsai-Community',
  'set.certWdTitle': 'Zertifikate, Auszahlungen & Währung',
  'set.certWdHint': 'Zertifikatsgebühr, MZN→USD-Kurs und Auszahlungslimits je Verifizierungsstatus.',
  'set.certFee': 'Zertifikatsgebühr (MT)', 'set.certFeeHint': '0 = kostenlose Zertifikate',
  'set.usdRate': '1 USD in MT', 'set.usdRateHint': 'Rechnet beim Checkout um (Stripe/PayPal und USD-Methoden)',
  'set.wdMinVerified': 'Auszahlungslimit (verifiziert)', 'set.wdMinUnverified': 'Auszahlungslimit (unverifiziert)',
""",
"AR": """
  // v2.33 — شهادة مدفوعة (250 MT) + تحويل MZN→USD + أحدث المقالات
  'cert.available': 'الشهادة متاحة', 'cert.get': 'احصل على الشهادة',
  'cert.feeHint': 'رسوم لمرة واحدة لإصدار شهادة هذه الدورة',
  'cert.dialogTitle': 'احصل على الشهادة', 'cert.feeLabel': 'رسوم الشهادة',
  'cert.sent': 'تم إرسال الطلب — تُصدر الشهادة بعد الموافقة على الدفع.',
  'cert.pendingInfo': 'بمجرد الموافقة على الدفع، تظهر الشهادة في ملفك الشخصي (قسم الشهادات).',
  'cert.completedHint': 'اطلب شهادتك في أعلى الصفحة.',
  'cert.issued': 'تم إصدار الشهادة — متاحة في ملفك الشخصي',
  'cert.viewProfile': 'عرض في الملف الشخصي',
  'ck.usdEquiv': 'المكافئ بالدولار',
  'ck.usdAuto': 'تفرض Stripe/PayPal بالدولار — ≈ {usd} (سعر {rate} MT/USD، تحدده المنصة).',
  'ck.usdManual': 'هذه الطريقة تفرض بالدولار — حوّل ≈ {usd} (سعر {rate} MT/USD).',
  'h.posts': 'أحدث المقالات', 'h.postsSub': 'أخبار ونصائح وقصص من مجتمع Carsai',
  'set.certWdTitle': 'الشهادات والسحب والعملة',
  'set.certWdHint': 'رسوم الشهادة وسعر MZN→USD وحدود السحب حسب حالة التوثيق.',
  'set.certFee': 'رسوم الشهادة (MT)', 'set.certFeeHint': '0 = شهادات مجانية',
  'set.usdRate': '1 دولار بالمتكال', 'set.usdRateHint': 'يحوّل عند الدفع (Stripe/PayPal والطرق بالدولار)',
  'set.wdMinVerified': 'حد السحب (موثق)', 'set.wdMinUnverified': 'حد السحب (غير موثق)',
""",
"SW": """
  // v2.33 — Cheti cha malipo (250 MT) + ubadilishaji MZN→USD + machapisho mapya
  'cert.available': 'Cheti kinapatikana', 'cert.get': 'Pata cheti',
  'cert.feeHint': 'Ada ya mara moja kutoa cheti cha kozi hii',
  'cert.dialogTitle': 'Pata cheti', 'cert.feeLabel': 'Ada ya cheti',
  'cert.sent': 'Ombi limetumwa — cheti kinatolewa baada ya malipo kuidhinishwa.',
  'cert.pendingInfo': 'Malipo yakidhinishwa, cheti kinaonekana kwenye wasifu wako (sehemu ya Cheti).',
  'cert.completedHint': 'Omba cheti chako juu ya ukurasa.',
  'cert.issued': 'Cheti kimetolewa — kinapatikana kwenye wasifu wako',
  'cert.viewProfile': 'Ona kwenye wasifu',
  'ck.usdEquiv': 'Sawa na USD',
  'ck.usdAuto': 'Stripe/PayPal hutoa ada kwa USD — ≈ {usd} (kiwango {rate} MT/USD, kinachoainishwa na jukwaa).',
  'ck.usdManual': 'Njia hii inatoa ada kwa USD — tuma ≈ {usd} (kiwango {rate} MT/USD).',
  'h.posts': 'Machapisho mapya', 'h.postsSub': 'Habari, vidokezo na hadithi kutoka kwa jamii ya Carsai',
  'set.certWdTitle': 'Vyeti, kutoa pesa na sarafu',
  'set.certWdHint': 'Ada ya cheti, kiwango cha MZN→USD na viwango vidogo vya kutoa kwa hali ya uthibitisho.',
  'set.certFee': 'Ada ya cheti (MT)', 'set.certFeeHint': '0 = vyeti bure',
  'set.usdRate': '1 USD kwa MT', 'set.usdRateHint': 'Hubadilisha kwenye malipo (Stripe/PayPal na njia za USD)',
  'set.wdMinVerified': 'Kiwango cha chini cha kutoa (amethibitishwa)', 'set.wdMinUnverified': 'Kiwango cha chini cha kutoa (hajathibitishwa)',
""",
"ZH": """
  // v2.33 — 付费证书（250 MT）+ MZN→USD 换算 + 最新文章
  'cert.available': '证书已可领取', 'cert.get': '获取证书',
  'cert.feeHint': '签发本课程证书的一次性费用',
  'cert.dialogTitle': '获取证书', 'cert.feeLabel': '证书费用',
  'cert.sent': '申请已提交 — 付款批准后即签发证书。',
  'cert.pendingInfo': '付款获批后，证书会出现在你的个人资料中（“证书”栏目）。',
  'cert.completedHint': '请在页面顶部领取你的证书。',
  'cert.issued': '证书已签发 — 可在个人资料中查看',
  'cert.viewProfile': '在个人资料中查看',
  'ck.usdEquiv': '美元等值',
  'ck.usdAuto': 'Stripe/PayPal 以美元收费 — ≈ {usd}（汇率 {rate} MT/USD，由平台设定）。',
  'ck.usdManual': '此方式以美元收费 — 请转账 ≈ {usd}（汇率 {rate} MT/USD）。',
  'h.posts': '最新文章', 'h.postsSub': 'Carsai 社区的新闻、技巧与故事',
  'set.certWdTitle': '证书、提现与货币',
  'set.certWdHint': '证书费用、MZN→USD 汇率以及按认证状态区分的提现最低额度。',
  'set.certFee': '证书费用（MT）', 'set.certFeeHint': '0 = 免费证书',
  'set.usdRate': '1 美元兑 MT', 'set.usdRateHint': '结账时自动换算（Stripe/PayPal 及美元方式）',
  'set.wdMinVerified': '提现最低额度（已认证）', 'set.wdMinUnverified': '提现最低额度（未认证）',
""",
}

NEW_KEYS: list[str] = []
for lang, block in NEW.items():
    for m in re.finditer(r"'([a-z]+\.[A-Za-z0-9_]+)':", block):
        if m.group(1) not in NEW_KEYS:
            NEW_KEYS.append(m.group(1))
print(f'{len(NEW_KEYS)} chaves novas × {len(NEW)} idiomas')

TARGETS = [
    ('src/lib/i18n/dicts-1.ts', 'PT', 'PT'),
    ('src/lib/i18n/dicts-1.ts', 'EN', 'EN'),
    ('src/lib/i18n/dicts-1.ts', 'ES', 'ES'),
    ('src/lib/i18n/dicts-2.ts', 'FR', 'FR'),
    ('src/lib/i18n/dicts-2.ts', 'DE', 'DE'),
    ('src/lib/i18n/dicts-2.ts', 'AR', 'AR'),
    ('src/lib/i18n/dicts-3.ts', 'SW', 'SW'),
    ('src/lib/i18n/dicts-3.ts', 'ZH', 'ZH'),
]

def seg_of(src, const):
    marker = f'export const {const}: Dict = {{\n'
    assert marker in src, f'marker {const} em falta'
    start = src.index(marker)
    nxt = src.find('export const', start + len(marker))
    end = nxt if nxt > 0 else len(src)
    return marker, start, end

for path, const, lang in TARGETS:
    src = open(path).read()
    marker, start, end = seg_of(src, const)
    seg = src[start:end]
    if "'cert.available'" in seg:
        print(f'{path} [{const}]: nada a fazer (inserção)')
    else:
        seg = marker + NEW[lang] + seg[len(marker):]
        src = src[:start] + seg + src[end:]
        print(f'{path} [{const}]: +{len(NEW_KEYS)} chaves')
    open(path, 'w').write(src)

print('Concluído.')
