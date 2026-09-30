#!/usr/bin/env python3
# v2.69 — Lote X (2.ª geração): inserção das novas chaves i18n ×8
# 27 chaves: nf.type.* (6) + ads.format (1) + docs.search* (2) + ins.docsTip* (4)
#          + pt.playbook* (5) + rp.csv* (9)
import re, sys

BASE = '/home/z/my-project/src/lib/i18n/'

# âncora: linha 'nf.type.info' de cada bloco de idioma, por ordem
FILES = [
    ('dicts-1.ts', ['pt', 'en', 'es']),
    ('dicts-2.ts', ['fr', 'de', 'ar']),
    ('dicts-3.ts', ['sw', 'zh']),
]

K = {
'pt': """  'nf.type.digest': 'Resumo', 'nf.type.ads': 'Anúncios', 'nf.type.totp': 'Segurança', 'nf.type.profiles': 'Perfil', 'nf.type.mention': 'Menção', 'nf.type.calendar': 'Calendário',
  'ads.format': 'Formato',
  'docs.searchPh': 'Pesquisar na documentação…', 'docs.searchEmpty': 'Sem resultados. Tente outra palavra.',
  'ins.docsTipT': 'Bem-vindo ao painel do formador!', 'ins.docsTipB': 'O guia completo tem um tutorial passo-a-passo para criar o seu primeiro curso — vale a pena começar por aí.', 'ins.docsTipGo': 'Ver tutorial', 'ins.docsTipHide': 'Não mostrar novamente',
  'pt.playbook': 'Playbook (PDF)', 'pt.playbookT': 'Playbook do parceiro — boas práticas de anúncios', 'pt.playbookSub': 'Guia completo gerado da documentação oficial da plataforma', 'pt.playbookDate': 'Gerado em {d}', 'pt.playbookFoot': 'Documento gerado automaticamente da documentação da plataforma. Dúvidas? Fale com a administração.',
  'rp.csvCourse': 'Exportar alunos deste curso (CSV)', 'rp.csvStudent': 'Aluno', 'rp.csvEmail': 'E-mail', 'rp.csvEnrolled': 'Inscrito em', 'rp.csvCompleted': 'Concluído', 'rp.csvCompletedAt': 'Data de conclusão', 'rp.csvQuizzes': 'Tentativas de quiz', 'rp.csvBest': 'Melhor nota', 'rp.csvCert': 'Certificado',""",
'en': """  'nf.type.digest': 'Digest', 'nf.type.ads': 'Ads', 'nf.type.totp': 'Security', 'nf.type.profiles': 'Profile', 'nf.type.mention': 'Mention', 'nf.type.calendar': 'Calendar',
  'ads.format': 'Format',
  'docs.searchPh': 'Search the documentation…', 'docs.searchEmpty': 'No results. Try another word.',
  'ins.docsTipT': 'Welcome to the instructor dashboard!', 'ins.docsTipB': 'The full guide has a step-by-step tutorial to create your first course — a great place to start.', 'ins.docsTipGo': 'View tutorial', 'ins.docsTipHide': "Don't show again",
  'pt.playbook': 'Playbook (PDF)', 'pt.playbookT': 'Partner playbook — ads best practices', 'pt.playbookSub': 'Complete guide generated from the official platform documentation', 'pt.playbookDate': 'Generated on {d}', 'pt.playbookFoot': 'Document automatically generated from the platform documentation. Questions? Talk to the administration.',
  'rp.csvCourse': 'Export students of this course (CSV)', 'rp.csvStudent': 'Student', 'rp.csvEmail': 'Email', 'rp.csvEnrolled': 'Enrolled on', 'rp.csvCompleted': 'Completed', 'rp.csvCompletedAt': 'Completion date', 'rp.csvQuizzes': 'Quiz attempts', 'rp.csvBest': 'Best score', 'rp.csvCert': 'Certificate',""",
'es': """  'nf.type.digest': 'Resumen', 'nf.type.ads': 'Anuncios', 'nf.type.totp': 'Seguridad', 'nf.type.profiles': 'Perfil', 'nf.type.mention': 'Mención', 'nf.type.calendar': 'Calendario',
  'ads.format': 'Formato',
  'docs.searchPh': 'Buscar en la documentación…', 'docs.searchEmpty': 'Sin resultados. Prueba otra palabra.',
  'ins.docsTipT': '¡Bienvenido al panel del formador!', 'ins.docsTipB': 'La guía completa tiene un tutorial paso a paso para crear tu primer curso — empieza por ahí.', 'ins.docsTipGo': 'Ver tutorial', 'ins.docsTipHide': 'No mostrar de nuevo',
  'pt.playbook': 'Playbook (PDF)', 'pt.playbookT': 'Playbook del socio — buenas prácticas de anuncios', 'pt.playbookSub': 'Guía completa generada a partir de la documentación oficial', 'pt.playbookDate': 'Generado el {d}', 'pt.playbookFoot': 'Documento generado automáticamente de la documentación de la plataforma. ¿Dudas? Habla con la administración.',
  'rp.csvCourse': 'Exportar alumnos de este curso (CSV)', 'rp.csvStudent': 'Alumno', 'rp.csvEmail': 'Correo', 'rp.csvEnrolled': 'Inscrito el', 'rp.csvCompleted': 'Completado', 'rp.csvCompletedAt': 'Fecha de conclusión', 'rp.csvQuizzes': 'Intentos de quiz', 'rp.csvBest': 'Mejor nota', 'rp.csvCert': 'Certificado',""",
'fr': """  'nf.type.digest': 'Résumé', 'nf.type.ads': 'Publicités', 'nf.type.totp': 'Sécurité', 'nf.type.profiles': 'Profil', 'nf.type.mention': 'Mention', 'nf.type.calendar': 'Calendrier',
  'ads.format': 'Format',
  'docs.searchPh': 'Rechercher dans la documentation…', 'docs.searchEmpty': 'Aucun résultat. Essayez un autre mot.',
  'ins.docsTipT': 'Bienvenue sur le tableau de bord formateur !', 'ins.docsTipB': 'Le guide complet contient un tutoriel pas à pas pour créer votre premier cours — commencez par là.', 'ins.docsTipGo': 'Voir le tutoriel', 'ins.docsTipHide': 'Ne plus afficher',
  'pt.playbook': 'Playbook (PDF)', 'pt.playbookT': 'Playbook du partenaire — bonnes pratiques publicitaires', 'pt.playbookSub': 'Guide complet généré à partir de la documentation officielle', 'pt.playbookDate': 'Généré le {d}', 'pt.playbookFoot': 'Document généré automatiquement à partir de la documentation de la plateforme. Des questions ? Contactez l\\'administration.',
  'rp.csvCourse': 'Exporter les élèves de ce cours (CSV)', 'rp.csvStudent': 'Élève', 'rp.csvEmail': 'E-mail', 'rp.csvEnrolled': 'Inscrit le', 'rp.csvCompleted': 'Terminé', 'rp.csvCompletedAt': 'Date de fin', 'rp.csvQuizzes': 'Tentatives de quiz', 'rp.csvBest': 'Meilleure note', 'rp.csvCert': 'Certificat',""",
'de': """  'nf.type.digest': 'Zusammenfassung', 'nf.type.ads': 'Werbung', 'nf.type.totp': 'Sicherheit', 'nf.type.profiles': 'Profil', 'nf.type.mention': 'Erwähnung', 'nf.type.calendar': 'Kalender',
  'ads.format': 'Format',
  'docs.searchPh': 'Dokumentation durchsuchen…', 'docs.searchEmpty': 'Keine Ergebnisse. Anderes Wort versuchen.',
  'ins.docsTipT': 'Willkommen im Dozenten-Dashboard!', 'ins.docsTipB': 'Der komplette Leitfaden enthält ein Schritt-für-Schritt-Tutorial für deinen ersten Kurs — ideal als Einstieg.', 'ins.docsTipGo': 'Tutorial ansehen', 'ins.docsTipHide': 'Nicht mehr anzeigen',
  'pt.playbook': 'Playbook (PDF)', 'pt.playbookT': 'Partner-Playbook — Best Practices für Werbung', 'pt.playbookSub': 'Vollständiger Leitfaden aus der offiziellen Plattform-Dokumentation', 'pt.playbookDate': 'Erstellt am {d}', 'pt.playbookFoot': 'Dokument automatisch aus der Plattform-Dokumentation generiert. Fragen? Sprich mit der Verwaltung.',
  'rp.csvCourse': 'Schüler dieses Kurses exportieren (CSV)', 'rp.csvStudent': 'Schüler', 'rp.csvEmail': 'E-Mail', 'rp.csvEnrolled': 'Eingeschrieben am', 'rp.csvCompleted': 'Abgeschlossen', 'rp.csvCompletedAt': 'Abschlussdatum', 'rp.csvQuizzes': 'Quiz-Versuche', 'rp.csvBest': 'Beste Note', 'rp.csvCert': 'Zertifikat',""",
'ar': """  'nf.type.digest': 'ملخص', 'nf.type.ads': 'إعلانات', 'nf.type.totp': 'الأمان', 'nf.type.profiles': 'الملف الشخصي', 'nf.type.mention': 'إشارة', 'nf.type.calendar': 'التقويم',
  'ads.format': 'الصيغة',
  'docs.searchPh': 'ابحث في الوثائق…', 'docs.searchEmpty': 'لا نتائج. جرّب كلمة أخرى.',
  'ins.docsTipT': 'مرحباً بك في لوحة المدرّب!', 'ins.docsTipB': 'يحتوي الدليل الكامل على شرح خطوة بخطوة لإنشاء أول دورة لك — ابدأ من هناك.', 'ins.docsTipGo': 'عرض الشرح', 'ins.docsTipHide': 'لا تظهر مجدداً',
  'pt.playbook': 'دليل الشريك (PDF)', 'pt.playbookT': 'دليل الشريك — أفضل ممارسات الإعلانات', 'pt.playbookSub': 'دليل كامل مُولَّد من وثائق المنصة الرسمية', 'pt.playbookDate': 'أُنشئ في {d}', 'pt.playbookFoot': 'وثيقة مُولَّدة تلقائياً من وثائق المنصة. لديك أسئلة؟ تحدث مع الإدارة.',
  'rp.csvCourse': 'تصدير طلاب هذه الدورة (CSV)', 'rp.csvStudent': 'الطالب', 'rp.csvEmail': 'البريد الإلكتروني', 'rp.csvEnrolled': 'تاريخ التسجيل', 'rp.csvCompleted': 'مكتمل', 'rp.csvCompletedAt': 'تاريخ الإكمال', 'rp.csvQuizzes': 'محاولات الاختبار', 'rp.csvBest': 'أفضل نتيجة', 'rp.csvCert': 'الشهادة',""",
'sw': """  'nf.type.digest': 'Muhtasari', 'nf.type.ads': 'Matangazo', 'nf.type.totp': 'Usalama', 'nf.type.profiles': 'Wasifu', 'nf.type.mention': 'Kutaja', 'nf.type.calendar': 'Kalenda',
  'ads.format': 'Muundo',
  'docs.searchPh': 'Tafuta katika nyaraka…', 'docs.searchEmpty': 'Hakuna matokeo. Jaribu neno lingine.',
  'ins.docsTipT': 'Karibu kwenye dashibodi ya mkufunzi!', 'ins.docsTipB': 'Mwongozo kamili una somo la hatua kwa hatua la kuunda kozi yako ya kwanza — anzia hapo.', 'ins.docsTipGo': 'Ona somo', 'ins.docsTipHide': 'Usionyeshe tena',
  'pt.playbook': 'Mwongozo (PDF)', 'pt.playbookT': 'Mwongozo wa mshirika — mazoezi bora ya matangazo', 'pt.playbookSub': 'Mwongozo kamili kutoka kwenye nyaraka rasmi za jukwaa', 'pt.playbookDate': 'Imetengenezwa {d}', 'pt.playbookFoot': 'Nyaraka zimetengenezwa kiotomatiki kutoka kwenye nyaraka za jukwaa. Una maswali? Wasiliana na utawala.',
  'rp.csvCourse': 'Hamisha wanafunzi wa kozi hii (CSV)', 'rp.csvStudent': 'Mwanafunzi', 'rp.csvEmail': 'Barua pepe', 'rp.csvEnrolled': 'Alijiandikisha', 'rp.csvCompleted': 'Imekamilika', 'rp.csvCompletedAt': 'Tarehe ya kukamilika', 'rp.csvQuizzes': 'Majaribio ya jaribio', 'rp.csvBest': 'Alama bora', 'rp.csvCert': 'Cheti',""",
'zh': """  'nf.type.digest': '摘要', 'nf.type.ads': '广告', 'nf.type.totp': '安全', 'nf.type.profiles': '资料', 'nf.type.mention': '提及', 'nf.type.calendar': '日历',
  'ads.format': '格式',
  'docs.searchPh': '搜索文档…', 'docs.searchEmpty': '没有结果。换个词试试。',
  'ins.docsTipT': '欢迎来到讲师面板！', 'ins.docsTipB': '完整指南中有创建第一门课程的分步教程——从这里开始最好。', 'ins.docsTipGo': '查看教程', 'ins.docsTipHide': '不再显示',
  'pt.playbook': '合作指南 (PDF)', 'pt.playbookT': '合作伙伴指南 — 广告最佳实践', 'pt.playbookSub': '由平台官方文档生成的完整指南', 'pt.playbookDate': '生成于 {d}', 'pt.playbookFoot': '本文档由平台文档自动生成。有疑问？请联系管理员。',
  'rp.csvCourse': '导出本课程学员 (CSV)', 'rp.csvStudent': '学员', 'rp.csvEmail': '电子邮箱', 'rp.csvEnrolled': '报名时间', 'rp.csvCompleted': '已完成', 'rp.csvCompletedAt': '完成日期', 'rp.csvQuizzes': '测验次数', 'rp.csvBest': '最佳成绩', 'rp.csvCert': '证书',""",
}

total = 0
for fname, langs in FILES:
    path = BASE + fname
    with open(path, encoding='utf-8') as f:
        lines = f.readlines()
    hits = [i for i, l in enumerate(lines) if "'nf.type.info':" in l]
    if len(hits) != len(langs):
        print(f'ERRO {fname}: {len(hits)} âncoras, esperava {len(langs)}'); sys.exit(1)
    # inserir de trás para a frente para não invalidar índices
    for idx, lang in zip(reversed(hits), reversed(langs)):
        block = '// v2.69 — X (2.ª geração): tipos de notificação + ads.format + pesquisa docs + playbook + CSV por curso\n' + K[lang] + '\n'
        lines.insert(idx + 1, block)
        total += 1
    with open(path, 'w', encoding='utf-8') as f:
        f.writelines(lines)
    print(f'{fname}: +{len(langs)} blocos')
print(f'Blocos inseridos: {total} (27 chaves ×8 = 216 chaves novas)')
