#!/usr/bin/env python3
# Carsai LMS v2.29 — chaves i18n novas:
#  - Embed nativo do Jitsi (aulas ao vivo): live.embed*
#  - Modal de detalhes das notificações: nf.openLink/receivedAt/noMessage
#  - Loja em abas com filtros: shop.search/all/filterCategory/sort*/animatedOnly/...
#  - Perfil enriquecido: pf.cosmetics/collections/editProfile/...
import re

NEW = {
"PT": """
  // v2.29 — Jitsi embutido (aulas ao vivo)
  'live.embedTitle': 'Sala ao vivo', 'live.embedLoading': 'A ligar à sala…',
  'live.embedError': 'Não foi possível carregar a sala embutida.', 'live.embedOpenNew': 'Abrir numa nova janela',
  'live.embedJoin': 'Entrar (incorporado)', 'live.embedHint': 'Sala desta aula ao vivo.',
  'live.embedAutoHint': 'Sem link externo, os alunos entram numa sala Jitsi embutida criada automaticamente para esta aula.',
  'live.embedAutoStudent': 'Sala Jitsi automática desta aula — entra incorporado abaixo.',
  'live.openRoom': 'Abrir sala',
  // v2.29 — Modal de detalhes da notificação
  'nf.openLink': 'Abrir link anexado', 'nf.receivedAt': 'Recebida a', 'nf.noMessage': 'Sem mensagem adicional.',
  // v2.29 — Loja: abas com filtros
  'shop.search': 'Procurar…', 'shop.all': 'Tudo', 'shop.filterCategory': 'Categoria', 'shop.category': 'Categoria',
  'shop.categoryPh': 'ex.: Neon, Luxo, Estações', 'shop.sortBy': 'Ordenar',
  'shop.sortPriceAsc': 'Preço: mais baixo primeiro', 'shop.sortPriceDesc': 'Preço: mais alto primeiro', 'shop.sortRarity': 'Raridade',
  'shop.animatedOnly': 'Só animados', 'shop.ownedOnly': 'Só possuídos', 'shop.affordableOnly': 'Com pontos suficientes',
  'shop.noResults': 'Nenhum item corresponde aos filtros.', 'shop.count': '{n} item(ns)',
  // v2.29 — Perfil enriquecido
  'pf.cosmetics': 'Os meus cosméticos', 'pf.cosmeticsEmpty': 'Ainda não tens cosméticos — troca pontos na loja.',
  'pf.goShop': 'Ir para a loja', 'pf.inProgress': 'Em progresso', 'pf.collections': 'Colecções',
  'pf.noCollections': 'Conclui cursos para ganhar certificados e medalhas.', 'pf.editProfile': 'Editar perfil',
  'pf.vipUntil': 'VIP até {date}', 'pf.rank': 'Posição no ranking', 'pf.vipActive': 'VIP activo',
  'pf.noCourses': 'Ainda não estás inscrito em nenhum curso.',
""",
"EN": """
  // v2.29 — Embedded Jitsi (live classes)
  'live.embedTitle': 'Live room', 'live.embedLoading': 'Connecting to the room…',
  'live.embedError': 'Could not load the embedded room.', 'live.embedOpenNew': 'Open in a new window',
  'live.embedJoin': 'Join (embedded)', 'live.embedHint': 'Room for this live class.',
  'live.embedAutoHint': 'With no external link, students join an automatic embedded Jitsi room created for this lesson.',
  'live.embedAutoStudent': 'Automatic Jitsi room for this lesson — join embedded below.',
  'live.openRoom': 'Open room',
  // v2.29 — Notification details modal
  'nf.openLink': 'Open attached link', 'nf.receivedAt': 'Received on', 'nf.noMessage': 'No additional message.',
  // v2.29 — Shop: tabs with filters
  'shop.search': 'Search…', 'shop.all': 'All', 'shop.filterCategory': 'Category', 'shop.category': 'Category',
  'shop.categoryPh': 'e.g. Neon, Luxury, Seasons', 'shop.sortBy': 'Sort by',
  'shop.sortPriceAsc': 'Price: low to high', 'shop.sortPriceDesc': 'Price: high to low', 'shop.sortRarity': 'Rarity',
  'shop.animatedOnly': 'Animated only', 'shop.ownedOnly': 'Owned only', 'shop.affordableOnly': 'I can afford',
  'shop.noResults': 'No items match the filters.', 'shop.count': '{n} item(s)',
  // v2.29 — Rich profile
  'pf.cosmetics': 'My cosmetics', 'pf.cosmeticsEmpty': 'No cosmetics yet — trade points in the shop.',
  'pf.goShop': 'Go to the shop', 'pf.inProgress': 'In progress', 'pf.collections': 'Collections',
  'pf.noCollections': 'Complete courses to earn certificates and badges.', 'pf.editProfile': 'Edit profile',
  'pf.vipUntil': 'VIP until {date}', 'pf.rank': 'Ranking position', 'pf.vipActive': 'VIP active',
  'pf.noCourses': 'You are not enrolled in any course yet.',
""",
"ES": """
  // v2.29 — Jitsi incorporado (clases en vivo)
  'live.embedTitle': 'Sala en vivo', 'live.embedLoading': 'Conectando a la sala…',
  'live.embedError': 'No se pudo cargar la sala incorporada.', 'live.embedOpenNew': 'Abrir en una nueva ventana',
  'live.embedJoin': 'Entrar (incorporado)', 'live.embedHint': 'Sala de esta clase en vivo.',
  'live.embedAutoHint': 'Sin enlace externo, los alumnos entran en una sala Jitsi incorporada creada automáticamente para esta lección.',
  'live.embedAutoStudent': 'Sala Jitsi automática de esta lección — entra incorporado abajo.',
  'live.openRoom': 'Abrir sala',
  // v2.29 — Modal de detalles de la notificación
  'nf.openLink': 'Abrir enlace adjunto', 'nf.receivedAt': 'Recibida el', 'nf.noMessage': 'Sin mensaje adicional.',
  // v2.29 — Tienda: pestañas con filtros
  'shop.search': 'Buscar…', 'shop.all': 'Todo', 'shop.filterCategory': 'Categoría', 'shop.category': 'Categoría',
  'shop.categoryPh': 'ej.: Neón, Lujo, Estaciones', 'shop.sortBy': 'Ordenar',
  'shop.sortPriceAsc': 'Precio: más bajo primero', 'shop.sortPriceDesc': 'Precio: más alto primero', 'shop.sortRarity': 'Rareza',
  'shop.animatedOnly': 'Sólo animados', 'shop.ownedOnly': 'Sólo adquiridos', 'shop.affordableOnly': 'Con puntos suficientes',
  'shop.noResults': 'Ningún artículo coincide con los filtros.', 'shop.count': '{n} artículo(s)',
  // v2.29 — Perfil enriquecido
  'pf.cosmetics': 'Mis cosméticos', 'pf.cosmeticsEmpty': 'Todavía no tienes cosméticos — canjea puntos en la tienda.',
  'pf.goShop': 'Ir a la tienda', 'pf.inProgress': 'En progreso', 'pf.collections': 'Colecciones',
  'pf.noCollections': 'Completa cursos para ganar certificados y medallas.', 'pf.editProfile': 'Editar perfil',
  'pf.vipUntil': 'VIP hasta {date}', 'pf.rank': 'Posición en el ranking', 'pf.vipActive': 'VIP activo',
  'pf.noCourses': 'Todavía no estás inscrito en ningún curso.',
""",
"FR": """
  // v2.29 — Jitsi intégré (cours en direct)
  'live.embedTitle': 'Salle en direct', 'live.embedLoading': 'Connexion à la salle…',
  'live.embedError': 'Impossible de charger la salle intégrée.', 'live.embedOpenNew': 'Ouvrir dans une nouvelle fenêtre',
  'live.embedJoin': 'Rejoindre (intégré)', 'live.embedHint': 'Salle de ce cours en direct.',
  'live.embedAutoHint': 'Sans lien externe, les élèves rejoignent une salle Jitsi intégrée créée automatiquement pour cette leçon.',
  'live.embedAutoStudent': 'Salle Jitsi automatique de cette leçon — rejoins-la ci-dessous.',
  'live.openRoom': 'Ouvrir la salle',
  // v2.29 — Modale de détails de la notification
  'nf.openLink': 'Ouvrir le lien joint', 'nf.receivedAt': 'Reçue le', 'nf.noMessage': 'Aucun message supplémentaire.',
  // v2.29 — Boutique : onglets avec filtres
  'shop.search': 'Rechercher…', 'shop.all': 'Tout', 'shop.filterCategory': 'Catégorie', 'shop.category': 'Catégorie',
  'shop.categoryPh': 'ex. : Néon, Luxe, Saisons', 'shop.sortBy': 'Trier',
  'shop.sortPriceAsc': 'Prix : croissant', 'shop.sortPriceDesc': 'Prix : décroissant', 'shop.sortRarity': 'Rareté',
  'shop.animatedOnly': 'Animés seulement', 'shop.ownedOnly': 'Possédés seulement', 'shop.affordableOnly': 'Avec assez de points',
  'shop.noResults': 'Aucun article ne correspond aux filtres.', 'shop.count': '{n} article(s)',
  // v2.29 — Profil enrichi
  'pf.cosmetics': 'Mes cosmétiques', 'pf.cosmeticsEmpty': 'Pas encore de cosmétiques — échange des points à la boutique.',
  'pf.goShop': 'Aller à la boutique', 'pf.inProgress': 'En cours', 'pf.collections': 'Collections',
  'pf.noCollections': 'Termine des cours pour gagner certificats et badges.', 'pf.editProfile': 'Modifier le profil',
  'pf.vipUntil': 'VIP jusqu’au {date}', 'pf.rank': 'Position au classement', 'pf.vipActive': 'VIP actif',
  'pf.noCourses': 'Tu n’es inscrit à aucun cours pour le moment.',
""",
"DE": """
  // v2.29 — Eingebettetes Jitsi (Live-Stunden)
  'live.embedTitle': 'Live-Raum', 'live.embedLoading': 'Verbindung zum Raum…',
  'live.embedError': 'Der eingebettete Raum konnte nicht geladen werden.', 'live.embedOpenNew': 'In neuem Fenster öffnen',
  'live.embedJoin': 'Beitreten (eingebettet)', 'live.embedHint': 'Raum dieser Live-Stunde.',
  'live.embedAutoHint': 'Ohne externen Link betreten Schüler einen automatisch erstellten, eingebetteten Jitsi-Raum für diese Lektion.',
  'live.embedAutoStudent': 'Automatischer Jitsi-Raum dieser Lektion — unten eingebettet beitreten.',
  'live.openRoom': 'Raum öffnen',
  // v2.29 — Benachrichtigungs-Detaildialog
  'nf.openLink': 'Angehängten Link öffnen', 'nf.receivedAt': 'Erhalten am', 'nf.noMessage': 'Keine weitere Nachricht.',
  // v2.29 — Shop: Tabs mit Filtern
  'shop.search': 'Suchen…', 'shop.all': 'Alle', 'shop.filterCategory': 'Kategorie', 'shop.category': 'Kategorie',
  'shop.categoryPh': 'z. B. Neon, Luxus, Jahreszeiten', 'shop.sortBy': 'Sortieren',
  'shop.sortPriceAsc': 'Preis: aufsteigend', 'shop.sortPriceDesc': 'Preis: absteigend', 'shop.sortRarity': 'Seltenheit',
  'shop.animatedOnly': 'Nur animierte', 'shop.ownedOnly': 'Nur besessene', 'shop.affordableOnly': 'Mit genug Punkten',
  'shop.noResults': 'Keine Artikel entsprechen den Filtern.', 'shop.count': '{n} Artikel',
  // v2.29 — Erweitertes Profil
  'pf.cosmetics': 'Meine Kosmetika', 'pf.cosmeticsEmpty': 'Noch keine Kosmetika — tausche Punkte im Shop.',
  'pf.goShop': 'Zum Shop', 'pf.inProgress': 'In Bearbeitung', 'pf.collections': 'Sammlungen',
  'pf.noCollections': 'Schließe Kurse ab, um Zertifikate und Abzeichen zu verdienen.', 'pf.editProfile': 'Profil bearbeiten',
  'pf.vipUntil': 'VIP bis {date}', 'pf.rank': 'Platz im Ranking', 'pf.vipActive': 'VIP aktiv',
  'pf.noCourses': 'Du bist noch in keinen Kurs eingeschrieben.',
""",
"AR": """
  // v2.29 — Jitsi مدمج (الحصص المباشرة)
  'live.embedTitle': 'غرفة مباشرة', 'live.embedLoading': 'جارٍ الاتصال بالغرفة…',
  'live.embedError': 'تعذر تحميل الغرفة المدمجة.', 'live.embedOpenNew': 'فتح في نافذة جديدة',
  'live.embedJoin': 'الدخول (مدمج)', 'live.embedHint': 'غرفة هذا الدرس المباشر.',
  'live.embedAutoHint': 'بدون رابط خارجي، يدخل الطلاب غرفة Jitsi مدمجة تُنشأ تلقائياً لهذا الدرس.',
  'live.embedAutoStudent': 'غرفة Jitsi التلقائية لهذا الدرس — انضم مدمجاً أدناه.',
  'live.openRoom': 'فتح الغرفة',
  // v2.29 — نافذة تفاصيل الإشعار
  'nf.openLink': 'فتح الرابط المرفق', 'nf.receivedAt': 'وُصلت في', 'nf.noMessage': 'لا رسالة إضافية.',
  // v2.29 — المتجر: تبويبات مع فلاتر
  'shop.search': 'بحث…', 'shop.all': 'الكل', 'shop.filterCategory': 'الفئة', 'shop.category': 'الفئة',
  'shop.categoryPh': 'مثال: نيون، فخامة، مواسم', 'shop.sortBy': 'ترتيب',
  'shop.sortPriceAsc': 'السعر: من الأدنى', 'shop.sortPriceDesc': 'السعر: من الأعلى', 'shop.sortRarity': 'الندرة',
  'shop.animatedOnly': 'المتحركة فقط', 'shop.ownedOnly': 'المملوكة فقط', 'shop.affordableOnly': 'بنقاط كافية',
  'shop.noResults': 'لا عناصر تطابق الفلاتر.', 'shop.count': '{n} عنصر',
  // v2.29 — الملف الشخصي الغني
  'pf.cosmetics': 'مستحضراتي', 'pf.cosmeticsEmpty': 'لا توجد مستحضرات بعد — استبدل نقاطك في المتجر.',
  'pf.goShop': 'الذهاب إلى المتجر', 'pf.inProgress': 'قيد التقدم', 'pf.collections': 'المجموعات',
  'pf.noCollections': 'أكمل الدورات لكسب الشهادات والشارات.', 'pf.editProfile': 'تعديل الملف الشخصي',
  'pf.vipUntil': 'VIP حتى {date}', 'pf.rank': 'الترتيب', 'pf.vipActive': 'VIP مفعّل',
  'pf.noCourses': 'أنت غير مسجل في أي دورة بعد.',
""",
"SW": """
  // v2.29 — Jitsi iliyounganishwa (madarasa ya moja kwa moja)
  'live.embedTitle': 'Chumba cha moja kwa moja', 'live.embedLoading': 'Inaunganisha kwenye chumba…',
  'live.embedError': 'Haikuweza kupakia chumba kilichounganishwa.', 'live.embedOpenNew': 'Fungua kwenye dirisha jipya',
  'live.embedJoin': 'Jiunge (uliyounganishwa)', 'live.embedHint': 'Chumba cha somo hili la moja kwa moja.',
  'live.embedAutoHint': 'Bila kiunganishi cha nje, wanafunzi wanaingia chumba cha Jitsi kilichounganishwa kilichoundwa kiotomatiki kwa somo hili.',
  'live.embedAutoStudent': 'Chumba cha Jitsi cha kiotomatiki cha somo hili — jiunge kukiunganishwa hapa chini.',
  'live.openRoom': 'Fungua chumba',
  // v2.29 — Kidirisha cha maelezo ya arifa
  'nf.openLink': 'Fungua kiunganishi kilichowekwa', 'nf.receivedAt': 'Imepokelewa tarehe', 'nf.noMessage': 'Hakuna ujumbe wa ziada.',
  // v2.29 — Duka: vichupo na vichujio
  'shop.search': 'Tafuta…', 'shop.all': 'Vyote', 'shop.filterCategory': 'Kundi', 'shop.category': 'Kundi',
  'shop.categoryPh': 'mf.: Neon, Utajiri, Misimu', 'shop.sortBy': 'Panga',
  'shop.sortPriceAsc': 'Bei: ndogo kwanza', 'shop.sortPriceDesc': 'Bei: kubwa kwanza', 'shop.sortRarity': 'Adhu',
  'shop.animatedOnly': 'Zilizo hai tu', 'shop.ownedOnly': 'Zilizoninmiwa tu', 'shop.affordableOnly': 'Na pointi za kutosha',
  'shop.noResults': 'Hakuna kipande kinacholingana na vichujio.', 'shop.count': 'vipande {n}',
  // v2.29 — Wasifu tajiri
  'pf.cosmetics': 'Vitu vyangu vya urembo', 'pf.cosmeticsEmpty': 'Bado hauna urembo — badilisha pointi dukani.',
  'pf.goShop': 'Nenda dukani', 'pf.inProgress': 'Inaendelea', 'pf.collections': 'Makusanyo',
  'pf.noCollections': 'Maliza kozi kupata vyeti na beji.', 'pf.editProfile': 'Hariri wasifu',
  'pf.vipUntil': 'VIP hadi {date}', 'pf.rank': 'Nafasi katika daraja', 'pf.vipActive': 'VIP hai',
  'pf.noCourses': 'Bado hujajiandikisha kwenye kozi yoyote.',
""",
"ZH": """
  // v2.29 — 内嵌 Jitsi（直播课）
  'live.embedTitle': '直播教室', 'live.embedLoading': '正在连接教室…',
  'live.embedError': '无法加载内嵌教室。', 'live.embedOpenNew': '在新窗口打开',
  'live.embedJoin': '进入（内嵌）', 'live.embedHint': '本节直播课的教室。',
  'live.embedAutoHint': '未填外部链接时，学生将进入为本课自动创建的内嵌 Jitsi 教室。',
  'live.embedAutoStudent': '本课的自动 Jitsi 教室——在下方内嵌进入。',
  'live.openRoom': '打开教室',
  // v2.29 — 通知详情弹窗
  'nf.openLink': '打开附带链接', 'nf.receivedAt': '收到于', 'nf.noMessage': '没有更多内容。',
  // v2.29 — 商店：带筛选的标签页
  'shop.search': '搜索…', 'shop.all': '全部', 'shop.filterCategory': '分类', 'shop.category': '分类',
  'shop.categoryPh': '例如：霓虹、奢华、季节', 'shop.sortBy': '排序',
  'shop.sortPriceAsc': '价格：从低到高', 'shop.sortPriceDesc': '价格：从高到低', 'shop.sortRarity': '稀有度',
  'shop.animatedOnly': '仅动画', 'shop.ownedOnly': '仅已拥有', 'shop.affordableOnly': '点数足够',
  'shop.noResults': '没有符合筛选条件的物品。', 'shop.count': '{n} 件',
  // v2.29 — 丰富的个人资料
  'pf.cosmetics': '我的装扮', 'pf.cosmeticsEmpty': '还没有装扮——去商店用点数兑换。',
  'pf.goShop': '前往商店', 'pf.inProgress': '进行中', 'pf.collections': '收藏',
  'pf.noCollections': '完成课程以获得证书和徽章。', 'pf.editProfile': '编辑资料',
  'pf.vipUntil': 'VIP 有效期至 {date}', 'pf.rank': '排名位置', 'pf.vipActive': 'VIP 生效中',
  'pf.noCourses': '你还没有报名任何课程。',
""",
}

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

NEW_KEYS = []
for lang, block in NEW.items():
    for m in re.finditer(r"'([a-z]+\.[A-Za-z0-9]+)':", block):
        if m.group(1) not in NEW_KEYS:
            NEW_KEYS.append(m.group(1))
print(f'{len(NEW_KEYS)} chaves novas')

for path, const, lang in TARGETS:
    src = open(path).read()
    marker = f'export const {const}: Dict = {{\n'
    assert marker in src, f'{path}: marker {const} em falta'
    start = src.index(marker)
    nxt = src.find('export const', start + len(marker))
    end = nxt if nxt > 0 else len(src)
    seg = src[start:end]

    if "'live.embedTitle'" in seg:
        print(f'{path} [{const}]: nada a fazer')
        continue

    seg = marker + NEW[lang] + seg[len(marker):]
    src = src[:start] + seg + src[end:]
    open(path, 'w').write(src)
    print(f'{path} [{const}]: actualizado')

print('Concluído.')
