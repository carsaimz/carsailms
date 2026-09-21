#!/usr/bin/env python3
# Carsai LMS v2.25 — chaves i18n novas (Aulas, Avaliações, Ao vivo — formador e estudante)
import re

BLOCKS = {
"PT": """
  // v2.25 — navegação e páginas novas do formador
  'n.assessments': 'Avaliações', 'n.live': 'Ao vivo',
  'ls.hint': 'Adiciona, edita e reordena as aulas de qualquer curso teu.', 'ls.chooseCourse': 'Escolhe o curso',
  'ls.empty': 'Este curso ainda não tem aulas.', 'ls.needTitleCourse': 'Escolhe o curso e escreve o título.', 'ls.course': 'Curso',
  'av.hint': 'Quizzes e trabalhos dos teus cursos num só lugar.',
  'av.noQuizzes': 'Ainda não há quizzes nos teus cursos.', 'av.noAssignments': 'Ainda não há trabalhos nos teus cursos.',
  // v2.25 — aulas ao vivo (formador e estudante)
  'live.pageHint': 'Agenda aulas ao vivo (Meet/Zoom/Teams/Jitsi) e avisa os alunos com um clique.',
  'live.schedule': 'Agendar aula ao vivo', 'live.notifTitle': 'Nova aula ao vivo agendada',
  'live.notified': '{n} alunos avisados', 'live.notifyBtn': 'Avisar alunos',
  'live.copyLink': 'Copiar link', 'live.copied': 'Link copiado',
  'live.upcomingTitle': 'Próximas aulas', 'live.pastTitle': 'Aulas terminadas', 'live.none': 'Sem aulas ao vivo agendadas.',
  'live.goRoom': 'Ir para a aula', 'live.studentHint': 'As próximas aulas ao vivo dos cursos em que estás inscrito.',
  'live.emptyStudent': 'Ainda não há aulas ao vivo nos teus cursos.', 'live.browseCourses': 'Explorar cursos',
  'live.noneUpcoming': 'Sem próximas aulas ao vivo.',
""",
"EN": """
  // v2.25 — instructor navigation and new pages
  'n.assessments': 'Assessments', 'n.live': 'Live',
  'ls.hint': 'Add, edit and reorder lessons in any of your courses.', 'ls.chooseCourse': 'Choose the course',
  'ls.empty': 'This course has no lessons yet.', 'ls.needTitleCourse': 'Choose a course and type the title.', 'ls.course': 'Course',
  'av.hint': 'Quizzes and assignments from your courses in one place.',
  'av.noQuizzes': 'No quizzes in your courses yet.', 'av.noAssignments': 'No assignments in your courses yet.',
  // v2.25 — live classes (instructor & student)
  'live.pageHint': 'Schedule live classes (Meet/Zoom/Teams/Jitsi) and notify students with one click.',
  'live.schedule': 'Schedule live class', 'live.notifTitle': 'New live class scheduled',
  'live.notified': '{n} students notified', 'live.notifyBtn': 'Notify students',
  'live.copyLink': 'Copy link', 'live.copied': 'Link copied',
  'live.upcomingTitle': 'Upcoming classes', 'live.pastTitle': 'Finished classes', 'live.none': 'No live classes scheduled.',
  'live.goRoom': 'Go to the lesson', 'live.studentHint': 'Upcoming live classes from the courses you are enrolled in.',
  'live.emptyStudent': 'No live classes in your courses yet.', 'live.browseCourses': 'Browse courses',
  'live.noneUpcoming': 'No upcoming live classes.',
""",
"ES": """
  // v2.25 — navegación y páginas nuevas del instructor
  'n.assessments': 'Evaluaciones', 'n.live': 'En vivo',
  'ls.hint': 'Añade, edita y reordena las lecciones de cualquier curso tuyo.', 'ls.chooseCourse': 'Elige el curso',
  'ls.empty': 'Este curso todavía no tiene lecciones.', 'ls.needTitleCourse': 'Elige el curso y escribe el título.', 'ls.course': 'Curso',
  'av.hint': 'Evaluaciones y trabajos de tus cursos en un solo lugar.',
  'av.noQuizzes': 'Todavía no hay evaluaciones en tus cursos.', 'av.noAssignments': 'Todavía no hay trabajos en tus cursos.',
  // v2.25 — clases en vivo (instructor y estudiante)
  'live.pageHint': 'Programa clases en vivo (Meet/Zoom/Teams/Jitsi) y avisa a los alumnos con un clic.',
  'live.schedule': 'Programar clase en vivo', 'live.notifTitle': 'Nueva clase en vivo programada',
  'live.notified': '{n} alumnos avisados', 'live.notifyBtn': 'Avisar a los alumnos',
  'live.copyLink': 'Copiar enlace', 'live.copied': 'Enlace copiado',
  'live.upcomingTitle': 'Próximas clases', 'live.pastTitle': 'Clases terminadas', 'live.none': 'Sin clases en vivo programadas.',
  'live.goRoom': 'Ir a la lección', 'live.studentHint': 'Las próximas clases en vivo de los cursos en los que estás inscrito.',
  'live.emptyStudent': 'Todavía no hay clases en vivo en tus cursos.', 'live.browseCourses': 'Explorar cursos',
  'live.noneUpcoming': 'Sin próximas clases en vivo.',
""",
"FR": """
  // v2.25 — navigation et nouvelles pages du formateur
  'n.assessments': 'Évaluations', 'n.live': 'En direct',
  'ls.hint': 'Ajoutez, modifiez et réordonnez les leçons de vos cours.', 'ls.chooseCourse': 'Choisir le cours',
  'ls.empty': "Ce cours n'a pas encore de leçons.", 'ls.needTitleCourse': "Choisissez le cours et saisissez le titre.", 'ls.course': 'Cours',
  'av.hint': "Quiz et devoirs de vos cours en un seul endroit.",
  'av.noQuizzes': "Pas encore de quiz dans vos cours.", 'av.noAssignments': "Pas encore de devoirs dans vos cours.",
  // v2.25 — cours en direct (formateur et étudiant)
  'live.pageHint': "Planifiez des cours en direct (Meet/Zoom/Teams/Jitsi) et prévenez les élèves en un clic.",
  'live.schedule': 'Planifier un cours en direct', 'live.notifTitle': 'Nouveau cours en direct planifié',
  'live.notified': '{n} élèves prévenus', 'live.notifyBtn': 'Prévenir les élèves',
  'live.copyLink': 'Copier le lien', 'live.copied': 'Lien copié',
  'live.upcomingTitle': 'Prochains cours', 'live.pastTitle': 'Cours terminés', 'live.none': 'Aucun cours en direct planifié.',
  'live.goRoom': 'Aller à la leçon', 'live.studentHint': 'Les prochains cours en direct des cours où vous êtes inscrit.',
  'live.emptyStudent': "Pas encore de cours en direct dans vos cours.", 'live.browseCourses': 'Explorer les cours',
  'live.noneUpcoming': 'Aucun cours en direct à venir.',
""",
"DE": """
  // v2.25 — Navigation und neue Trainer-Seiten
  'n.assessments': 'Bewertungen', 'n.live': 'Live',
  'ls.hint': 'Lektionen in deinen Kursen hinzufügen, bearbeiten und umordnen.', 'ls.chooseCourse': 'Kurs wählen',
  'ls.empty': 'Dieser Kurs hat noch keine Lektionen.', 'ls.needTitleCourse': 'Kurs wählen und Titel eingeben.', 'ls.course': 'Kurs',
  'av.hint': 'Quiz und Aufgaben deiner Kurse an einem Ort.',
  'av.noQuizzes': 'Noch keine Quiz in deinen Kursen.', 'av.noAssignments': 'Noch keine Aufgaben in deinen Kursen.',
  // v2.25 — Live-Unterricht (Trainer und Schüler)
  'live.pageHint': 'Live-Stunden planen (Meet/Zoom/Teams/Jitsi) und Schüler mit einem Klick benachrichtigen.',
  'live.schedule': 'Live-Stunde planen', 'live.notifTitle': 'Neue Live-Stunde geplant',
  'live.notified': '{n} Schüler benachrichtigt', 'live.notifyBtn': 'Schüler benachrichtigen',
  'live.copyLink': 'Link kopieren', 'live.copied': 'Link kopiert',
  'live.upcomingTitle': 'Kommende Stunden', 'live.pastTitle': 'Beendete Stunden', 'live.none': 'Keine Live-Stunden geplant.',
  'live.goRoom': 'Zur Lektion', 'live.studentHint': 'Die kommenden Live-Stunden deiner eingeschriebenen Kurse.',
  'live.emptyStudent': 'Noch keine Live-Stunden in deinen Kursen.', 'live.browseCourses': 'Kurse entdecken',
  'live.noneUpcoming': 'Keine kommenden Live-Stunden.',
""",
"AR": """
  // v2.25 — التنقل والصفحات الجديدة للمدرب
  'n.assessments': 'التقييمات', 'n.live': 'مباشر',
  'ls.hint': 'أضف الدروس في أي من دوراتك وعدّلها وأعد ترتيبها.', 'ls.chooseCourse': 'اختر الدورة',
  'ls.empty': 'هذه الدورة لا تحتوي على دروس بعد.', 'ls.needTitleCourse': 'اختر الدورة واكتب العنوان.', 'ls.course': 'الدورة',
  'av.hint': 'الاختبارات والواجبات من دوراتك في مكان واحد.',
  'av.noQuizzes': 'لا توجد اختبارات في دوراتك بعد.', 'av.noAssignments': 'لا توجد واجبات في دوراتك بعد.',
  // v2.25 — الدروس المباشرة (المدرب والطالب)
  'live.pageHint': 'حدّد مواعيد الدروس المباشرة (Meet/Zoom/Teams/Jitsi) وأبلغ الطلاب بنقرة واحدة.',
  'live.schedule': 'جدولة درس مباشر', 'live.notifTitle': 'تم جدولة درس مباشر جديد',
  'live.notified': 'تم إشعار {n} طالباً', 'live.notifyBtn': 'إشعار الطلاب',
  'live.copyLink': 'نسخ الرابط', 'live.copied': 'تم نسخ الرابط',
  'live.upcomingTitle': 'الدروس القادمة', 'live.pastTitle': 'الدروس المنتهية', 'live.none': 'لا توجد دروس مباشرة مجدولة.',
  'live.goRoom': 'الذهاب إلى الدرس', 'live.studentHint': 'الدروس المباشرة القادمة في الدورات المسجّل بها.',
  'live.emptyStudent': 'لا توجد دروس مباشرة في دوراتك بعد.', 'live.browseCourses': 'استكشاف الدورات',
  'live.noneUpcoming': 'لا توجد دروس مباشرة قادمة.',
""",
"SW": """
  // v2.25 — urambazaji na kurasa mpya za mwalimu
  'n.assessments': 'Tathmini', 'n.live': 'Moja kwa moja',
  'ls.hint': 'Ongeza, hariri na panga upya somo katika kozi zozote zako.', 'ls.chooseCourse': 'Chagua kozi',
  'ls.empty': 'Kozi hii bado haina somo.', 'ls.needTitleCourse': 'Chagua kozi na uandike kichwa.', 'ls.course': 'Kozi',
  'av.hint': 'Maswali na kazi za kozi zako mahali pamoja.',
  'av.noQuizzes': 'Bado hakuna maswali katika kozi zako.', 'av.noAssignments': 'Bado hakuna kazi katika kozi zako.',
  // v2.25 — masomo ya moja kwa moja (mwalimu na mwanafunzi)
  'live.pageHint': 'Panga masomo ya moja kwa moja (Meet/Zoom/Teams/Jitsi) na udiriki wanafunzi kwa mbofyo mmoja.',
  'live.schedule': 'Panga somo la moja kwa moja', 'live.notifTitle': 'Somo jipya la moja kwa moja limepangwa',
  'live.notified': 'Wanafunzi {n} wamedirikiwa', 'live.notifyBtn': 'Diriki wanafunzi',
  'live.copyLink': 'Nakili kiungo', 'live.copied': 'Kiungo kimenakiliwa',
  'live.upcomingTitle': 'Masomo yanayokuja', 'live.pastTitle': 'Masomo yaliyoisha', 'live.none': 'Hakuna somo la moja kwa moja lililopangwa.',
  'live.goRoom': 'Nenda kwenye somo', 'live.studentHint': 'Masomo ya moja kwa moja yatakayofuata katika kozi ulizojiandikisha.',
  'live.emptyStudent': 'Bado hakuna masomo ya moja kwa moja katika kozi zako.', 'live.browseCourses': 'Vinjari kozi',
  'live.noneUpcoming': 'Hakuna masomo ya moja kwa moja yanayokuja.',
""",
"ZH": """
  // v2.25 — 讲师导航与新增页面
  'n.assessments': '测评', 'n.live': '直播',
  'ls.hint': '在您的任何课程中添加、编辑和重新排序课时。', 'ls.chooseCourse': '选择课程',
  'ls.empty': '该课程还没有课时。', 'ls.needTitleCourse': '请选择课程并填写标题。', 'ls.course': '课程',
  'av.hint': '您所有课程的测验和作业集中在一处。',
  'av.noQuizzes': '您的课程中还没有测验。', 'av.noAssignments': '您的课程中还没有作业。',
  // v2.25 — 直播课（讲师与学生）
  'live.pageHint': '安排直播课（Meet/Zoom/Teams/Jitsi），一键通知学生。',
  'live.schedule': '安排直播课', 'live.notifTitle': '新的直播课已安排',
  'live.notified': '已通知 {n} 名学生', 'live.notifyBtn': '通知学生',
  'live.copyLink': '复制链接', 'live.copied': '链接已复制',
  'live.upcomingTitle': '即将开始的课时', 'live.pastTitle': '已结束的课时', 'live.none': '暂无已安排的直播课。',
  'live.goRoom': '进入课时', 'live.studentHint': '您所注册课程的即将开始的直播课。',
  'live.emptyStudent': '您的课程中还没有直播课。', 'live.browseCourses': '浏览课程',
  'live.noneUpcoming': '暂无即将开始的直播课。',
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
for lang, block in BLOCKS.items():
    for m in re.finditer(r"'([a-z]+\.[A-Za-z0-9]+)':", block):
        if m.group(1) not in NEW_KEYS:
            NEW_KEYS.append(m.group(1))
print(f'{len(NEW_KEYS)} chaves novas:', ', '.join(NEW_KEYS))

for path, const, lang in TARGETS:
    src = open(path).read()
    marker = f'export const {const}: Dict = {{\n'
    assert marker in src, f'{path}: marker {const} em falta'
    start = src.index(marker)
    nxt = src.find('export const', start + len(marker))
    seg = src[start:nxt if nxt > 0 else len(src)]
    if "'n.assessments'" in seg:
        print(f'{path} [{const}]: chaves já presentes — a saltar')
        continue
    src = src.replace(marker, marker + BLOCKS[lang], 1)
    open(path, 'w').write(src)
    print(f'{path} [{const}]: +{len(NEW_KEYS)} chaves')

print('Concluído.')
