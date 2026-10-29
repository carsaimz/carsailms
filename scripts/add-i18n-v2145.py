#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.145.0 (BB/BE): chaves i18n novas — navg.* (grupos da sidebar), orgAcc.*
# (crachás: rótulos + PDF + seletor), ad.logsSearch (auditoria). ×8 idiomas.
import re, sys

FILES = {
    'pt': 'src/lib/i18n/dicts-1.ts',
    'en': 'src/lib/i18n/dicts-1.ts',
    'es': 'src/lib/i18n/dicts-1.ts',
    'fr': 'src/lib/i18n/dicts-2.ts',
    'de': 'src/lib/i18n/dicts-2.ts',
    'ar': 'src/lib/i18n/dicts-2.ts',
    'sw': 'src/lib/i18n/dicts-3.ts',
    'zh': 'src/lib/i18n/dicts-3.ts',
}

NAV = {
    'pt': {'navg.main': 'Principal', 'navg.learning': 'Formação', 'navg.teaching': 'Docência', 'navg.students': 'Alunos', 'navg.community': 'Comunidade', 'navg.rewards': 'Recompensas', 'navg.account': 'Conta & sistema', 'navg.users': 'Utilizadores', 'navg.content': 'Cursos & conteúdos', 'navg.certification': 'Certificados & mérito', 'navg.finance': 'Financeiro', 'navg.partners': 'Parcerias & loja', 'navg.support': 'Suporte & comunicação', 'navg.system': 'Sistema', 'navg.members': 'Membros', 'navg.campaigns': 'Campanhas',
           'orgAcc.bNo': 'N.º', 'orgAcc.bIssued': 'Emitido', 'orgAcc.bContact': 'Contacto', 'orgAcc.bValid': 'Validade', 'orgAcc.bEnrol': 'Matrícula', 'orgAcc.bMember': 'Membro', 'orgAcc.badgesPdf': 'Descarregar PDF', 'orgAcc.badgesPdfOk': 'PDF dos crachás descarregado', 'orgAcc.badgesPdfDevice': 'PDF dos crachás guardado no dispositivo', 'orgAcc.badgesPick': 'Modelo do crachá', 'orgAcc.badgesPickHint': 'a escolha fica gravada na plataforma',
           'ad.logsSearch': 'Pesquisar nos registos (utilizador, acção, detalhe)…'},
    'en': {'navg.main': 'Main', 'navg.learning': 'Learning', 'navg.teaching': 'Teaching', 'navg.students': 'Students', 'navg.community': 'Community', 'navg.rewards': 'Rewards', 'navg.account': 'Account & system', 'navg.users': 'Users', 'navg.content': 'Courses & content', 'navg.certification': 'Certificates & merit', 'navg.finance': 'Finance', 'navg.partners': 'Partnerships & store', 'navg.support': 'Support & communication', 'navg.system': 'System', 'navg.members': 'Members', 'navg.campaigns': 'Campaigns',
           'orgAcc.bNo': 'No.', 'orgAcc.bIssued': 'Issued', 'orgAcc.bContact': 'Contact', 'orgAcc.bValid': 'Valid until', 'orgAcc.bEnrol': 'Enrolment', 'orgAcc.bMember': 'Member', 'orgAcc.badgesPdf': 'Download PDF', 'orgAcc.badgesPdfOk': 'ID card PDF downloaded', 'orgAcc.badgesPdfDevice': 'ID card PDF saved to device', 'orgAcc.badgesPick': 'Card template', 'orgAcc.badgesPickHint': 'the choice is saved platform-wide',
           'ad.logsSearch': 'Search logs (user, action, detail)…'},
    'es': {'navg.main': 'Principal', 'navg.learning': 'Formación', 'navg.teaching': 'Docencia', 'navg.students': 'Estudiantes', 'navg.community': 'Comunidad', 'navg.rewards': 'Recompensas', 'navg.account': 'Cuenta y sistema', 'navg.users': 'Usuarios', 'navg.content': 'Cursos y contenidos', 'navg.certification': 'Certificados y mérito', 'navg.finance': 'Finanzas', 'navg.partners': 'Alianzas y tienda', 'navg.support': 'Soporte y comunicación', 'navg.system': 'Sistema', 'navg.members': 'Miembros', 'navg.campaigns': 'Campañas',
           'orgAcc.bNo': 'N.º', 'orgAcc.bIssued': 'Emitido', 'orgAcc.bContact': 'Contacto', 'orgAcc.bValid': 'Validez', 'orgAcc.bEnrol': 'Matrícula', 'orgAcc.bMember': 'Miembro', 'orgAcc.badgesPdf': 'Descargar PDF', 'orgAcc.badgesPdfOk': 'PDF de carnés descargado', 'orgAcc.badgesPdfDevice': 'PDF de carnés guardado en el dispositivo', 'orgAcc.badgesPick': 'Modelo del carné', 'orgAcc.badgesPickHint': 'la elección queda guardada en la plataforma',
           'ad.logsSearch': 'Buscar en los registros (usuario, acción, detalle)…'},
    'fr': {'navg.main': 'Principal', 'navg.learning': 'Formation', 'navg.teaching': 'Enseignement', 'navg.students': 'Étudiants', 'navg.community': 'Communauté', 'navg.rewards': 'Récompenses', 'navg.account': 'Compte & système', 'navg.users': 'Utilisateurs', 'navg.content': 'Cours & contenus', 'navg.certification': 'Certificats & mérite', 'navg.finance': 'Finances', 'navg.partners': 'Partenariats & boutique', 'navg.support': 'Support & communication', 'navg.system': 'Système', 'navg.members': 'Membres', 'navg.campaigns': 'Campagnes',
           'orgAcc.bNo': 'N°', 'orgAcc.bIssued': 'Délivré le', 'orgAcc.bContact': 'Contact', 'orgAcc.bValid': 'Valable jusqu’au', 'orgAcc.bEnrol': 'Immatriculation', 'orgAcc.bMember': 'Membre', 'orgAcc.badgesPdf': 'Télécharger le PDF', 'orgAcc.badgesPdfOk': 'PDF des badges téléchargé', 'orgAcc.badgesPdfDevice': 'PDF des badges enregistré sur l’appareil', 'orgAcc.badgesPick': 'Modèle de badge', 'orgAcc.badgesPickHint': 'le choix est enregistré sur la plateforme',
           'ad.logsSearch': 'Rechercher dans les journaux (utilisateur, action, détail)…'},
    'de': {'navg.main': 'Haupt', 'navg.learning': 'Lernen', 'navg.teaching': 'Unterricht', 'navg.students': 'Studierende', 'navg.community': 'Community', 'navg.rewards': 'Belohnungen', 'navg.account': 'Konto & System', 'navg.users': 'Benutzer', 'navg.content': 'Kurse & Inhalte', 'navg.certification': 'Zertifikate & Merit', 'navg.finance': 'Finanzen', 'navg.partners': 'Partnerschaften & Shop', 'navg.support': 'Support & Kommunikation', 'navg.system': 'System', 'navg.members': 'Mitglieder', 'navg.campaigns': 'Kampagnen',
           'orgAcc.bNo': 'Nr.', 'orgAcc.bIssued': 'Ausgestellt', 'orgAcc.bContact': 'Kontakt', 'orgAcc.bValid': 'Gültig bis', 'orgAcc.bEnrol': 'Matrikel', 'orgAcc.bMember': 'Mitglied', 'orgAcc.badgesPdf': 'PDF herunterladen', 'orgAcc.badgesPdfOk': 'Ausweis-PDF heruntergeladen', 'orgAcc.badgesPdfDevice': 'Ausweis-PDF auf dem Gerät gespeichert', 'orgAcc.badgesPick': 'Ausweis-Vorlage', 'orgAcc.badgesPickHint': 'die Wahl wird plattformweit gespeichert',
           'ad.logsSearch': 'Protokolle durchsuchen (Benutzer, Aktion, Detail)…'},
    'ar': {'navg.main': 'الرئيسية', 'navg.learning': 'التعلّم', 'navg.teaching': 'التدريس', 'navg.students': 'الطلاب', 'navg.community': 'المجتمع', 'navg.rewards': 'المكافآت', 'navg.account': 'الحساب والنظام', 'navg.users': 'المستخدمون', 'navg.content': 'الدورات والمحتويات', 'navg.certification': 'الشهادات والجدارة', 'navg.finance': 'المالية', 'navg.partners': 'الشراكات والمتجر', 'navg.support': 'الدعم والتواصل', 'navg.system': 'النظام', 'navg.members': 'الأعضاء', 'navg.campaigns': 'الحملات',
           'orgAcc.bNo': 'الرقم', 'orgAcc.bIssued': 'تاريخ الإصدار', 'orgAcc.bContact': 'جهة الاتصال', 'orgAcc.bValid': 'صالح حتى', 'orgAcc.bEnrol': 'القيد', 'orgAcc.bMember': 'عضو', 'orgAcc.badgesPdf': 'تحميل PDF', 'orgAcc.badgesPdfOk': 'تم تحميل ملف PDF للبطاقات', 'orgAcc.badgesPdfDevice': 'تم حفظ ملف PDF للبطاقات على الجهاز', 'orgAcc.badgesPick': 'نموذج البطاقة', 'orgAcc.badgesPickHint': 'يُحفظ الاختيار على المنصة',
           'ad.logsSearch': 'البحث في السجلات (المستخدم، الإجراء، التفصيل)…'},
    'sw': {'navg.main': 'Kuu', 'navg.learning': 'Kujifunza', 'navg.teaching': 'Kufundisha', 'navg.students': ' Wanafunzi', 'navg.community': 'Jumuiya', 'navg.rewards': 'Zawadi', 'navg.account': 'Akaunti & mfumo', 'navg.users': 'Watumiaji', 'navg.content': 'Kozi & maudhui', 'navg.certification': 'Vyeti & sifa', 'navg.finance': 'Fedha', 'navg.partners': 'Ushirikiano & duka', 'navg.support': 'Usaidizi & mawasiliano', 'navg.system': 'Mfumo', 'navg.members': 'Wanachama', 'navg.campaigns': 'Kampeni',
           'orgAcc.bNo': 'Namba', 'orgAcc.bIssued': 'Imetolewa', 'orgAcc.bContact': 'Mawasiliano', 'orgAcc.bValid': 'Halali hadi', 'orgAcc.bEnrol': 'Usajili', 'orgAcc.bMember': 'Mwanachama', 'orgAcc.badgesPdf': 'Pakua PDF', 'orgAcc.badgesPdfOk': 'PDF ya beji imepakuliwa', 'orgAcc.badgesPdfDevice': 'PDF ya beji imehifadhiwa kwenye kifaa', 'orgAcc.badgesPick': 'Muundo wa beji', 'orgAcc.badgesPickHint': 'chaguo huhifadhiwa kwenye jukwaa',
           'ad.logsSearch': 'Tafuta kwenye kumbukumbu (mtumiaji, kitendo, maelezo)…'},
    'zh': {'navg.main': '主页', 'navg.learning': '学习', 'navg.teaching': '教学', 'navg.students': '学生', 'navg.community': '社区', 'navg.rewards': '奖励', 'navg.account': '账户与系统', 'navg.users': '用户', 'navg.content': '课程与内容', 'navg.certification': '证书与学分', 'navg.finance': '财务', 'navg.partners': '合作与商店', 'navg.support': '支持与沟通', 'navg.system': '系统', 'navg.members': '成员', 'navg.campaigns': '广告系列',
           'orgAcc.bNo': '编号', 'orgAcc.bIssued': '签发日期', 'orgAcc.bContact': '联系方式', 'orgAcc.bValid': '有效期至', 'orgAcc.bEnrol': '学号', 'orgAcc.bMember': '成员', 'orgAcc.badgesPdf': '下载 PDF', 'orgAcc.badgesPdfOk': '胸卡 PDF 已下载', 'orgAcc.badgesPdfDevice': '胸卡 PDF 已保存到设备', 'orgAcc.badgesPick': '胸卡模板', 'orgAcc.badgesPickHint': '所选模板将保存到平台',
           'ad.logsSearch': '搜索日志（用户、操作、详情）…'},
}

# âncora por dicionário — insere ANTES da linha âncora
ANCHOR = {
    'pt': "  'n.dashboard': 'Painel'",
    'en': "  'n.dashboard': 'Dashboard'",
    'es': "  'n.dashboard': 'Panel'",
}

def find_anchor(lines, lang):
    if lang in ANCHOR:
        for i, l in enumerate(lines):
            if l.startswith(ANCHOR[lang]):
                return i
    # dicts-2/dicts-3: procurar pelo comentário de cada idioma
    pat = {'fr': 'export const FR', 'de': 'export const DE', 'ar': 'export const AR', 'sw': 'export const SW', 'zh': 'export const ZH'}
    # localizar o bloco do idioma e a 1.ª chave n.dashboard dentro dele
    start = None
    for i, l in enumerate(lines):
        if l.strip().startswith(pat[lang]):
            start = i
            break
    if start is None:
        return None
    for i in range(start, len(lines)):
        if "'n.dashboard':" in lines[i]:
            return i
    return None

def main():
    for lang, path in FILES.items():
        keys = NAV[lang]
        with open(path, encoding='utf-8') as f:
            lines = f.readlines()
        # já existem? (por BLOCO — dicts-1 contém pt+en+es no mesmo ficheiro)
        idx_anchor0 = find_anchor(lines, lang)
        if idx_anchor0 is None:
            print(f'{lang}: âncora não encontrada em {path}', file=sys.stderr)
            sys.exit(1)
        block_end = len(lines)
        for j in range(idx_anchor0 + 1, len(lines)):
            if 'export const' in lines[j] and 'Dict' in lines[j]:
                block_end = j
                break
        joined = ''.join(lines[idx_anchor0:block_end])
        missing = {k: v for k, v in keys.items() if f"'{k}':" not in joined}
        if not missing:
            print(f'{lang}: nada a fazer')
            continue
        idx = find_anchor(lines, lang)
        if idx is None:
            print(f'{lang}: âncora não encontrada em {path}', file=sys.stderr)
            sys.exit(1)
        # detectar indentação da âncora
        indent = re.match(r'\s*', lines[idx]).group(0)
        block = []
        items = list(missing.items())
        for i in range(0, len(items), 4):
            chunk = ', '.join(f"'{k}': {repr(v).replace(chr(39), chr(39))}" for k, v in items[i:i+4])
            # aspas corretas: usar aspas simples literais (repr dá aspas simples)
            block.append(f"{indent}" + ', '.join(f"'{k}': '{str(v).replace(chr(39), chr(39)*2)}'" for k, v in items[i:i+4]) + ',\n')
        # __pycache__: construir manualmente com escape de apóstrofos (\')
        block = []
        for i in range(0, len(items), 3):
            parts = []
            for k, v in items[i:i+3]:
                v = str(v).replace('\\', '\\\\').replace("'", "\\'")
                parts.append(f"'{k}': '{v}'")
            block.append(indent + ', '.join(parts) + ',\n')
        lines.insert(idx, ''.join(block))
        with open(path, 'w', encoding='utf-8') as f:
            f.writelines(lines)
        print(f"{lang}: +{len(missing)} chaves em {path}")

if __name__ == '__main__':
    main()
