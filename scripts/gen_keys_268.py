# -*- coding: utf-8 -*-
# v2.68 (Lote W) — insere as novas chaves i18n nos dicts (×8 línguas).
# - docs.<tab>.tN/.bN (25 secções novas: pt/en de docskeys_data.py, resto de docskeys_tr.py)
# - ads.closeAfter/closeAfterHint/closeIn · team.* (16) · faq.* (15) · n.faq
# Inserção logo a seguir a "export const XX: Dict = {" de cada língua (idempotente).
import io, re, sys

sys.path.insert(0, '/home/z/my-project/scripts')
from docskeys_data import SECTIONS
from docskeys_tr import TR

def esc(s: str) -> str:
    return s.replace('\\', '\\\\').replace("'", "\\'").replace('\n', '\\n')

KEYS: dict[str, dict[str, str]] = {}

# ── docs sections ──
for tab, n, tpt, bpt, ten, ben in SECTIONS:
    KEYS[f'docs.{tab}.t{n}'] = {'pt': tpt, 'en': ten}
    KEYS[f'docs.{tab}.b{n}'] = {'pt': bpt, 'en': ben}
    for key in (f'docs.{tab}.t{n}', f'docs.{tab}.b{n}'):
        tr = TR.get(key)
        if not tr:
            raise SystemExit(f'FALTA tradução: {key}')
        for lang, v in zip(('es', 'fr', 'de', 'ar', 'sw', 'zh'), tr):
            KEYS[key][lang] = v

# ── UI keys ──
UI = {
 'ads.closeAfter': (
  'Segundos até fechar', 'Seconds until close', 'Segundos hasta cerrar',
  'Secondes avant fermeture', 'Sekunden bis Schließen', 'ثوانٍ حتى الإغلاق',
  'Sekunde hadi kufunga', '距关闭秒数'),
 'ads.closeAfterHint': (
  'Intersticial: o botão de fechar só aparece no fim da contagem (0 = imediato; 10–15 s recomendado)',
  'Interstitial: the close button only appears at the end of the countdown (0 = immediate; 10–15 s recommended)',
  'Interstitial: el botón de cerrar aparece al final de la cuenta (0 = inmediato; 10–15 s recomendado)',
  'Interstitiel : le bouton fermer n’apparaît qu’à la fin du compte à rebours (0 = immédiat ; 10–15 s recommandé)',
  'Interstitial: Der Schließen-Button erscheint am Ende des Countdowns (0 = sofort; 10–15 s empfohlen)',
  'الإعلان البيني: يظهر زر الإغلاق بعد انتهاء العد (0 = فوري؛ يُنصح بـ 10–15 ثانية)',
  'Interstitial: kitufe cha kufunga huonekana mwishoni mwa kihesabu (0 = mara moja; sekunde 10–15 zinapendekezwa)',
  '插屏广告：关闭按钮仅在倒计时结束后出现（0 = 立即；建议 10–15 秒）'),
 'ads.closeIn': (
  'Fechar em {n}s', 'Close in {n}s', 'Cerrar en {n}s', 'Fermer dans {n}s',
  'Schließen in {n}s', 'إغلاق بعد {n} ث', 'Funga baada ya {n}s', '{n} 秒后可关闭'),
 'team.title': (
  'Equipa do projecto', 'Project team', 'Equipo del proyecto', 'Équipe du projet',
  'Projektteam', 'فريق المشروع', 'Timu ya mradi', '项目团队'),
 'team.sub': (
  'As pessoas que constroem a Carsai LMS — contacte-nos pelas redes ou por e-mail.',
  'The people building Carsai LMS — reach us on social media or by e-mail.',
  'Las personas que construyen Carsai LMS — contáctanos por redes o correo.',
  'Les personnes qui construisent Carsai LMS — contactez-nous via les réseaux ou par e-mail.',
  'Die Menschen hinter Carsai LMS — erreichen Sie uns über soziale Medien oder E-Mail.',
  'الأشخاص الذين يبنون Carsai LMS — تواصلوا معنا عبر الشبكات أو البريد.',
  'Watu wanaojenga Carsai LMS — tuwasiliane kupitia mitandao au barua pepe.',
  '构建 Carsai LMS 的团队成员——欢迎通过社交网络或邮件联系我们。'),
 'team.member': (
  'Membro da equipa', 'Team member', 'Miembro del equipo', 'Membre de l’équipe',
  'Team-Mitglied', 'عضو الفريق', 'Mwanachama wa timu', '团队成员'),
 'team.adminTitle': (
  'Equipa do projecto', 'Project team', 'Equipo del proyecto', 'Équipe du projet',
  'Projektteam', 'فريق المشروع', 'Timu ya mradi', '项目团队'),
 'team.adminSub': (
  'Membros com cargo, bio, foto e redes sociais — publicados na página Sobre.',
  'Members with role, bio, photo and social links — published on the About page.',
  'Miembros con cargo, bio, foto y redes — publicados en la página Acerca de.',
  'Membres avec rôle, bio, photo et réseaux — publiés sur la page À propos.',
  'Mitglieder mit Rolle, Bio, Foto und Netzwerken — veröffentlicht auf der Über-uns-Seite.',
  'أعضاء بأدوار وسِيَر وصور وشبكات اجتماعية — يُنشرون في صفحة حول.',
  'Wanachama na jukumu, wasifu, picha na mitandao — huchapishwa ukurasa wa Kuhusu.',
  '成员包含职务、简介、头像和社交链接——发布在“关于”页。'),
 'team.new': (
  'Novo membro', 'New member', 'Nuevo miembro', 'Nouveau membre',
  'Neues Mitglied', 'عضو جديد', 'Mwanachama mpya', '新增成员'),
 'team.edit': (
  'Editar membro', 'Edit member', 'Editar miembro', 'Modifier le membre',
  'Mitglied bearbeiten', 'تعديل العضو', 'Hariri mwanachama', '编辑成员'),
 'team.empty': (
  'Ainda não há membros na equipa.',
  'No team members yet.',
  'Aún no hay miembros en el equipo.',
  'Aucun membre dans l’équipe pour le moment.',
  'Noch keine Team-Mitglieder.',
  'لا يوجد أعضاء في الفريق بعد.',
  'Hakuna wanachama wa timu bado.',
  '团队还没有成员。'),
 'team.name': (
  'Nome completo', 'Full name', 'Nombre completo', 'Nom complet',
  'Vollständiger Name', 'الاسم الكامل', 'Jina kamili', '完整姓名'),
 'team.roleTitle': (
  'Cargo', 'Role', 'Cargo', 'Rôle', 'Rolle', 'المنصب', 'Wadhifa', '职务'),
 'team.rolePh': (
  'Ex.: Fundador e Developer', 'E.g.: Founder & Developer', 'Ej.: Fundador y Developer',
  'Ex. : Fondateur et développeur', 'z. B.: Gründer & Entwickler', 'مثال: المؤسس والمطور',
  'Mf.: Mwanzilishi na Developer', '例如：创始人兼开发者'),
 'team.bio': (
  'Bio curta', 'Short bio', 'Bio corta', 'Bio courte', 'Kurze Bio',
  'نبذة قصيرة', 'Wasifu fupi', '简短简介'),
 'team.photo': (
  'Foto (opcional)', 'Photo (optional)', 'Foto (opcional)', 'Photo (facultatif)',
  'Foto (optional)', 'صورة (اختياري)', 'Picha (hiari)', '照片（可选）'),
 'team.email': (
  'E-mail', 'E-mail', 'Correo', 'E-mail', 'E-Mail', 'البريد الإلكتروني', 'Barua pepe', '邮箱'),
 'team.website': (
  'Website', 'Website', 'Sitio web', 'Site web', 'Webseite', 'الموقع الإلكتروني', 'Tovuti', '网站'),
 'team.sort': (
  'Ordem', 'Order', 'Orden', 'Ordre', 'Reihenfolge', 'الترتيب', 'Mpangilio', '排序'),
 'team.active': (
  'Visível na página Sobre', 'Visible on the About page', 'Visible en la página Acerca de',
  'Visible sur la page À propos', 'Auf der Über-uns-Seite sichtbar', 'ظاهر في صفحة حول',
  'Inaonekana ukurasa wa Kuhusu', '在“关于”页显示'),
 'faq.title': (
  'Perguntas frequentes', 'Frequently asked questions', 'Preguntas frecuentes',
  'Questions fréquentes', 'Häufige Fragen', 'الأسئلة الشائعة', 'Maswali yanayoulizwa sana', '常见问题'),
 'faq.sub': (
  'Respostas rápidas sobre conta, cursos, pagamentos, certificados, comunidade, parcerias e apps — pesquise e filtre.',
  'Quick answers about account, courses, payments, certificates, community, partnerships and apps — search and filter.',
  'Respuestas rápidas sobre cuenta, cursos, pagos, certificados, comunidad, alianzas y apps — busca y filtra.',
  'Réponses rapides sur le compte, les cours, les paiements, les certificats, la communauté, les partenariats et les apps — cherchez et filtrez.',
  'Schnelle Antworten zu Konto, Kursen, Zahlungen, Zertifikaten, Community, Partnerschaften und Apps — suchen und filtern.',
  'إجابات سريعة عن الحساب والدورات والمدفوعات والشهادات والمجتمع والشراكات والتطبيقات — ابحث وصفِّ.',
  'Majibu ya haraka kuhusu akaunti, kozi, malipo, cheti, jumuiya, ushirikiano na apps — tafuta na chuja.',
  '关于账户、课程、支付、证书、社区、合作与应用的快速解答——支持搜索和筛选。'),
 'faq.search': (
  'Pesquisar nas perguntas frequentes…', 'Search the FAQ…', 'Buscar en las preguntas frecuentes…',
  'Rechercher dans la FAQ…', 'FAQ durchsuchen…', 'ابحث في الأسئلة الشائعة…', 'Tafuta maswali…', '搜索常见问题…'),
 'faq.all': (
  'Todas', 'All', 'Todas', 'Toutes', 'Alle', 'الكل', 'Zote', '全部'),
 'faq.cats': (
  'Categorias', 'Categories', 'Categorías', 'Catégories', 'Kategorien', 'الفئات', 'Makundi', '分类'),
 'faq.cat.account': (
  'Conta e acesso', 'Account & access', 'Cuenta y acceso', 'Compte et accès',
  'Konto & Zugang', 'الحساب والدخول', 'Akaunti na kuingia', '账户与登录'),
 'faq.cat.courses': (
  'Cursos e estudo', 'Courses & learning', 'Cursos y estudio', 'Cours et apprentissage',
  'Kurse & Lernen', 'الدورات والدراسة', 'Kozi na kusoma', '课程与学习'),
 'faq.cat.payments': (
  'Pagamentos e VIP', 'Payments & VIP', 'Pagos y VIP', 'Paiements et VIP',
  'Zahlungen & VIP', 'الدفع وVIP', 'Malipo na VIP', '支付与 VIP'),
 'faq.cat.certs': (
  'Certificados', 'Certificates', 'Certificados', 'Certificats', 'Zertifikate',
  'الشهادات', 'Cheti', '证书'),
 'faq.cat.community': (
  'Comunidade', 'Community', 'Comunidad', 'Communauté', 'Community',
  'المجتمع', 'Jumuiya', '社区'),
 'faq.cat.partner': (
  'Parceiros e patrocínio', 'Partners & sponsorship', 'Socios y patrocinio',
  'Partenaires et sponsoring', 'Partner & Sponsoring', 'الشركاء والرعاية', 'Washirika na usponsor', '合作伙伴与赞助'),
 'faq.cat.tech': (
  'Apps, segurança e suporte', 'Apps, security & support', 'Apps, seguridad y soporte',
  'Apps, sécurité et support', 'Apps, Sicherheit & Support', 'التطبيقات والأمان والدعم', 'Apps, usalama na msaada', '应用、安全与支持'),
 'faq.none': (
  'Nenhuma pergunta corresponde à pesquisa.',
  'No question matches your search.',
  'Ninguna pregunta coincide con la búsqueda.',
  'Aucune question ne correspond à la recherche.',
  'Keine Frage passt zur Suche.',
  'لا يوجد سؤال مطابق للبحث.',
  'Hakuna swali linalolingana na utafutaji.',
  '没有匹配搜索结果的问题。'),
 'faq.noneHint': (
  'Experimente outra palavra ou limpe os filtros de categoria.',
  'Try another word or clear the category filters.',
  'Prueba otra palabra o limpia los filtros de categoría.',
  'Essayez un autre mot ou effacez les filtres de catégorie.',
  'Versuchen Sie ein anderes Wort oder setzen Sie die Filter zurück.',
  'جرّب كلمة أخرى أو امسح فلاتر الفئات.',
  'Jaribu neno lingine au ondoa vichujio vya makundi.',
  '请尝试其他关键词或清除分类筛选。'),
 'faq.moreT': (
  'Não encontrou a sua resposta?', 'Didn’t find your answer?', '¿No encontró su respuesta?',
  'Vous n’avez pas trouvé votre réponse ?', 'Ihre Antwort nicht gefunden?',
  'لم تجد إجابتك؟', 'Hukupata jibu lako?', '没有找到您的答案？'),
 'faq.moreB': (
  'A documentação em /docs tem guias completas por área — ou fale connosco pela página de contacto.',
  'The documentation at /docs has complete per-area guides — or reach us via the contact page.',
  'La documentación en /docs tiene guías completas por área — o escríbanos desde la página de contacto.',
  'La documentation sur /docs contient des guides complets par espace — ou contactez-nous via la page contact.',
  'Die Dokumentation unter /docs bietet komplette Bereichs-Guides — oder melden Sie sich über die Kontaktseite.',
  'الوثائق في /docs تحتوي أدلة كاملة لكل منطقة — أو تواصل معنا من صفحة الاتصال.',
  'Nyaraka kwenye /docs zina miongozo kamili kwa kila eneo — au tuwasiliane kwa ukurasa wa mawasiliano.',
  '/docs 中的文档包含各区域的完整指南——或通过联系页与我们沟通。'),
 'n.faq': (
  'FAQ', 'FAQ', 'FAQ', 'FAQ', 'FAQ', 'الأسئلة الشائعة', 'Maswali', '常见问题'),
}
for k, vals in UI.items():
    KEYS[k] = dict(zip(('pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh'), vals))

# ── inserção nos dicts ──
FILES = {
 'src/lib/i18n/dicts-1.ts': ['pt', 'en', 'es'],
 'src/lib/i18n/dicts-2.ts': ['fr', 'de', 'ar'],
 'src/lib/i18n/dicts-3.ts': ['sw', 'zh'],
}
CONST = {'pt': 'PT', 'en': 'EN', 'es': 'ES', 'fr': 'FR', 'de': 'DE', 'ar': 'AR', 'sw': 'SW', 'zh': 'ZH'}

total = 0
for path, langs in FILES.items():
    s = io.open(path, encoding='utf-8').read()
    for lang in langs:
        anchor = f'export const {CONST[lang]}: Dict = {{'
        if anchor not in s:
            raise SystemExit(f'âncora não encontrada: {anchor} em {path}')
        block = ''.join(f"  '{k}': '{esc(v[lang])}',\n" for k, v in sorted(KEYS.items()))
        marker = f'/* v2.68 Lote W ({lang}) */\n'
        if marker in s:
            print(f'ignorado (já inserido): {lang}')
            continue
        s = s.replace(anchor, anchor + '\n' + marker + block, 1)
        total += len(KEYS)
    io.open(path, 'w', encoding='utf-8').write(s)
print(f'inseridas {total} entradas × dicts')
