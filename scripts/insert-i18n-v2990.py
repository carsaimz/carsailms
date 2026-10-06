#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# Carsai LMS — v2.99.0: i18n (11 chaves ×8 idiomas)
#   pay.typeAll / pay.typeCourse / pay.typeCertificate / pay.typePremium
#     — factura = QUALQUER documento da plataforma, dividido por tipo
#   cert.issuedTab / cert.eligibleTab — separadores Emitidos / Elegíveis (admin)
#   cert.payPaid / cert.payPending / cert.payUnpaid — estado do pagamento da taxa
#   cert.issue / cert.issueOk / cert.already / cert.noEligible — emissão manual
#
# LIÇÕES APLICADAS (v2.98.0): os dicts têm 3 idiomas POR FICHEIRO — âncora tem
# de ser ÚNICA no ficheiro. Aqui a âncora é a linha 'inv.downloadPdf' de CADA
# idioma (valores distintos por idioma ⇒ únicos no ficheiro).
# Idempotência: se a 1.ª linha do bloco já estiver na janela de 300 chars antes
# da âncora → SKIP. 2.ª corrida = 8/8 SKIP.

ANCHORS = {
    'pt': {'file': 'src/lib/i18n/dicts-1.ts', "anchor": "'inv.downloadPdf': 'Baixar PDF'"},
    'en': {'file': 'src/lib/i18n/dicts-1.ts', "anchor": "'inv.downloadPdf': 'Download PDF'"},
    'es': {'file': 'src/lib/i18n/dicts-1.ts', "anchor": "'inv.downloadPdf': 'Descargar PDF'"},
    'fr': {'file': 'src/lib/i18n/dicts-2.ts', "anchor": "'inv.downloadPdf': 'Télécharger le PDF'"},
    'de': {'file': 'src/lib/i18n/dicts-2.ts', "anchor": "'inv.downloadPdf': 'PDF herunterladen'"},
    'ar': {'file': 'src/lib/i18n/dicts-2.ts', "anchor": "'inv.downloadPdf': 'تحميل PDF'"},
    'sw': {'file': 'src/lib/i18n/dicts-3.ts', "anchor": "'inv.downloadPdf': 'Pakua PDF'"},
    'zh': {'file': 'src/lib/i18n/dicts-3.ts', "anchor": "'inv.downloadPdf': '下载 PDF'"},
}

BLOCKS = {
    'pt': "  // v2.99: factura dividida por tipo + emissão manual de certificados\n  'pay.typeAll': 'Todos os tipos', 'pay.typeCourse': 'Inscrição', 'pay.typeCertificate': 'Certificado', 'pay.typePremium': 'Premium',\n  'cert.issuedTab': 'Emitidos', 'cert.eligibleTab': 'Elegíveis',\n  'cert.payPaid': 'Pago', 'cert.payPending': 'Pendente', 'cert.payUnpaid': 'Não pago',\n  'cert.issue': 'Emitir', 'cert.issueOk': 'Certificado emitido', 'cert.already': 'O certificado já existia', 'cert.noEligible': 'Nenhum estudante elegível — ainda sem cursos concluídos por certificar',\n",
    'en': "  // v2.99: invoices split by type + manual certificate issuing\n  'pay.typeAll': 'All types', 'pay.typeCourse': 'Enrollment', 'pay.typeCertificate': 'Certificate', 'pay.typePremium': 'Premium',\n  'cert.issuedTab': 'Issued', 'cert.eligibleTab': 'Eligible',\n  'cert.payPaid': 'Paid', 'cert.payPending': 'Pending', 'cert.payUnpaid': 'Unpaid',\n  'cert.issue': 'Issue', 'cert.issueOk': 'Certificate issued', 'cert.already': 'Certificate already existed', 'cert.noEligible': 'No eligible students — no completed courses awaiting a certificate',\n",
    'es': "  // v2.99: factura dividida por tipo + emisión manual de certificados\n  'pay.typeAll': 'Todos los tipos', 'pay.typeCourse': 'Inscripción', 'pay.typeCertificate': 'Certificado', 'pay.typePremium': 'Premium',\n  'cert.issuedTab': 'Emitidos', 'cert.eligibleTab': 'Elegibles',\n  'cert.payPaid': 'Pagado', 'cert.payPending': 'Pendiente', 'cert.payUnpaid': 'No pagado',\n  'cert.issue': 'Emitir', 'cert.issueOk': 'Certificado emitido', 'cert.already': 'El certificado ya existía', 'cert.noEligible': 'Ningún estudiante elegible — aún sin cursos completos por certificar',\n",
    'fr': "  // v2.99 : facture divisée par type + délivrance manuelle des certificats\n  'pay.typeAll': 'Tous les types', 'pay.typeCourse': 'Inscription', 'pay.typeCertificate': 'Certificat', 'pay.typePremium': 'Premium',\n  'cert.issuedTab': 'Délivrés', 'cert.eligibleTab': 'Éligibles',\n  'cert.payPaid': 'Payé', 'cert.payPending': 'En attente', 'cert.payUnpaid': 'Non payé',\n  'cert.issue': 'Délivrer', 'cert.issueOk': 'Certificat délivré', 'cert.already': 'Le certificat existait déjà', 'cert.noEligible': 'Aucun étudiant éligible — aucun cours terminé en attente de certificat',\n",
    'de': "  // v2.99: Rechnungen nach Art getrennt + manuelle Zertifikatsausstellung\n  'pay.typeAll': 'Alle Arten', 'pay.typeCourse': 'Einschreibung', 'pay.typeCertificate': 'Zertifikat', 'pay.typePremium': 'Premium',\n  'cert.issuedTab': 'Ausgestellt', 'cert.eligibleTab': 'Geeignet',\n  'cert.payPaid': 'Bezahlt', 'cert.payPending': 'Ausstehend', 'cert.payUnpaid': 'Unbezahlt',\n  'cert.issue': 'Ausstellen', 'cert.issueOk': 'Zertifikat ausgestellt', 'cert.already': 'Zertifikat existierte bereits', 'cert.noEligible': 'Keine geeigneten Teilnehmer — noch keine abgeschlossenen Kurse ohne Zertifikat',\n",
    'ar': "  // v2.99: الفواتير مقسمة حسب النوع + الإصدار اليدوي للشهادات\n  'pay.typeAll': 'كل الأنواع', 'pay.typeCourse': 'تسجيل', 'pay.typeCertificate': 'شهادة', 'pay.typePremium': 'بريميوم',\n  'cert.issuedTab': 'صادرة', 'cert.eligibleTab': 'مؤهلون',\n  'cert.payPaid': 'مدفوع', 'cert.payPending': 'قيد الانتظار', 'cert.payUnpaid': 'غير مدفوع',\n  'cert.issue': 'إصدار', 'cert.issueOk': 'تم إصدار الشهادة', 'cert.already': 'الشهادة كانت موجودة بالفعل', 'cert.noEligible': 'لا يوجد طلاب مؤهلون — لا توجد دورات مكتملة بانتظار شهادة',\n",
    'sw': "  // v2.99: Ankara kugawanywa kwa aina + kutoa cheti kwa mkono\n  'pay.typeAll': 'Aina zote', 'pay.typeCourse': 'Usajili', 'pay.typeCertificate': 'Cheti', 'pay.typePremium': 'Premium',\n  'cert.issuedTab': 'Zilizotolewa', 'cert.eligibleTab': 'Wanaofaa',\n  'cert.payPaid': 'Imelipwa', 'cert.payPending': 'Inasubtili', 'cert.payUnpaid': 'Haijalipwa',\n  'cert.issue': 'Toa', 'cert.issueOk': 'Cheti kitolewa', 'cert.already': 'Cheti kilikuwepo tayari', 'cert.noEligible': 'Hakuna wanafunzi wanaofaa — hakuna kozi zilizokamilika zinazosubiri cheti',\n",
    'zh': "  // v2.99：发票按类型分类 + 手动颁发证书\n  'pay.typeAll': '所有类型', 'pay.typeCourse': '报名', 'pay.typeCertificate': '证书', 'pay.typePremium': 'Premium',\n  'cert.issuedTab': '已颁发', 'cert.eligibleTab': '符合条件',\n  'cert.payPaid': '已付款', 'cert.payPending': '待定', 'cert.payUnpaid': '未付款',\n  'cert.issue': '颁发', 'cert.issueOk': '证书已颁发', 'cert.already': '证书已存在', 'cert.noEligible': '暂无符合条件的学生——没有已完成待发证书的课程',\n",
}

WINDOW = 300

def insert(path: str, anchor: str, block: str, tag: str) -> None:
    s = open(path, encoding='utf-8').read()
    n = s.count(anchor)
    if n != 1:
        print(f'ERRO {path} [{tag}]: âncora aparece {n}× (devia ser 1)')
        return
    idx = s.index(anchor)
    first = block.splitlines()[-1].strip()  # ÚLTIMA linha = a mais próxima da âncora (lição v2.98.0)
    if first in s[max(0, idx - WINDOW):idx]:
        print(f'SKIP {path} [{tag}]')
        return
    s = s[:idx] + block + s[idx:]
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK   {path} [{tag}]')

for lang, a in ANCHORS.items():
    insert(a['file'], a['anchor'], BLOCKS[lang], f'v299/{lang}')
print('feito')
