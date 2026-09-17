# -*- coding: utf-8 -*-
"""v2.8 — insere chaves de gamificação nos 8 dicionários (pt,en,es,fr,de,ar,sw,zh)."""
import re, io

NUM = {'gm.ptLesson': '10', 'gm.ptQuiz': '25', 'gm.ptEnrollment': '5', 'gm.ptCourse': '100', 'gm.ptCertificate': '50', 'gm.ptReview': '15'}

PT = {
 'n.leaderboard': 'Classificação',
 'gm.title': 'Gamificação', 'gm.subtitle': 'Ganha pontos, conquista medalhas e sobe na classificação',
 'gm.myPoints': 'Meus pontos', 'gm.myRank': 'Minha posição', 'gm.myBadges': 'Medalhas', 'gm.totalPlayers': 'Estudantes classificados',
 'gm.howTo': 'Como ganhar pontos',
 'gm.actLesson': 'Concluir lição', 'gm.actQuiz': 'Passar num quiz', 'gm.actEnrollment': 'Inscrever-se num curso',
 'gm.actCourse': 'Concluir um curso', 'gm.actCertificate': 'Receber certificado', 'gm.actReview': 'Avaliar um curso', 'gm.actManual': 'Bónus da equipa',
 'gm.badgesTitle': 'Medalhas', 'gm.earned': 'Conquistada', 'gm.requires': 'Requer', 'gm.locked': 'Bloqueada',
 'gm.recent': 'Actividade recente', 'gm.boardTitle': 'Classificação geral',
 'gm.boardEmpty': 'Ainda sem pontuação — conclui a tua primeira lição!',
 'gm.you': 'tu', 'gm.pts': 'pts',
 'gm.antiCheat': 'Os pontos são atribuídos automaticamente uma única vez por acção verificada no banco.',
 'ad.gamification': 'Gamificação', 'ad.gamTitle': 'Gamificação', 'ad.gamSubtitle': 'Medalhas, pontos e classificação dos estudantes',
 'ad.gamNewBadge': 'Nova medalha', 'ad.gamTotalPoints': 'Pontos atribuídos', 'ad.gamUsers': 'Estudantes com pontos',
 'ad.gamBadgeCount': 'Medalhas no catálogo', 'ad.gamAwardManual': 'Atribuir medalha manualmente',
 'ad.gamSelectUser': 'Selecionar estudante', 'ad.gamSelectBadge': 'Selecionar medalha', 'ad.gamAward': 'Atribuir',
 'ad.gamBadgesTitle': 'Catálogo de medalhas', 'ad.gamFrom': 'desde', 'ad.gamAuto': 'Automática',
 'ad.gamTop': 'Top 10 estudantes', 'ad.gamRecent': 'Últimas pontuações', 'ad.gamEditBadge': 'Editar medalha',
 'ad.gamCode': 'Código', 'ad.gamName': 'Nome', 'ad.gamDesc': 'Descrição', 'ad.gamIcon': 'Ícone', 'ad.gamPointsReq': 'Pontos exigidos',
}
EN = {
 'n.leaderboard': 'Leaderboard',
 'gm.title': 'Gamification', 'gm.subtitle': 'Earn points, unlock badges and climb the leaderboard',
 'gm.myPoints': 'My points', 'gm.myRank': 'My rank', 'gm.myBadges': 'Badges', 'gm.totalPlayers': 'Ranked students',
 'gm.howTo': 'How to earn points',
 'gm.actLesson': 'Complete a lesson', 'gm.actQuiz': 'Pass a quiz', 'gm.actEnrollment': 'Enrol in a course',
 'gm.actCourse': 'Complete a course', 'gm.actCertificate': 'Receive a certificate', 'gm.actReview': 'Review a course', 'gm.actManual': 'Team bonus',
 'gm.badgesTitle': 'Badges', 'gm.earned': 'Earned', 'gm.requires': 'Requires', 'gm.locked': 'Locked',
 'gm.recent': 'Recent activity', 'gm.boardTitle': 'Overall leaderboard',
 'gm.boardEmpty': 'No points yet — complete your first lesson!',
 'gm.you': 'you', 'gm.pts': 'pts',
 'gm.antiCheat': 'Points are awarded automatically, once per verified action in the database.',
 'ad.gamification': 'Gamification', 'ad.gamTitle': 'Gamification', 'ad.gamSubtitle': 'Student badges, points and leaderboard',
 'ad.gamNewBadge': 'New badge', 'ad.gamTotalPoints': 'Points awarded', 'ad.gamUsers': 'Students with points',
 'ad.gamBadgeCount': 'Badges in catalogue', 'ad.gamAwardManual': 'Award a badge manually',
 'ad.gamSelectUser': 'Select student', 'ad.gamSelectBadge': 'Select badge', 'ad.gamAward': 'Award',
 'ad.gamBadgesTitle': 'Badge catalogue', 'ad.gamFrom': 'from', 'ad.gamAuto': 'Automatic',
 'ad.gamTop': 'Top 10 students', 'ad.gamRecent': 'Recent points', 'ad.gamEditBadge': 'Edit badge',
 'ad.gamCode': 'Code', 'ad.gamName': 'Name', 'ad.gamDesc': 'Description', 'ad.gamIcon': 'Icon', 'ad.gamPointsReq': 'Points required',
}
ES = {
 'n.leaderboard': 'Clasificación',
 'gm.title': 'Gamificación', 'gm.subtitle': 'Gana puntos, consigue medallas y sube en la clasificación',
 'gm.myPoints': 'Mis puntos', 'gm.myRank': 'Mi posición', 'gm.myBadges': 'Medallas', 'gm.totalPlayers': 'Estudiantes clasificados',
 'gm.howTo': 'Cómo ganar puntos',
 'gm.actLesson': 'Completar una lección', 'gm.actQuiz': 'Aprobar un test', 'gm.actEnrollment': 'Inscribirse en un curso',
 'gm.actCourse': 'Completar un curso', 'gm.actCertificate': 'Recibir un certificado', 'gm.actReview': 'Valorar un curso', 'gm.actManual': 'Bono del equipo',
 'gm.badgesTitle': 'Medallas', 'gm.earned': 'Conseguida', 'gm.requires': 'Requiere', 'gm.locked': 'Bloqueada',
 'gm.recent': 'Actividad reciente', 'gm.boardTitle': 'Clasificación general',
 'gm.boardEmpty': 'Aún sin puntos — ¡completa tu primera lección!',
 'gm.you': 'tú', 'gm.pts': 'pts',
 'gm.antiCheat': 'Los puntos se otorgan automáticamente una sola vez por acción verificada en la base de datos.',
 'ad.gamification': 'Gamificación', 'ad.gamTitle': 'Gamificación', 'ad.gamSubtitle': 'Medallas, puntos y clasificación de los estudiantes',
 'ad.gamNewBadge': 'Nueva medalla', 'ad.gamTotalPoints': 'Puntos otorgados', 'ad.gamUsers': 'Estudiantes con puntos',
 'ad.gamBadgeCount': 'Medallas en el catálogo', 'ad.gamAwardManual': 'Otorgar medalla manualmente',
 'ad.gamSelectUser': 'Seleccionar estudiante', 'ad.gamSelectBadge': 'Seleccionar medalla', 'ad.gamAward': 'Otorgar',
 'ad.gamBadgesTitle': 'Catálogo de medallas', 'ad.gamFrom': 'desde', 'ad.gamAuto': 'Automática',
 'ad.gamTop': 'Top 10 estudiantes', 'ad.gamRecent': 'Últimos puntos', 'ad.gamEditBadge': 'Editar medalla',
 'ad.gamCode': 'Código', 'ad.gamName': 'Nombre', 'ad.gamDesc': 'Descripción', 'ad.gamIcon': 'Icono', 'ad.gamPointsReq': 'Puntos requeridos',
}
FR = {
 'n.leaderboard': 'Classement',
 'gm.title': 'Gamification', 'gm.subtitle': 'Gagne des points, débloque des badges et monte au classement',
 'gm.myPoints': 'Mes points', 'gm.myRank': 'Ma position', 'gm.myBadges': 'Badges', 'gm.totalPlayers': 'Étudiants classés',
 'gm.howTo': 'Comment gagner des points',
 'gm.actLesson': 'Terminer une leçon', 'gm.actQuiz': 'Réussir un quiz', 'gm.actEnrollment': 'Inscription à un cours',
 'gm.actCourse': 'Terminer un cours', 'gm.actCertificate': 'Recevoir un certificat', 'gm.actReview': 'Évaluer un cours', 'gm.actManual': 'Bonus de l’équipe',
 'gm.badgesTitle': 'Badges', 'gm.earned': 'Obtenu', 'gm.requires': 'Requiert', 'gm.locked': 'Verrouillé',
 'gm.recent': 'Activité récente', 'gm.boardTitle': 'Classement général',
 'gm.boardEmpty': 'Pas encore de points — termine ta première leçon !',
 'gm.you': 'toi', 'gm.pts': 'pts',
 'gm.antiCheat': 'Les points sont attribués automatiquement, une seule fois par action vérifiée dans la base de données.',
 'ad.gamification': 'Gamification', 'ad.gamTitle': 'Gamification', 'ad.gamSubtitle': 'Badges, points et classement des étudiants',
 'ad.gamNewBadge': 'Nouveau badge', 'ad.gamTotalPoints': 'Points attribués', 'ad.gamUsers': 'Étudiants avec points',
 'ad.gamBadgeCount': 'Badges au catalogue', 'ad.gamAwardManual': 'Attribuer un badge manuellement',
 'ad.gamSelectUser': 'Sélectionner un étudiant', 'ad.gamSelectBadge': 'Sélectionner un badge', 'ad.gamAward': 'Attribuer',
 'ad.gamBadgesTitle': 'Catalogue de badges', 'ad.gamFrom': 'dès', 'ad.gamAuto': 'Automatique',
 'ad.gamTop': 'Top 10 étudiants', 'ad.gamRecent': 'Derniers points', 'ad.gamEditBadge': 'Modifier le badge',
 'ad.gamCode': 'Code', 'ad.gamName': 'Nom', 'ad.gamDesc': 'Description', 'ad.gamIcon': 'Icône', 'ad.gamPointsReq': 'Points requis',
}
DE = {
 'n.leaderboard': 'Bestenliste',
 'gm.title': 'Gamification', 'gm.subtitle': 'Sammle Punkte, verdiene Abzeichen und steige in der Bestenliste auf',
 'gm.myPoints': 'Meine Punkte', 'gm.myRank': 'Mein Rang', 'gm.myBadges': 'Abzeichen', 'gm.totalPlayers': 'Studierende im Ranking',
 'gm.howTo': 'So sammelst du Punkte',
 'gm.actLesson': 'Lektion abschließen', 'gm.actQuiz': 'Quiz bestehen', 'gm.actEnrollment': 'In Kurs einschreiben',
 'gm.actCourse': 'Kurs abschließen', 'gm.actCertificate': 'Zertifikat erhalten', 'gm.actReview': 'Kurs bewerten', 'gm.actManual': 'Team-Bonus',
 'gm.badgesTitle': 'Abzeichen', 'gm.earned': 'Erhalten', 'gm.requires': 'Erfordert', 'gm.locked': 'Gesperrt',
 'gm.recent': 'Letzte Aktivität', 'gm.boardTitle': 'Gesamtbestenliste',
 'gm.boardEmpty': 'Noch keine Punkte — schließe deine erste Lektion ab!',
 'gm.you': 'du', 'gm.pts': 'Pkt',
 'gm.antiCheat': 'Punkte werden automatisch vergeben, einmal pro verifizierter Aktion in der Datenbank.',
 'ad.gamification': 'Gamification', 'ad.gamTitle': 'Gamification', 'ad.gamSubtitle': 'Abzeichen, Punkte und Bestenliste der Studierenden',
 'ad.gamNewBadge': 'Neues Abzeichen', 'ad.gamTotalPoints': 'Vergebene Punkte', 'ad.gamUsers': 'Studierende mit Punkten',
 'ad.gamBadgeCount': 'Abzeichen im Katalog', 'ad.gamAwardManual': 'Abzeichen manuell verleihen',
 'ad.gamSelectUser': 'Studierende auswählen', 'ad.gamSelectBadge': 'Abzeichen auswählen', 'ad.gamAward': 'Verleihen',
 'ad.gamBadgesTitle': 'Abzeichen-Katalog', 'ad.gamFrom': 'ab', 'ad.gamAuto': 'Automatisch',
 'ad.gamTop': 'Top 10 Studierende', 'ad.gamRecent': 'Letzte Punkte', 'ad.gamEditBadge': 'Abzeichen bearbeiten',
 'ad.gamCode': 'Code', 'ad.gamName': 'Name', 'ad.gamDesc': 'Beschreibung', 'ad.gamIcon': 'Symbol', 'ad.gamPointsReq': 'Erforderliche Punkte',
}
AR = {
 'n.leaderboard': 'المتصدرون',
 'gm.title': 'التحفيز', 'gm.subtitle': 'اجمع النقاط واحصل على الأوسمة وارتقِ في الترتيب',
 'gm.myPoints': 'نقاطي', 'gm.myRank': 'ترتيبي', 'gm.myBadges': 'الأوسمة', 'gm.totalPlayers': 'الطلاب المصنفون',
 'gm.howTo': 'كيف تجمع النقاط',
 'gm.actLesson': 'إكمال درس', 'gm.actQuiz': 'النجاح في اختبار', 'gm.actEnrollment': 'التسجيل في دورة',
 'gm.actCourse': 'إكمال دورة', 'gm.actCertificate': 'استلام شهادة', 'gm.actReview': 'تقييم دورة', 'gm.actManual': 'مكافأة الفريق',
 'gm.badgesTitle': 'الأوسمة', 'gm.earned': 'تم الحصول عليها', 'gm.requires': 'يتطلب', 'gm.locked': 'مقفلة',
 'gm.recent': 'النشاط الأخير', 'gm.boardTitle': 'الترتيب العام',
 'gm.boardEmpty': 'لا نقاط بعد — أكمل درسك الأول!',
 'gm.you': 'أنت', 'gm.pts': 'نقطة',
 'gm.antiCheat': 'تُمنح النقاط تلقائياً مرة واحدة فقط لكل إجراء موثق في قاعدة البيانات.',
 'ad.gamification': 'التحفيز', 'ad.gamTitle': 'التحفيز', 'ad.gamSubtitle': 'الأوسمة والنقاط وترتيب الطلاب',
 'ad.gamNewBadge': 'وسام جديد', 'ad.gamTotalPoints': 'النقاط الممنوحة', 'ad.gamUsers': 'الطلاب ذوو النقاط',
 'ad.gamBadgeCount': 'الأوسمة في الفهرس', 'ad.gamAwardManual': 'منح وسام يدوياً',
 'ad.gamSelectUser': 'اختر طالباً', 'ad.gamSelectBadge': 'اختر وساماً', 'ad.gamAward': 'منح',
 'ad.gamBadgesTitle': 'فهرس الأوسمة', 'ad.gamFrom': 'من', 'ad.gamAuto': 'تلقائي',
 'ad.gamTop': 'أفضل 10 طلاب', 'ad.gamRecent': 'آخر النقاط', 'ad.gamEditBadge': 'تعديل الوسام',
 'ad.gamCode': 'الرمز', 'ad.gamName': 'الاسم', 'ad.gamDesc': 'الوصف', 'ad.gamIcon': 'الأيقونة', 'ad.gamPointsReq': 'النقاط المطلوبة',
}
SW = {
 'n.leaderboard': 'Daraja',
 'gm.title': 'Pointi na Medali', 'gm.subtitle': 'Pata pointi, pata medali na panda daraja',
 'gm.myPoints': 'Pointi zangu', 'gm.myRank': 'Nafasi yangu', 'gm.myBadges': 'Medali', 'gm.totalPlayers': 'Wanafunzi waliorodheshwa',
 'gm.howTo': 'Jinsi ya kupata pointi',
 'gm.actLesson': 'Kamilisha somo', 'gm.actQuiz': 'Faulu jaribio', 'gm.actEnrollment': 'Jiandikishe kwenye kozi',
 'gm.actCourse': 'Kamilisha kozi', 'gm.actCertificate': 'Pata cheti', 'gm.actReview': 'Kadiria kozi', 'gm.actManual': 'Bonus ya timu',
 'gm.badgesTitle': 'Medali', 'gm.earned': 'Imepatikana', 'gm.requires': 'Inahitaji', 'gm.locked': 'Imefungwa',
 'gm.recent': 'Shughuli za hivi karibuni', 'gm.boardTitle': 'Daraja kwa ujumla',
 'gm.boardEmpty': 'Bado hakuna pointi — kamilisha somo lako la kwanza!',
 'gm.you': 'wewe', 'gm.pts': 'pt',
 'gm.antiCheat': 'Pointi hutolewa kiotomatiki mara moja tu kwa kila kitendo kilichothibitishwa katika hifadhidata.',
 'ad.gamification': 'Pointi na Medali', 'ad.gamTitle': 'Pointi na Medali', 'ad.gamSubtitle': 'Medali, pointi na daraja za wanafunzi',
 'ad.gamNewBadge': 'Medali mpya', 'ad.gamTotalPoints': 'Pointi zilizotolewa', 'ad.gamUsers': 'Wanafunzi wenye pointi',
 'ad.gamBadgeCount': 'Medali kwenye katalogi', 'ad.gamAwardManual': 'Toa medali kwa mkono',
 'ad.gamSelectUser': 'Chagua mwanafunzi', 'ad.gamSelectBadge': 'Chagua medali', 'ad.gamAward': 'Toa',
 'ad.gamBadgesTitle': 'Katalogi ya medali', 'ad.gamFrom': 'kutoka', 'ad.gamAuto': 'Otomatiki',
 'ad.gamTop': 'Wanafunzi 10 bora', 'ad.gamRecent': 'Pointi za hivi karibuni', 'ad.gamEditBadge': 'Hariri medali',
 'ad.gamCode': 'Msimbo', 'ad.gamName': 'Jina', 'ad.gamDesc': 'Maelezo', 'ad.gamIcon': 'Aikoni', 'ad.gamPointsReq': 'Pointi zinazohitajika',
}
ZH = {
 'n.leaderboard': '排行榜',
 'gm.title': '学习激励', 'gm.subtitle': '赚取积分、获得徽章并登上排行榜',
 'gm.myPoints': '我的积分', 'gm.myRank': '我的排名', 'gm.myBadges': '徽章', 'gm.totalPlayers': '上榜学员',
 'gm.howTo': '如何赚取积分',
 'gm.actLesson': '完成课程', 'gm.actQuiz': '通过测验', 'gm.actEnrollment': '报名课程',
 'gm.actCourse': '完成整门课程', 'gm.actCertificate': '获得证书', 'gm.actReview': '评价课程', 'gm.actManual': '团队奖励',
 'gm.badgesTitle': '徽章', 'gm.earned': '已获得', 'gm.requires': '需要', 'gm.locked': '未解锁',
 'gm.recent': '最近动态', 'gm.boardTitle': '总排行榜',
 'gm.boardEmpty': '还没有积分——完成你的第一课吧！',
 'gm.you': '你', 'gm.pts': '分',
 'gm.antiCheat': '积分由系统自动发放，每个经过验证的操作仅计一次。',
 'ad.gamification': '学习激励', 'ad.gamTitle': '学习激励', 'ad.gamSubtitle': '学员徽章、积分与排行榜',
 'ad.gamNewBadge': '新建徽章', 'ad.gamTotalPoints': '已发放积分', 'ad.gamUsers': '有积分的学员',
 'ad.gamBadgeCount': '徽章目录', 'ad.gamAwardManual': '手动颁发徽章',
 'ad.gamSelectUser': '选择学员', 'ad.gamSelectBadge': '选择徽章', 'ad.gamAward': '颁发',
 'ad.gamBadgesTitle': '徽章目录', 'ad.gamFrom': '自', 'ad.gamAuto': '自动',
 'ad.gamTop': '学员前 10 名', 'ad.gamRecent': '最近积分', 'ad.gamEditBadge': '编辑徽章',
 'ad.gamCode': '代码', 'ad.gamName': '名称', 'ad.gamDesc': '描述', 'ad.gamIcon': '图标', 'ad.gamPointsReq': '所需积分',
}

FILES = {
 'src/lib/i18n/dicts-1.ts': [('PT', PT), ('EN', EN), ('ES', ES)],
 'src/lib/i18n/dicts-2.ts': [('FR', FR), ('DE', DE), ('AR', AR)],
 'src/lib/i18n/dicts-3.ts': [('SW', SW), ('ZH', ZH)],
}

def block(d):
    lines = ['  // gamificação (v2.8)']
    for k, v in d.items():
        lines.append("  '%s': '%s'," % (k, v.replace("'", "\\'")))
    return '\n'.join(lines) + '\n'

total = 0
for path, pairs in FILES.items():
    with io.open(path, 'r', encoding='utf-8') as f:
        src = f.read()
    for name, d in pairs:
        m = re.search(r"export const %s: Dict = \{\n" % name, src)
        if not m:
            print('!! bloco %s não encontrado em %s' % (name, path)); continue
        # já inserido?
        if "'gm.title':" in src[m.end():m.end()+200] or src.count("'gm.title':") >= 8:
            print('-- %s (%s) já tem gm.title — a saltar' % (path, name)); continue
        src = src[:m.end()] + block({**d, **NUM}) + src[m.end():]
        total += len(d) + len(NUM)
        print('ok: %s +%d chaves (%s)' % (path, len(d) + len(NUM), name))
    with io.open(path, 'w', encoding='utf-8') as f:
        f.write(src)
print('total inserido:', total)
