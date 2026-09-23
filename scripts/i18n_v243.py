#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.43 — insere 37 chaves novas ×8 idiomas (lote S).
Âncora: linha 'th.look_cherry' de cada objecto de idioma (existe nos 8).
Padrão v2.41: acumula src em memória e escreve UMA vez por ficheiro."""
import io, os

BASE = '/home/z/my-project/src/lib/i18n'

SEG = {
 'pt': """
  // v2.43 — lote S (conquistas, formadores, senha, temas, posts)
  'n.achievements': 'Conquistas', 'n.instructorsMgmt': 'Formadores',
  'gm.badgesMoved': 'As medalhas têm agora a sua própria página de Conquistas.',
  'ac.title': 'Conquistas', 'ac.subtitle': 'Todas as medalhas que podes ganhar na plataforma.',
  'ac.collection': 'A minha colecção', 'ac.collectionHint': 'Conclui cursos, mantém a sequência de estudo e participa para desbloquear todas.',
  'ac.allBadges': 'Todas as medalhas', 'ac.adminSubtitle': 'Cria, edita e atribui medalhas aos utilizadores.',
  'ac.shape': 'Forma', 'ac.shape_circle': 'Círculo', 'ac.shape_square': 'Quadrado', 'ac.shape_hexagon': 'Hexágono', 'ac.shape_shield': 'Escudo',
  'ad.instructorsTitle': 'Formadores', 'ad.instructorsSubtitle': 'Estatísticas completas de cada formador.',
  'ad.instPublished': 'Cursos publicados', 'ad.instStudents': 'Alunos', 'ad.instRevenue': 'Receita',
  'ad.instCourses': 'Cursos', 'ad.instRating': 'Avaliação', 'ad.instCompleted': 'Conclusões', 'ad.instViewPublic': 'Ver perfil',
  'ad.pwdChange': 'Mudar palavra-passe', 'ad.pwdNew': 'Nova palavra-passe', 'ad.pwdChanged': 'Palavra-passe alterada com sucesso.',
  'au.pwdShort': 'A palavra-passe deve ter pelo menos 6 caracteres.',
  'au.mailNotConfigured': 'O envio de e-mail não está configurado — o link de recuperação não foi enviado. Contacta o administrador da plataforma.',
  'au.mailFailed': 'Não foi possível enviar o e-mail agora. Tenta novamente ou contacta o administrador.',
  'bl.category': 'Categoria', 'bl.categoryPh': 'ex: Notícias, Tutoriais…', 'bl.thumbnail': 'Miniatura',
  'th.look_neon': 'Néon', 'th.look_cyberpunk': 'Cyberpunk', 'th.look_sunset': 'Pôr-do-sol', 'th.look_candy': 'Candy', 'th.look_coffee': 'Café',
""",
 'en': """
  // v2.43 — batch S (achievements, instructors, password, themes, posts)
  'n.achievements': 'Achievements', 'n.instructorsMgmt': 'Instructors',
  'gm.badgesMoved': 'Badges now have their own Achievements page.',
  'ac.title': 'Achievements', 'ac.subtitle': 'Every badge you can earn on the platform.',
  'ac.collection': 'My collection', 'ac.collectionHint': 'Complete courses, keep your study streak and get involved to unlock them all.',
  'ac.allBadges': 'All badges', 'ac.adminSubtitle': 'Create, edit and award badges to users.',
  'ac.shape': 'Shape', 'ac.shape_circle': 'Circle', 'ac.shape_square': 'Square', 'ac.shape_hexagon': 'Hexagon', 'ac.shape_shield': 'Shield',
  'ad.instructorsTitle': 'Instructors', 'ad.instructorsSubtitle': 'Complete statistics for every instructor.',
  'ad.instPublished': 'Published courses', 'ad.instStudents': 'Students', 'ad.instRevenue': 'Revenue',
  'ad.instCourses': 'Courses', 'ad.instRating': 'Rating', 'ad.instCompleted': 'Completions', 'ad.instViewPublic': 'View profile',
  'ad.pwdChange': 'Change password', 'ad.pwdNew': 'New password', 'ad.pwdChanged': 'Password changed successfully.',
  'au.pwdShort': 'The password must be at least 6 characters.',
  'au.mailNotConfigured': 'E-mail sending is not configured — the recovery link was NOT sent. Contact the platform administrator.',
  'au.mailFailed': 'The e-mail could not be sent right now. Try again or contact the administrator.',
  'bl.category': 'Category', 'bl.categoryPh': 'e.g. News, Tutorials…', 'bl.thumbnail': 'Thumbnail',
  'th.look_neon': 'Neon', 'th.look_cyberpunk': 'Cyberpunk', 'th.look_sunset': 'Sunset', 'th.look_candy': 'Candy', 'th.look_coffee': 'Coffee',
""",
 'es': """
  // v2.43 — lote S (logros, formadores, contraseña, temas, posts)
  'n.achievements': 'Logros', 'n.instructorsMgmt': 'Formadores',
  'gm.badgesMoved': 'Las medallas ahora tienen su propia página de Logros.',
  'ac.title': 'Logros', 'ac.subtitle': 'Todas las medallas que puedes ganar en la plataforma.',
  'ac.collection': 'Mi colección', 'ac.collectionHint': 'Completa cursos, mantén tu racha de estudio y participa para desbloquearlas todas.',
  'ac.allBadges': 'Todas las medallas', 'ac.adminSubtitle': 'Crea, edita y otorga medallas a los usuarios.',
  'ac.shape': 'Forma', 'ac.shape_circle': 'Círculo', 'ac.shape_square': 'Cuadrado', 'ac.shape_hexagon': 'Hexágono', 'ac.shape_shield': 'Escudo',
  'ad.instructorsTitle': 'Formadores', 'ad.instructorsSubtitle': 'Estadísticas completas de cada formador.',
  'ad.instPublished': 'Cursos publicados', 'ad.instStudents': 'Estudiantes', 'ad.instRevenue': 'Ingresos',
  'ad.instCourses': 'Cursos', 'ad.instRating': 'Valoración', 'ad.instCompleted': 'Finalizaciones', 'ad.instViewPublic': 'Ver perfil',
  'ad.pwdChange': 'Cambiar contraseña', 'ad.pwdNew': 'Nueva contraseña', 'ad.pwdChanged': 'Contraseña cambiada con éxito.',
  'au.pwdShort': 'La contraseña debe tener al menos 6 caracteres.',
  'au.mailNotConfigured': 'El envío de correo no está configurado — el enlace de recuperación NO fue enviado. Contacta al administrador de la plataforma.',
  'au.mailFailed': 'No se pudo enviar el correo ahora. Inténtalo de nuevo o contacta al administrador.',
  'bl.category': 'Categoría', 'bl.categoryPh': 'ej: Noticias, Tutoriales…', 'bl.thumbnail': 'Miniatura',
  'th.look_neon': 'Neón', 'th.look_cyberpunk': 'Cyberpunk', 'th.look_sunset': 'Atardecer', 'th.look_candy': 'Candy', 'th.look_coffee': 'Café',
""",
 'fr': """
  // v2.43 — lot S (réalisations, formateurs, mot de passe, thèmes, posts)
  'n.achievements': 'Réalisations', 'n.instructorsMgmt': 'Formateurs',
  'gm.badgesMoved': 'Les badges ont désormais leur propre page Réalisations.',
  'ac.title': 'Réalisations', 'ac.subtitle': 'Tous les badges que vous pouvez gagner sur la plateforme.',
  'ac.collection': 'Ma collection', 'ac.collectionHint': 'Terminez des cours, gardez votre série d’étude et participez pour toutes les débloquer.',
  'ac.allBadges': 'Tous les badges', 'ac.adminSubtitle': 'Créez, modifiez et attribuez des badges aux utilisateurs.',
  'ac.shape': 'Forme', 'ac.shape_circle': 'Cercle', 'ac.shape_square': 'Carré', 'ac.shape_hexagon': 'Hexagone', 'ac.shape_shield': 'Bouclier',
  'ad.instructorsTitle': 'Formateurs', 'ad.instructorsSubtitle': 'Statistiques complètes de chaque formateur.',
  'ad.instPublished': 'Cours publiés', 'ad.instStudents': 'Étudiants', 'ad.instRevenue': 'Revenus',
  'ad.instCourses': 'Cours', 'ad.instRating': 'Évaluation', 'ad.instCompleted': 'Achèvements', 'ad.instViewPublic': 'Voir le profil',
  'ad.pwdChange': 'Changer le mot de passe', 'ad.pwdNew': 'Nouveau mot de passe', 'ad.pwdChanged': 'Mot de passe modifié avec succès.',
  'au.pwdShort': 'Le mot de passe doit contenir au moins 6 caractères.',
  'au.mailNotConfigured': 'L’envoi d’e-mails n’est pas configuré — le lien de récupération n’a PAS été envoyé. Contactez l’administrateur de la plateforme.',
  'au.mailFailed': 'L’e-mail n’a pas pu être envoyé pour le moment. Réessayez ou contactez l’administrateur.',
  'bl.category': 'Catégorie', 'bl.categoryPh': 'ex : Actualités, Tutoriels…', 'bl.thumbnail': 'Miniature',
  'th.look_neon': 'Néon', 'th.look_cyberpunk': 'Cyberpunk', 'th.look_sunset': 'Coucher de soleil', 'th.look_candy': 'Candy', 'th.look_coffee': 'Café',
""",
 'de': """
  // v2.43 — Batch S (Erfolge, Trainer, Passwort, Themes, Beiträge)
  'n.achievements': 'Erfolge', 'n.instructorsMgmt': 'Trainer',
  'gm.badgesMoved': 'Abzeichen haben jetzt eine eigene Erfolgs-Seite.',
  'ac.title': 'Erfolge', 'ac.subtitle': 'Alle Abzeichen, die du auf der Plattform verdienen kannst.',
  'ac.collection': 'Meine Sammlung', 'ac.collectionHint': 'Schließe Kurse ab, bleibe bei deiner Lernserie dabei und mach mit, um alle freizuschalten.',
  'ac.allBadges': 'Alle Abzeichen', 'ac.adminSubtitle': 'Abzeichen erstellen, bearbeiten und Nutzern verleihen.',
  'ac.shape': 'Form', 'ac.shape_circle': 'Kreis', 'ac.shape_square': 'Quadrat', 'ac.shape_hexagon': 'Sechseck', 'ac.shape_shield': 'Schild',
  'ad.instructorsTitle': 'Trainer', 'ad.instructorsSubtitle': 'Vollständige Statistiken für jeden Trainer.',
  'ad.instPublished': 'Veröffentlichte Kurse', 'ad.instStudents': 'Schüler', 'ad.instRevenue': 'Einnahmen',
  'ad.instCourses': 'Kurse', 'ad.instRating': 'Bewertung', 'ad.instCompleted': 'Abschlüsse', 'ad.instViewPublic': 'Profil ansehen',
  'ad.pwdChange': 'Passwort ändern', 'ad.pwdNew': 'Neues Passwort', 'ad.pwdChanged': 'Passwort erfolgreich geändert.',
  'au.pwdShort': 'Das Passwort muss mindestens 6 Zeichen lang sein.',
  'au.mailNotConfigured': 'Der E-Mail-Versand ist nicht konfiguriert — der Wiederherstellungslink wurde NICHT gesendet. Wende dich an den Plattform-Administrator.',
  'au.mailFailed': 'Die E-Mail konnte gerade nicht gesendet werden. Versuche es erneut oder kontaktiere den Administrator.',
  'bl.category': 'Kategorie', 'bl.categoryPh': 'z. B. Neuigkeiten, Tutorials…', 'bl.thumbnail': 'Vorschaubild',
  'th.look_neon': 'Neon', 'th.look_cyberpunk': 'Cyberpunk', 'th.look_sunset': 'Sonnenuntergang', 'th.look_candy': 'Candy', 'th.look_coffee': 'Kaffee',
""",
 'ar': """
  // v2.43 — الدفعة S (الإنجازات، المدربون، كلمة المرور، السِمات، المقالات)
  'n.achievements': 'الإنجازات', 'n.instructorsMgmt': 'المدربون',
  'gm.badgesMoved': 'الشارات الآن لها صفحة إنجازات خاصة.',
  'ac.title': 'الإنجازات', 'ac.subtitle': 'كل الشارات التي يمكنك كسبها على المنصة.',
  'ac.collection': 'مجموعتي', 'ac.collectionHint': 'أكمل الدورات وحافظ على سلسلة دراستك وشارك لفتحها جميعًا.',
  'ac.allBadges': 'كل الشارات', 'ac.adminSubtitle': 'أنشئ الشارات وعدّلها وامنحها للمستخدمين.',
  'ac.shape': 'الشكل', 'ac.shape_circle': 'دائرة', 'ac.shape_square': 'مربع', 'ac.shape_hexagon': 'سداسي', 'ac.shape_shield': 'درع',
  'ad.instructorsTitle': 'المدربون', 'ad.instructorsSubtitle': 'إحصائيات كاملة لكل مدرب.',
  'ad.instPublished': 'الدورات المنشورة', 'ad.instStudents': 'الطلاب', 'ad.instRevenue': 'الإيرادات',
  'ad.instCourses': 'الدورات', 'ad.instRating': 'التقييم', 'ad.instCompleted': 'الإكمالات', 'ad.instViewPublic': 'عرض الملف',
  'ad.pwdChange': 'تغيير كلمة المرور', 'ad.pwdNew': 'كلمة مرور جديدة', 'ad.pwdChanged': 'تم تغيير كلمة المرور بنجاح.',
  'au.pwdShort': 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
  'au.mailNotConfigured': 'إرسال البريد الإلكتروني غير مهيأ — لم يتم إرسال رابط الاسترداد. اتصل بمسؤول المنصة.',
  'au.mailFailed': 'تعذر إرسال البريد الإلكتروني الآن. حاول مجددًا أو اتصل بالمسؤول.',
  'bl.category': 'الفئة', 'bl.categoryPh': 'مثال: أخبار، دروس…', 'bl.thumbnail': 'الصورة المصغرة',
  'th.look_neon': 'نيون', 'th.look_cyberpunk': 'سايبربانك', 'th.look_sunset': 'غروب الشمس', 'th.look_candy': 'حلوى', 'th.look_coffee': 'قهوة',
""",
 'sw': """
  // v2.43 — kundi S (mafanikio, wakufunzi, nenosiri, mandhari, machapisho)
  'n.achievements': 'Mafanikio', 'n.instructorsMgmt': 'Wakufunzi',
  'gm.badgesMoved': 'Beji sasa zina ukurasa wake wa Mafanikio.',
  'ac.title': 'Mafanikio', 'ac.subtitle': 'Beji zote unazoweza kupata jukwaani.',
  'ac.collection': 'Kusanyiko yangu', 'ac.collectionHint': 'Maliza kozi, endelea na mfululizo wa kusoma na shiriki kufungua zote.',
  'ac.allBadges': 'Beji zote', 'ac.adminSubtitle': 'Tengeneza, hariri na kutoa beji kwa watumiaji.',
  'ac.shape': 'Umbo', 'ac.shape_circle': 'Mduara', 'ac.shape_square': 'Mraba', 'ac.shape_hexagon': 'Msitari sita', 'ac.shape_shield': 'Ngao',
  'ad.instructorsTitle': 'Wakufunzi', 'ad.instructorsSubtitle': 'Takwimu kamili za kila mkufunzi.',
  'ad.instPublished': 'Kozi zilizochapishwa', 'ad.instStudents': 'Wanafunzi', 'ad.instRevenue': 'Mapato',
  'ad.instCourses': 'Kozi', 'ad.instRating': 'Kiwango', 'ad.instCompleted': 'Yaliyokamilika', 'ad.instViewPublic': 'Ona wasifu',
  'ad.pwdChange': 'Badilisha nenosiri', 'ad.pwdNew': 'Nenosiri jipya', 'ad.pwdChanged': 'Nenosiri limebadilishwa kwa mafanikio.',
  'au.pwdShort': 'Nenosiri linahitaji herufi 6 angalau.',
  'au.mailNotConfigured': 'Kutuma barua pepe haijasetiwa — kiungo cha kurejesha KIKITUMWA. Wasiliana na msimamizi wa jukwaa.',
  'au.mailFailed': 'Barua pepe haikutumwa kwa sasa. Jaribu tena au wasiliana na msimamizi.',
  'bl.category': 'Kundi', 'bl.categoryPh': 'mf: Habari, Vifundisho…', 'bl.thumbnail': 'Picha ndogo',
  'th.look_neon': 'Neoni', 'th.look_cyberpunk': 'Sibaipanki', 'th.look_sunset': 'Machweo', 'th.look_candy': 'Kandi', 'th.look_coffee': 'Kahawa',
""",
 'zh': """
  // v2.43 — S 批（成就、讲师、密码、主题、文章）
  'n.achievements': '成就', 'n.instructorsMgmt': '讲师管理',
  'gm.badgesMoved': '徽章现在有专属的成就页面。',
  'ac.title': '成就', 'ac.subtitle': '平台上可获得的全部徽章。',
  'ac.collection': '我的收藏', 'ac.collectionHint': '完成课程、保持连续学习并积极参与，解锁全部徽章。',
  'ac.allBadges': '全部徽章', 'ac.adminSubtitle': '创建、编辑并向用户颁发徽章。',
  'ac.shape': '形状', 'ac.shape_circle': '圆形', 'ac.shape_square': '方形', 'ac.shape_hexagon': '六边形', 'ac.shape_shield': '盾形',
  'ad.instructorsTitle': '讲师管理', 'ad.instructorsSubtitle': '每位讲师的完整统计数据。',
  'ad.instPublished': '已发布课程', 'ad.instStudents': '学生', 'ad.instRevenue': '收入',
  'ad.instCourses': '课程', 'ad.instRating': '评分', 'ad.instCompleted': '完课数', 'ad.instViewPublic': '查看资料',
  'ad.pwdChange': '修改密码', 'ad.pwdNew': '新密码', 'ad.pwdChanged': '密码修改成功。',
  'au.pwdShort': '密码至少需要 6 个字符。',
  'au.mailNotConfigured': '邮件发送未配置——找回链接尚未发送。请联系平台管理员。',
  'au.mailFailed': '暂时无法发送邮件。请重试或联系管理员。',
  'bl.category': '分类', 'bl.categoryPh': '例如：新闻、教程…', 'bl.thumbnail': '缩略图',
  'th.look_neon': '霓虹', 'th.look_cyberpunk': '赛博朋克', 'th.look_sunset': '日落', 'th.look_candy': '糖果', 'th.look_coffee': '咖啡',
""",
}

# ordem dos objectos de idioma dentro de cada ficheiro
FILES = {
    'dicts-1.ts': [('pt', SEG['pt']), ('en', SEG['en']), ('es', SEG['es'])],
    'dicts-2.ts': [('fr', SEG['fr']), ('de', SEG['de']), ('ar', SEG['ar'])],
    'dicts-3.ts': [('sw', SEG['sw']), ('zh', SEG['zh'])],
}

ANCHOR = "'th.look_cherry':"

def insert_after_nth_anchor(src: str, seg: str, nth: int) -> str:
    """Insere após a N-ésima ocorrência da âncora (1-indexada) — cada idioma
    tem a SUA ocorrência; procurar sempre a 1.ª duplicava tudo no 1.º objecto
    (mesmo bug já encontrado no i18n_v241.py)."""
    pos = 0
    for _ in range(nth):
        idx = src.find(ANCHOR, pos)
        if idx == -1:
            raise SystemExit(f'ÂNCORA Nº{nth} NÃO ENCONTRADA')
        pos = idx + 1
    line_end = src.find('\n', pos - 1 + len(ANCHOR))
    if line_end == -1:
        raise SystemExit('ÂNCORA SEM QUEBRA DE LINHA')
    return src[:line_end + 1] + seg + src[line_end + 1:]

for fname, langs in FILES.items():
    path = os.path.join(BASE, fname)
    with io.open(path, 'r', encoding='utf-8') as f:
        src = f.read()
    for i, (lang, seg) in enumerate(langs, start=1):
        src = insert_after_nth_anchor(src, seg, i)
    with io.open(path, 'w', encoding='utf-8') as f:
        f.write(src)
    print(f"{fname}: {len(langs)} idiomas actualizados (escrito 1×)")
print('OK')
