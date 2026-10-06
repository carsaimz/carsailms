#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# Carsai LMS — v2.98.0: i18n (4 chaves ×8 idiomas)
#   ad.team          — menu «Equipa» (antes usava tm.title = «Depoimentos»!)
#   inv.downloadPdf  — botão «Baixar PDF» da factura
#   inv.downloaded   — toast PDF descarregado (web)
#   inv.savedDevice  — toast PDF guardado (app nativa)
#
# LIÇÕES APLICADAS (v2.91.1 / v2.96.0 / tentativa falhada de hoje):
# 1. Os dicts têm 3 idiomas POR FICHEIRO — âncora genérica repete-se 3× e o
#    insert no «primeiro match» DUPLICA e põe no idioma errado.
# 2. Por isso cada idioma tem aqui uma ÂNCORA ÚNICA no seu ficheiro (par
#    chave+valor, ou composto quando PT/ES partilham o valor — «Imprimir / PDF»:
#    desambigua com o par seguinte, Detalhes/Detalles).
# 3. Idempotência: janela LOCAL de ~300 chars antes da âncora — se a 1.ª linha
#    do bloco já lá estiver, SKIP. 2.ª corrida = 8/8 SKIP.

ANCHORS = {
    'pt': {'file': 'src/lib/i18n/dicts-1.ts',
           'test': "'ad.testimonials': 'Moderar depoimentos'",
           'inv': "'inv.billedTo': 'Facturado a',\n  'inv.details': 'Detalhes',"},
    'en': {'file': 'src/lib/i18n/dicts-1.ts',
           'test': "'ad.testimonials': 'Moderate testimonials'",
           'inv': "'inv.print': 'Print / PDF'"},
    'es': {'file': 'src/lib/i18n/dicts-1.ts',
           'test': "'ad.testimonials': 'Moderar testimonios'",
           'inv': "'inv.billedTo': 'Facturado a',\n  'inv.details': 'Detalles',"},
    'fr': {'file': 'src/lib/i18n/dicts-2.ts',
           'test': "'ad.testimonials': 'Modérer les témoignages'",
           'inv': "'inv.print': 'Imprimer / PDF'"},
    'de': {'file': 'src/lib/i18n/dicts-2.ts',
           'test': "'ad.testimonials': 'Referenzen prüfen'",
           'inv': "'inv.print': 'Drucken / PDF'"},
    'ar': {'file': 'src/lib/i18n/dicts-2.ts',
           'test': "'ad.testimonials': 'مراجعة الشهادات'",
           'inv': "'inv.print': 'طباعة / PDF'"},
    'sw': {'file': 'src/lib/i18n/dicts-3.ts',
           'test': "'ad.testimonials': 'Pima maoni'",
           'inv': "'inv.print': 'Chapisha / PDF'"},
    'zh': {'file': 'src/lib/i18n/dicts-3.ts',
           'test': "'ad.testimonials': '审核评价'",
           'inv': "'inv.print': '打印 / PDF'"},
}

BLOCKS = {
    'pt': {'test': "  // v2.98: menu Equipa (antes usava tm.title = Depoimentos — bug do menu)\n  'ad.team': 'Equipa',\n",
           'inv':  "  // v2.98: botões da factura (PDF real + impressão corrigida)\n  'inv.downloadPdf': 'Baixar PDF', 'inv.downloaded': 'Factura descarregada', 'inv.savedDevice': 'Factura guardada no dispositivo',\n"},
    'en': {'test': "  // v2.98: Team menu (was using tm.title = Testimonials — menu bug)\n  'ad.team': 'Team',\n",
           'inv':  "  // v2.98: invoice buttons (real PDF + fixed print)\n  'inv.downloadPdf': 'Download PDF', 'inv.downloaded': 'Invoice downloaded', 'inv.savedDevice': 'Invoice saved to device',\n"},
    'es': {'test': "  // v2.98: menú Equipo (antes usaba tm.title = Testimonios — bug del menú)\n  'ad.team': 'Equipo',\n",
           'inv':  "  // v2.98: botones de la factura (PDF real + impresión corregida)\n  'inv.downloadPdf': 'Descargar PDF', 'inv.downloaded': 'Factura descargada', 'inv.savedDevice': 'Factura guardada en el dispositivo',\n"},
    'fr': {'test': "  // v2.98 : menu Équipe (utilisait tm.title = Témoignages — bug du menu)\n  'ad.team': 'Équipe',\n",
           'inv':  "  // v2.98 : boutons de la facture (PDF réel + impression corrigée)\n  'inv.downloadPdf': 'Télécharger le PDF', 'inv.downloaded': 'Facture téléchargée', 'inv.savedDevice': 'Facture enregistrée sur l\\'appareil',\n"},
    'de': {'test': "  // v2.98: Team-Menü (nutzte tm.title = Referenzen — Menü-Bug)\n  'ad.team': 'Team',\n",
           'inv':  "  // v2.98: Rechnungs-Buttons (echtes PDF + korrigierter Druck)\n  'inv.downloadPdf': 'PDF herunterladen', 'inv.downloaded': 'Rechnung heruntergeladen', 'inv.savedDevice': 'Rechnung auf dem Gerät gespeichert',\n"},
    'ar': {'test': "  // v2.98: قائمة الفريق (كانت تستخدم tm.title = الشهادات — خطأ في القائمة)\n  'ad.team': 'الفريق',\n",
           'inv':  "  // v2.98: أزرار الفاتورة (PDF حقيقي + طباعة مصححة)\n  'inv.downloadPdf': 'تحميل PDF', 'inv.downloaded': 'تم تنزيل الفاتورة', 'inv.savedDevice': 'تم حفظ الفاتورة على الجهاز',\n"},
    'sw': {'test': "  // v2.98: menyu ya Timu (ilitumia tm.title = Maoni — hitilafu ya menyu)\n  'ad.team': 'Timu',\n",
           'inv':  "  // v2.98: vitufe vya Ankara (PDF halisi + uchapishaji uliorekebishwa)\n  'inv.downloadPdf': 'Pakua PDF', 'inv.downloaded': 'Ankara imepakuliwa', 'inv.savedDevice': 'Ankara imehifadhiwa kwenye kifaa',\n"},
    'zh': {'test': "  // v2.98：团队菜单（之前使用 tm.title＝学员评价——菜单错误）\n  'ad.team': '团队',\n",
           'inv':  "  // v2.98：发票按钮（真实 PDF + 修复打印）\n  'inv.downloadPdf': '下载 PDF', 'inv.downloaded': '发票已下载', 'inv.savedDevice': '发票已保存到设备',\n"},
}

WINDOW = 300

def insert(path: str, anchor: str, block: str, tag: str) -> None:
    s = open(path, encoding='utf-8').read()
    n = s.count(anchor)
    if n != 1:
        print(f'ERRO {path} [{tag}]: âncora aparece {n}× (devia ser 1): {anchor[:60]!r}')
        return
    idx = s.index(anchor)
    first = block.splitlines()[-1].strip()
    if first in s[max(0, idx - WINDOW):idx]:
        print(f'SKIP {path} [{tag}]')
        return
    s = s[:idx] + block + s[idx:]
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK   {path} [{tag}]')

for lang, a in ANCHORS.items():
    insert(a['file'], a['test'], BLOCKS[lang]['test'], f'ad.team/{lang}')
    insert(a['file'], a['inv'], BLOCKS[lang]['inv'], f'inv/{lang}')
print('feito')
