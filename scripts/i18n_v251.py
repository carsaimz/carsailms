#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.51 (Lote T + backlog): adiciona as 70 chaves novas ×8 línguas.
# Mapeamento (ficheiro, ocorrência) → língua (o correcto, como no v250):
#   dicts-1: 1=pt 2=en 3=es · dicts-2: 1=fr 2=de 3=ar · dicts-3: 1=sw 2=zh
# Âncoras (todas 3/3/2): gm.actCertificate, org.action, qa.instructorTitle,
#   cal.noItems, pc.request, shop.categoryPh, ad.couponAnyPath

D1 = 'src/lib/i18n/dicts-1.ts'
D2 = 'src/lib/i18n/dicts-2.ts'
D3 = 'src/lib/i18n/dicts-3.ts'
FILES = [D1, D2, D3]
LANG_OF = {
    D1: {1: 'pt', 2: 'en', 3: 'es'},
    D2: {1: 'fr', 2: 'de', 3: 'ar'},
    D3: {1: 'sw', 2: 'zh'},
}

def q(s):
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"

NEW = {
    'gm.actCertificate': [
        # gm.ptsShort — sufixo curto de pontos no pódio (B-3)
        ('gm.ptsShort', {'pt': 'pts', 'en': 'pts', 'es': 'pts', 'fr': 'pts', 'de': 'Pkt', 'ar': 'نقطة', 'sw': 'pts', 'zh': '分'}),
        # pod.* — pódio mensal por categoria (B-3)
        ('pod.title', {'pt': 'Pódio mensal por categoria', 'en': 'Monthly category podium', 'es': 'Podio mensual por categoría', 'fr': 'Podium mensuel par catégorie', 'de': 'Monatliches Kategorie-Podest', 'ar': 'منصة الفئات الشهرية', 'sw': 'Jukwaa la mwezi kwa kategoria', 'zh': '月度分类领奖台'}),
        ('pod.hint', {'pt': 'Top 3 de cada categoria de cursos no último mês fechado (aulas concluídas ×10 + certificados ×100).', 'en': 'Top 3 of each course category for the last closed month (completed lessons ×10 + certificates ×100).', 'es': 'Top 3 de cada categoría de cursos en el último mes cerrado (lecciones completadas ×10 + certificados ×100).', 'fr': 'Top 3 de chaque catégorie de cours pour le dernier mois clôturé (leçons terminées ×10 + certificats ×100).', 'de': 'Top 3 jeder Kurskategorie im letzten abgeschlossenen Monat (abgeschlossene Lektionen ×10 + Zertifikate ×100).', 'ar': 'أفضل 3 في كل فئة من الدورات في آخر شهر مغلق (الدروس المكتملة ×10 + الشهادات ×100).', 'sw': 'Top 3 ya kila kategoria ya kozi katika mwezi uliopita uliofungwa (masomo yaliyokamilika ×10 + vyeti ×100).', 'zh': '上个已结算月份各课程类别的 Top 3（完成课时 ×10 + 证书 ×100）。'}),
        ('pod.closeMonthBtn', {'pt': 'Fechar mês anterior', 'en': 'Close previous month', 'es': 'Cerrar el mes anterior', 'fr': 'Clôturer le mois précédent', 'de': 'Vormonat abschließen', 'ar': 'إغلاق الشهر السابق', 'sw': 'Funga mwezi uliopita', 'zh': '结算上月'}),
        ('pod.alreadyClosed', {'pt': 'O mês anterior já estava fechado', 'en': 'Previous month was already closed', 'es': 'El mes anterior ya estaba cerrado', 'fr': 'Le mois précédent était déjà clôturé', 'de': 'Der Vormonat war bereits abgeschlossen', 'ar': 'الشهر السابق كان مغلقاً بالفعل', 'sw': 'Mwezi uliopita ulishafungwa', 'zh': '上月已结算过'}),
        ('pod.closedToast', {'pt': 'Pódio fechado', 'en': 'Podium closed', 'es': 'Podio cerrado', 'fr': 'Podium clôturé', 'de': 'Podest abgeschlossen', 'ar': 'تم إغلاق المنصة', 'sw': 'Jukwaa limefungwa', 'zh': '领奖台已结算'}),
    ],
    'org.action': [
        # orgAcc.* — sub-contas institucionais por turma (B-1)
        ('orgAcc.title', {'pt': 'Contas de estudantes', 'en': 'Student accounts', 'es': 'Cuentas de estudiantes', 'fr': 'Comptes étudiants', 'de': 'Studentenkonten', 'ar': 'حسابات الطلاب', 'sw': 'Akaunti za wanafunzi', 'zh': '学生账户'}),
        ('orgAcc.sub', {'pt': 'Cria e gere contas de estudante para as tuas turmas (continuação das inscrições em lote).', 'en': 'Create and manage student accounts for your classes (continuation of bulk enrolment).', 'es': 'Crea y gestiona cuentas de estudiantes para tus clases (continuación de las inscripciones en lote).', 'fr': 'Crée et gère des comptes étudiants pour tes classes (suite des inscriptions en masse).', 'de': 'Erstelle und verwalte Studentenkonten für deine Klassen (Fortsetzung der Masseneinschreibung).', 'ar': 'أنشئ وأدر حسابات الطلاب لفصولك (استكمال للتسجيل الجماعي).', 'sw': 'Unda na udhibiti akaunti za wanafunzi kwa madarasa yako (endelezo ya usajili wa wingi).', 'zh': '为你的班级创建和管理学生账户（批量注册的延续）。'}),
        ('orgAcc.new', {'pt': 'Nova conta', 'en': 'New account', 'es': 'Nueva cuenta', 'fr': 'Nouveau compte', 'de': 'Neues Konto', 'ar': 'حساب جديد', 'sw': 'Akaunti mpya', 'zh': '新账户'}),
        ('orgAcc.single', {'pt': 'Individual', 'en': 'Single', 'es': 'Individual', 'fr': 'Individuelle', 'de': 'Einzeln', 'ar': 'فردي', 'sw': 'Moja moja', 'zh': '单个'}),
        ('orgAcc.bulk', {'pt': 'Em lote', 'en': 'Bulk', 'es': 'En lote', 'fr': 'En lot', 'de': 'Stapelweise', 'ar': 'بالجملة', 'sw': 'Kwa wingi', 'zh': '批量'}),
        ('orgAcc.allCohorts', {'pt': 'Todas as turmas', 'en': 'All cohorts', 'es': 'Todas las clases', 'fr': 'Toutes les classes', 'de': 'Alle Klassen', 'ar': 'جميع الفصول', 'sw': 'Madarasa yote', 'zh': '全部班级'}),
        ('orgAcc.noCohort', {'pt': 'Sem turma', 'en': 'No cohort', 'es': 'Sin clase', 'fr': 'Sans classe', 'de': 'Ohne Klasse', 'ar': 'بدون فصل', 'sw': 'Bila darasa', 'zh': '无班级'}),
        ('orgAcc.cohort', {'pt': 'Turma', 'en': 'Cohort', 'es': 'Clase', 'fr': 'Classe', 'de': 'Klasse', 'ar': 'الفصل', 'sw': 'Darasa', 'zh': '班级'}),
        ('orgAcc.cohortPh', {'pt': 'Ex.: Turma A 2026', 'en': 'e.g. Cohort A 2026', 'es': 'ej.: Clase A 2026', 'fr': 'ex. : Classe A 2026', 'de': 'z. B. Klasse A 2026', 'ar': 'مثال: الفصل أ 2026', 'sw': 'mf. Darasa A 2026', 'zh': '例如：A 班 2026'}),
        ('orgAcc.active', {'pt': 'Activa', 'en': 'Active', 'es': 'Activa', 'fr': 'Active', 'de': 'Aktiv', 'ar': 'نشط', 'sw': 'Hai', 'zh': '活跃'}),
        ('orgAcc.suspended', {'pt': 'Suspensa', 'en': 'Suspended', 'es': 'Suspendida', 'fr': 'Suspendue', 'de': 'Gesperrt', 'ar': 'موقوف', 'sw': 'Imesimamishwa', 'zh': '已停用'}),
        ('orgAcc.suspend', {'pt': 'Suspender', 'en': 'Suspend', 'es': 'Suspender', 'fr': 'Suspendre', 'de': 'Sperren', 'ar': 'إيقاف', 'sw': 'Simamisha', 'zh': '停用'}),
        ('orgAcc.activate', {'pt': 'Activar', 'en': 'Activate', 'es': 'Activar', 'fr': 'Activer', 'de': 'Aktivieren', 'ar': 'تنشيط', 'sw': 'Amsha', 'zh': '启用'}),
        ('orgAcc.resend', {'pt': 'Reenviar convite', 'en': 'Resend invite', 'es': 'Reenviar invitación', 'fr': 'Renvoyer l\'invitation', 'de': 'Einladung erneut senden', 'ar': 'إعادة إرسال الدعوة', 'sw': 'Tuma mwaliko tena', 'zh': '重发邀请'}),
        ('orgAcc.results', {'pt': 'Resultados da criação', 'en': 'Creation results', 'es': 'Resultados de la creación', 'fr': 'Résultats de la création', 'de': 'Ergebnisse der Erstellung', 'ar': 'نتائج الإنشاء', 'sw': 'Matokeo ya uundaji', 'zh': '创建结果'}),
        ('orgAcc.rCreated', {'pt': 'Criada', 'en': 'Created', 'es': 'Creada', 'fr': 'Créée', 'de': 'Erstellt', 'ar': 'تم الإنشاء', 'sw': 'Imeundwa', 'zh': '已创建'}),
        ('orgAcc.rMember', {'pt': 'Já é membro', 'en': 'Already a member', 'es': 'Ya es miembro', 'fr': 'Déjà membre', 'de': 'Bereits Mitglied', 'ar': 'عضو بالفعل', 'sw': 'Tayari ni mwanachama', 'zh': '已是成员'}),
        ('orgAcc.rFailed', {'pt': 'Falhou', 'en': 'Failed', 'es': 'Falló', 'fr': 'Échec', 'de': 'Fehlgeschlagen', 'ar': 'فشل', 'sw': 'Imeshindikana', 'zh': '失败'}),
        ('orgAcc.createBtn', {'pt': 'Criar conta(s)', 'en': 'Create account(s)', 'es': 'Crear cuenta(s)', 'fr': 'Créer le(s) compte(s)', 'de': 'Konten erstellen', 'ar': 'إنشاء الحساب(ات)', 'sw': 'Unda akaunti', 'zh': '创建账户'}),
        ('orgAcc.tempPass', {'pt': 'Palavra-passe temporária', 'en': 'Temporary password', 'es': 'Contraseña temporal', 'fr': 'Mot de passe temporaire', 'de': 'Temporäres Passwort', 'ar': 'كلمة مرور مؤقتة', 'sw': 'Nenosiri la muda', 'zh': '临时密码'}),
        ('orgAcc.copyLink', {'pt': 'Copiar link', 'en': 'Copy link', 'es': 'Copiar enlace', 'fr': 'Copier le lien', 'de': 'Link kopieren', 'ar': 'نسخ الرابط', 'sw': 'Nakili kiungo', 'zh': '复制链接'}),
        ('orgAcc.createdToast', {'pt': 'Contas de estudante criadas', 'en': 'Student accounts created', 'es': 'Cuentas de estudiantes creadas', 'fr': 'Comptes étudiants créés', 'de': 'Studentenkonten erstellt', 'ar': 'تم إنشاء حسابات الطلاب', 'sw': 'Akaunti za wanafunzi zimeundwa', 'zh': '学生账户已创建'}),
    ],
    'qa.instructorTitle': [
        # qa.suggest* — sugestão de resposta do CarsaiBot (B-5)
        ('qa.suggest', {'pt': 'Sugerir resposta', 'en': 'Suggest answer', 'es': 'Sugerir respuesta', 'fr': 'Suggérer une réponse', 'de': 'Antwort vorschlagen', 'ar': 'اقترح إجابة', 'sw': 'Pendekeza jibu', 'zh': '建议回答'}),
        ('qa.suggestTitle', {'pt': 'O CarsaiBot sugere uma resposta a partir dos materiais do curso', 'en': 'CarsaiBot suggests an answer from the course materials', 'es': 'CarsaiBot sugiere una respuesta a partir de los materiales del curso', 'fr': 'CarsaiBot suggère une réponse à partir des matériaux du cours', 'de': 'CarsaiBot schlägt eine Antwort aus den Kursmaterialien vor', 'ar': 'يقترح CarsaiBot إجابة من مواد الدورة', 'sw': 'CarsaiBot inapendekeza jibu kutoka kwa vifaa vya kozi', 'zh': 'CarsaiBot 根据课程材料建议回答'}),
        ('qa.suggestOk', {'pt': 'Sugestão inserida no campo de resposta', 'en': 'Suggestion placed in the answer field', 'es': 'Sugerencia insertada en el campo de respuesta', 'fr': 'Suggestion insérée dans le champ de réponse', 'de': 'Vorschlag in das Antwortfeld eingefügt', 'ar': 'تم إدراج الاقتراح في حقل الإجابة', 'sw': 'Pendekezo limeingizwa kwenye sehemu ya jibu', 'zh': '建议已填入回答框'}),
        ('qa.suggestFromMaterial', {'pt': 'Sugestão gerada a partir dos materiais do curso', 'en': 'Suggestion generated from course materials', 'es': 'Sugerencia generada a partir de los materiales del curso', 'fr': 'Suggestion générée à partir des matériaux du cours', 'de': 'Vorschlag aus den Kursmaterialien erzeugt', 'ar': 'اقتراح مولَّد من مواد الدورة', 'sw': 'Pendekezo limetengenezwa kutoka kwa vifaa vya kozi', 'zh': '已根据课程材料生成建议'}),
    ],
    'cal.noItems': [
        # qaMod.* — moderação de dúvidas (T-2)
        ('qaMod.title', {'pt': 'Moderação de dúvidas', 'en': 'Q&A moderation', 'es': 'Moderación de dudas', 'fr': 'Modération des questions', 'de': 'Fragen-Moderation', 'ar': 'إدارة الأسئلة', 'sw': 'Usimamizi wa maswali', 'zh': '问答管理'}),
        ('qaMod.desc', {'pt': 'Vê, oculta ou apaga dúvidas de todas as aulas da plataforma.', 'en': 'View, hide or delete questions from all lessons on the platform.', 'es': 'Ve, oculta o elimina dudas de todas las lecciones de la plataforma.', 'fr': 'Vois, masque ou supprime les questions de toutes les leçons de la plateforme.', 'de': 'Fragen aus allen Lektionen der Plattform ansehen, ausblenden oder löschen.', 'ar': 'اعرض أو أخفِ أو احذف الأسئلة من جميع دروس المنصة.', 'sw': 'Tazama, ficha au ufute maswali ya masomo yote ya jukwaa.', 'zh': '查看、隐藏或删除平台所有课时的提问。'}),
        ('qaMod.all', {'pt': 'Todas', 'en': 'All', 'es': 'Todas', 'fr': 'Toutes', 'de': 'Alle', 'ar': 'الكل', 'sw': 'Zote', 'zh': '全部'}),
        ('qaMod.unanswered', {'pt': 'Sem resposta', 'en': 'Unanswered', 'es': 'Sin respuesta', 'fr': 'Sans réponse', 'de': 'Unbeantwortet', 'ar': 'بلا إجابة', 'sw': 'Haijajibiwa', 'zh': '未回答'}),
        ('qaMod.answered', {'pt': 'Respondidas', 'en': 'Answered', 'es': 'Respondidas', 'fr': 'Répondues', 'de': 'Beantwortet', 'ar': 'تمت الإجابة', 'sw': 'Zimejibiwa', 'zh': '已回答'}),
        ('qaMod.hidden', {'pt': 'Ocultas', 'en': 'Hidden', 'es': 'Ocultas', 'fr': 'Masquées', 'de': 'Ausgeblendet', 'ar': 'مخفية', 'sw': 'Zilizofichwa', 'zh': '已隐藏'}),
        ('qaMod.hide', {'pt': 'Ocultar', 'en': 'Hide', 'es': 'Ocultar', 'fr': 'Masquer', 'de': 'Ausblenden', 'ar': 'إخفاء', 'sw': 'Ficha', 'zh': '隐藏'}),
        ('qaMod.show', {'pt': 'Mostrar', 'en': 'Show', 'es': 'Mostrar', 'fr': 'Afficher', 'de': 'Einblenden', 'ar': 'إظهار', 'sw': 'Onyesha', 'zh': '显示'}),
        ('qaMod.searchPh', {'pt': 'Procurar dúvida, aluno, curso ou aula…', 'en': 'Search question, student, course or lesson…', 'es': 'Buscar duda, estudiante, curso o lección…', 'fr': 'Chercher question, élève, cours ou leçon…', 'de': 'Frage, Schüler, Kurs oder Lektion suchen…', 'ar': 'ابحث عن سؤال أو طالب أو دورة أو درس…', 'sw': 'Tafuta swali, mwanafunzi, kozi au somo…', 'zh': '搜索问题、学生、课程或课时…'}),
        ('qaMod.noData', {'pt': 'Sem dúvidas por agora.', 'en': 'No questions for now.', 'es': 'Sin dudas por ahora.', 'fr': 'Aucune question pour l\'instant.', 'de': 'Zurzeit keine Fragen.', 'ar': 'لا أسئلة حالياً.', 'sw': 'Hakuna maswali kwa sasa.', 'zh': '暂无提问。'}),
        ('qaMod.confirmDelete', {'pt': 'Apagar esta dúvida definitivamente?', 'en': 'Delete this question permanently?', 'es': '¿Eliminar esta duda definitivamente?', 'fr': 'Supprimer définitivement cette question ?', 'de': 'Diese Frage endgültig löschen?', 'ar': 'حذف هذا السؤال نهائياً؟', 'sw': 'Ufute swali hili kabisa?', 'zh': '永久删除此提问？'}),
        ('qaMod.confirmBulk', {'pt': 'Apagar {n} dúvidas definitivamente?', 'en': 'Delete {n} questions permanently?', 'es': '¿Eliminar {n} dudas definitivamente?', 'fr': 'Supprimer définitivement {n} questions ?', 'de': '{n} Fragen endgültig löschen?', 'ar': 'حذف {n} من الأسئلة نهائياً؟', 'sw': 'Ufute maswali {n} kabisa?', 'zh': '永久删除 {n} 条提问？'}),
        ('qaMod.deleteSelected', {'pt': 'Apagar selecionadas', 'en': 'Delete selected', 'es': 'Eliminar seleccionadas', 'fr': 'Supprimer la sélection', 'de': 'Auswahl löschen', 'ar': 'حذف المحدد', 'sw': 'Futa zilizochaguliwa', 'zh': '删除所选'}),
        ('qaMod.hiddenToast', {'pt': 'Dúvida oculta', 'en': 'Question hidden', 'es': 'Duda oculta', 'fr': 'Question masquée', 'de': 'Frage ausgeblendet', 'ar': 'تم إخفاء السؤال', 'sw': 'Swali limefichwa', 'zh': '提问已隐藏'}),
        ('qaMod.shownToast', {'pt': 'Dúvida visível outra vez', 'en': 'Question visible again', 'es': 'Duda visible de nuevo', 'fr': 'Question à nouveau visible', 'de': 'Frage wieder sichtbar', 'ar': 'السؤال مرئي مجدداً', 'sw': 'Swali limeonekana tena', 'zh': '提问已重新显示'}),
        ('qaMod.deletedToast', {'pt': 'Dúvidas apagadas', 'en': 'Questions deleted', 'es': 'Dudas eliminadas', 'fr': 'Questions supprimées', 'de': 'Fragen gelöscht', 'ar': 'تم حذف الأسئلة', 'sw': 'Maswali yamefutwa', 'zh': '提问已删除'}),
        ('qaMod.delete', {'pt': 'Apagar', 'en': 'Delete', 'es': 'Eliminar', 'fr': 'Supprimer', 'de': 'Löschen', 'ar': 'حذف', 'sw': 'Futa', 'zh': '删除'}),
    ],
    'pc.request': [
        # pc.print* — página de impressão/PDF do certificado de trilha (T-3)
        ('pc.printNotFound', {'pt': 'Certificado não encontrado', 'en': 'Certificate not found', 'es': 'Certificado no encontrado', 'fr': 'Certificat introuvable', 'de': 'Zertifikat nicht gefunden', 'ar': 'الشهادة غير موجودة', 'sw': 'Cheti hakipatikani', 'zh': '未找到证书'}),
        ('pc.printSubtitle', {'pt': 'Certificado de conclusão de trilha', 'en': 'Learning path completion certificate', 'es': 'Certificado de finalización de ruta', 'fr': 'Certificat de fin de parcours', 'de': 'Lernpfad-Abschlusszertifikat', 'ar': 'شهادة إتمام المسار التعليمي', 'sw': 'Cheti cha kumaliza njia ya kujifunza', 'zh': '学习路径结业证书'}),
        ('pc.printAwardedTo', {'pt': 'Concede-se a', 'en': 'Awarded to', 'es': 'Otorgado a', 'fr': 'Décerné à', 'de': 'Verliehen an', 'ar': 'مُنح إلى', 'sw': 'Imetunukiwa kwa', 'zh': '授予'}),
        ('pc.printBody', {'pt': 'pela conclusão de todas as aulas da trilha de aprendizagem, com conclusão verificada pela plataforma.', 'en': 'for completing all lessons of the learning path, with completion verified by the platform.', 'es': 'por completar todas las lecciones de la ruta de aprendizaje, con finalización verificada por la plataforma.', 'fr': 'pour avoir terminé toutes les leçons du parcours d\'apprentissage, l\'achèvement étant vérifié par la plateforme.', 'de': 'für den Abschluss aller Lektionen des Lernpfads. Die Echtheit wird von der Plattform bestätigt.', 'ar': 'لإتمام جميع دروس المسار التعليمي، مع تحقق المنصة من صحة الإتمام.', 'sw': 'kwa kukamilisha masomo yote ya njia ya kujifunza, ukamilifu umethibitishwa na jukwaa.', 'zh': '因完成学习路径的全部课时，完成情况已经平台验证。'}),
        ('pc.printIssued', {'pt': 'Emitido em', 'en': 'Issued on', 'es': 'Emitido el', 'fr': 'Délivré le', 'de': 'Ausgestellt am', 'ar': 'تاريخ الإصدار', 'sw': 'Imetolewa', 'zh': '颁发日期'}),
        ('pc.printSerial', {'pt': 'Serial', 'en': 'Serial', 'es': 'Serial', 'fr': 'N° de série', 'de': 'Seriennummer', 'ar': 'الرقم التسلسلي', 'sw': 'Nambari ya mfululizo', 'zh': '序列号'}),
        ('pc.printVerifyHint', {'pt': 'Verifica a autenticidade em carsailms.vercel.app/verify/<serial>', 'en': 'Verify authenticity at carsailms.vercel.app/verify/<serial>', 'es': 'Verifica la autenticidad en carsailms.vercel.app/verify/<serial>', 'fr': 'Vérifie l\'authenticité sur carsailms.vercel.app/verify/<serial>', 'de': 'Echtheit prüfbar unter carsailms.vercel.app/verify/<serial>', 'ar': 'يمكن التحقق من الأصالة على carsailms.vercel.app/verify/<serial>', 'sw': 'Thibitisha uhalali kwa carsailms.vercel.app/verify/<serial>', 'zh': '可在 carsailms.vercel.app/verify/<serial> 验证真伪'}),
        ('pc.downloadPdf', {'pt': 'Descarregar PDF', 'en': 'Download PDF', 'es': 'Descargar PDF', 'fr': 'Télécharger le PDF', 'de': 'PDF herunterladen', 'ar': 'تنزيل PDF', 'sw': 'Pakua PDF', 'zh': '下载 PDF'}),
    ],
    'shop.categoryPh': [
        # shop.* — inventário/stock e coleções sazonais (B-2)
        ('shop.collection', {'pt': 'Coleção', 'en': 'Collection', 'es': 'Colección', 'fr': 'Collection', 'de': 'Kollektion', 'ar': 'المجموعة', 'sw': 'Mkusanyiko', 'zh': '系列'}),
        ('shop.collectionPh', {'pt': 'Ex.: Natal 2026', 'en': 'e.g. Christmas 2026', 'es': 'ej.: Navidad 2026', 'fr': 'ex. : Noël 2026', 'de': 'z. B. Weihnachten 2026', 'ar': 'مثال: عيد الميلاد 2026', 'sw': 'mf. Krismasi 2026', 'zh': '例如：2026 圣诞'}),
        ('shop.left', {'pt': 'restantes', 'en': 'left', 'es': 'restantes', 'fr': 'restants', 'de': 'übrig', 'ar': 'متبقية', 'sw': 'zilizobaki', 'zh': '件剩余'}),
        ('shop.limitedUntil', {'pt': 'Até', 'en': 'Until', 'es': 'Hasta', 'fr': 'Jusqu\'au', 'de': 'Bis', 'ar': 'حتى', 'sw': 'Hadi', 'zh': '截止'}),
        ('shop.seasonOver', {'pt': 'Temporada terminada', 'en': 'Season over', 'es': 'Temporada terminada', 'fr': 'Saison terminée', 'de': 'Saison vorbei', 'ar': 'انتهى الموسم', 'sw': 'Msimu umeisha', 'zh': '季节已结束'}),
        ('shop.soldOut', {'pt': 'Esgotado', 'en': 'Sold out', 'es': 'Agotado', 'fr': 'Épuisé', 'de': 'Ausverkauft', 'ar': 'نفدت الكمية', 'sw': 'Imeisha', 'zh': '已售罄'}),
        ('shop.stock', {'pt': 'Stock', 'en': 'Stock', 'es': 'Stock', 'fr': 'Stock', 'de': 'Lagerbestand', 'ar': 'المخزون', 'sw': 'Akiba', 'zh': '库存'}),
        ('shop.stockHint', {'pt': 'Stock vazio = ilimitado. Com prazo ou stock limitado, o item sai da loja quando acaba.', 'en': 'Empty stock = unlimited. With a deadline or limited stock, the item leaves the shop when it runs out.', 'es': 'Stock vacío = ilimitado. Con plazo o stock limitado, el artículo sale de la tienda cuando se agota.', 'fr': 'Stock vide = illimité. Avec une échéance ou un stock limité, l\'article quitte la boutique une fois épuisé.', 'de': 'Leerer Lagerbestand = unbegrenzt. Mit Frist oder begrenztem Bestand verschwindet der Artikel aus dem Shop, wenn er aufgebraucht ist.', 'ar': 'المخزون الفارغ = غير محدود. مع موعد نهائي أو مخزون محدود، يخرج العنصر من المتجر عند نفاد الكمية.', 'sw': 'Akiba wazi = isiyo na kikomo. Kwa muda au akiba iliyopimwa, kipengele kitatoka dukani kinapomalizika.', 'zh': '留空库存 = 不限量。设定截止日期或限量库存后，售罄即下架。'}),
    ],
    'ad.couponAnyPath': [
        # ad.* — botões manuais dos crons (T-4/T-5)
        ('ad.cronReminders', {'pt': 'Correr lembretes do calendário agora', 'en': 'Run calendar reminders now', 'es': 'Ejecutar recordatorios del calendario ahora', 'fr': 'Lancer les rappels du calendrier maintenant', 'de': 'Kalender-Erinnerungen jetzt ausführen', 'ar': 'تشغيل تذكيرات التقويم الآن', 'sw': 'Endesha vikumbusho ya kalenda sasa', 'zh': '立即运行日历提醒'}),
        ('ad.cronRemindersOk', {'pt': 'Lembretes: {r} destinatários · {c} notificações · {p} push', 'en': 'Reminders: {r} recipients · {c} notifications · {p} push', 'es': 'Recordatorios: {r} destinatarios · {c} notificaciones · {p} push', 'fr': 'Rappels : {r} destinataires · {c} notifications · {p} push', 'de': 'Erinnerungen: {r} Empfänger · {c} Benachrichtigungen · {p} Push', 'ar': 'التذكيرات: {r} مستلمين · {c} إشعارات · {p} إشعارات فورية', 'sw': 'Vikumbusho: {r} wapokeaji · {c} arifa · {p} push', 'zh': '提醒：{r} 名接收者 · {c} 条通知 · {p} 条推送'}),
        ('ad.digestNow', {'pt': 'Gerar e enviar o digest semanal agora', 'en': 'Generate and send the weekly digest now', 'es': 'Generar y enviar el resumen semanal ahora', 'fr': 'Générer et envoyer le résumé hebdomadaire maintenant', 'de': 'Wochenübersicht jetzt erstellen und senden', 'ar': 'إنشاء وإرسال الملخص الأسبوعي الآن', 'sw': 'Tengeneza na tuma muhtasari wa wiki sasa', 'zh': '立即生成并发送每周摘要'}),
        ('ad.digestOk', {'pt': 'Digest semanal: {n} notificações · {e} e-mails', 'en': 'Weekly digest: {n} notifications · {e} emails', 'es': 'Resumen semanal: {n} notificaciones · {e} correos', 'fr': 'Résumé hebdomadaire : {n} notifications · {e} e-mails', 'de': 'Wochenübersicht: {n} Benachrichtigungen · {e} E-Mails', 'ar': 'الملخص الأسبوعي: {n} إشعارات · {e} رسائل بريد', 'sw': 'Muhtasari wa wiki: {n} arifa · {e} barua pepe', 'zh': '每周摘要：{n} 条通知 · {e} 封邮件'}),
        ('ad.digestNoSmtp', {'pt': 'Digest entregue como notificação interna — SMTP não configurado, e-mails não enviados', 'en': 'Digest delivered as in-app notification — SMTP not configured, emails not sent', 'es': 'Resumen entregado como notificación interna — SMTP no configurado, correos no enviados', 'fr': 'Résumé livré comme notification interne — SMTP non configuré, e-mails non envoyés', 'de': 'Übersicht als In-App-Benachrichtigung zugestellt — SMTP nicht konfiguriert, E-Mails nicht gesendet', 'ar': 'تم تسليم الملخص كإشعار داخلي — SMTP غير مكون، لم تُرسل رسائل البريد', 'sw': 'Muhtasari umefikishwa kama arifa ya ndani — SMTP haijasanidiwa, barua pepe hazikutumwa', 'zh': '摘要已作为应用内通知送达 — 未配置 SMTP，邮件未发送'}),
    ],
}

def insert_after(path, anchor_key, pairs):
    """Insere os pares numa linha nova após CADA ocorrência da âncora, com a
    língua certa para (ficheiro, ocorrência) segundo LANG_OF."""
    src = open(path, encoding='utf-8').read()
    anchor = f"'{anchor_key}'"
    occ = 0
    out = src
    idx = 0
    while True:
        pos = out.find(anchor, idx)
        if pos == -1:
            break
        occ += 1
        line_end = out.find('\n', pos)
        if line_end == -1:
            line_end = len(out)
        lang = LANG_OF[path].get(occ)
        if lang:
            chunk = ', '.join(f"{q(k)}: {q(tr[lang])}" for k, tr in pairs)
            ins = '\n  ' + chunk + ','
            out = out[:line_end] + ins + out[line_end:]
            idx = line_end + len(ins)
        else:
            idx = line_end
    open(path, 'w', encoding='utf-8').write(out)
    return occ

print('=== v2.51: inserção das 70 chaves ×8 línguas ===')
for anchor, pairs in NEW.items():
    counts = []
    for f in FILES:
        n = insert_after(f, anchor, pairs)
        counts.append(n)
    print(f"âncora {anchor}: inserções {counts} (esperado [3,3,2])")
