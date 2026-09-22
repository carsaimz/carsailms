#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.34: insere chaves i18n novas (ferramentas, KYC completo, instituição, parceiro)
e actualiza a terminologia (taxa em vez de comissão; 25–30%; materiais 15%)."""
import io, re, sys, pathlib
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

ROOT = pathlib.Path('/home/z/my-project')
DICTS = [ROOT / f'src/lib/i18n/dicts-{i}.ts' for i in (1, 2, 3)]
LANGS = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']

# k: [pt, en, es, fr, de, ar, sw, zh]
K = {
 # ── partilhadas novas ──
 'c.message': ['Mensagem', 'Message', 'Mensaje', 'Message', 'Nachricht', 'الرسالة', 'Ujumbe', '消息'],
 'c.price': ['Preço', 'Price', 'Precio', 'Prix', 'Preis', 'السعر', 'Bei', '价格'],
 'n.title': ['Título', 'Title', 'Título', 'Titre', 'Titel', 'العنوان', 'Kichwa', '标题'],
 'cr.free': ['Grátis', 'Free', 'Gratis', 'Gratuit', 'Kostenlos', 'مجاني', 'Bure', '免费'],
 'ls.title': ['Título da aula', 'Lesson title', 'Título de la lección', 'Titre de la leçon', 'Lektionstitel', 'عنوان الدرس', 'Kichwa cha somo', '课时标题'],
 'ls.kind': ['Tipo', 'Type', 'Tipo', 'Type', 'Typ', 'النوع', 'Aina', '类型'],
 'ls.freePreview': ['Pré-visualização', 'Free preview', 'Vista previa', 'Aperçu gratuit', 'Vorschau', 'معاينة مجانية', 'Hakiki bure', '免费预览'],
 # ── instituição (novo) ──
 'ins.logo': ['Logótipo', 'Logo', 'Logotipo', 'Logo', 'Logo', 'الشعار', 'Nembo', '标志'],
 'ins.remove': ['Remover', 'Remove', 'Eliminar', 'Retirer', 'Entfernen', 'إزالة', 'Ondoa', '移除'],
 'ins.role': ['Função', 'Role', 'Rol', 'Rôle', 'Rolle', 'الدور', 'Wadhifa', '角色'],
 'ins.roleInstructor': ['Formador', 'Instructor', 'Formador', 'Formateur', 'Trainer', 'مدرّب', 'Mwalimu', '讲师'],
 'ins.stPublished': ['Publicado', 'Published', 'Publicado', 'Publié', 'Veröffentlicht', 'منشور', 'Imechapishwa', '已发布'],
 'ins.stPending': ['Em análise', 'Pending', 'Pendiente', 'En attente', 'In Prüfung', 'قيد المراجعة', 'Inasubiri', '待审核'],
 'ins.stDraft': ['Rascunho', 'Draft', 'Borrador', 'Brouillon', 'Entwurf', 'مسودة', 'Rasimu', '草稿'],
 'ins.stRejected': ['Recusado', 'Rejected', 'Rechazado', 'Refusé', 'Abgelehnt', 'مرفوض', 'Imekataliwa', '已拒绝'],
 # ── KYC completo ──
 'ky.identity': ['Identidade', 'Identity', 'Identidad', 'Identité', 'Identität', 'الهوية', 'Utambulisho', '身份'],
 'ky.documents': ['Documentos', 'Documents', 'Documentos', 'Documents', 'Dokumente', 'المستندات', 'Nyaraka', '文档'],
 'ky.secIdentity': ['Documento de identidade', 'Identity document', 'Documento de identidad', "Pièce d'identité", 'Ausweis', 'وثيقة الهوية', 'Kitambulisho', '身份证件'],
 'ky.secPhoto': ['Foto tipo passe', 'Passport photo', 'Foto tipo pasaporte', "Photo d'identité", 'Passfoto', 'صورة شخصية', 'Picha ya pasipoti', '证件照'],
 'ky.secAcademic': ['Habilitações', 'Qualifications', 'Cualificaciones', 'Diplômes', 'Qualifikationen', 'المؤهلات', 'Vyetuma', '学历资质'],
 'ky.secCv': ['Currículo', 'Curriculum vitae', 'Currículum', 'CV', 'Lebenslauf', 'السيرة الذاتية', 'Wasifu', '简历'],
 'ky.idType': ['Tipo de documento', 'Document type', 'Tipo de documento', 'Type de document', 'Dokumentart', 'نوع الوثيقة', 'Aina ya kitambulisho', '证件类型'],
 'ky.idBi': ['BI (Bilhete de identidade)', 'ID card', 'DNI', "Carte d'identité", 'Personalausweis', 'بطاقة الهوية', 'Kitambulisho', '身份证'],
 'ky.idPassport': ['Passaporte', 'Passport', 'Pasaporte', 'Passeport', 'Reisepass', 'جواز السفر', 'Pasipoti', '护照'],
 'ky.idDriving': ['Carta de condução', "Driver's license", 'Licencia de conducir', 'Permis de conduire', 'Führerschein', 'رخصة القيادة', 'Leseni ya udereva', '驾驶证'],
 'ky.idOther': ['Outro documento', 'Other document', 'Otro documento', 'Autre document', 'Anderes Dokument', 'وثيقة أخرى', 'Nyaraka nyingine', '其他证件'],
 'ky.idNumber': ['Número do documento', 'Document number', 'Número del documento', 'Numéro du document', 'Dokumentnummer', 'رقم الوثيقة', 'Namba ya kitambulisho', '证件号码'],
 'ky.nationality': ['Nacionalidade', 'Nationality', 'Nacionalidad', 'Nationalité', 'Staatsangehörigkeit', 'الجنسية', 'Raia', '国籍'],
 'ky.birthDate': ['Data de nascimento', 'Date of birth', 'Fecha de nacimiento', 'Date de naissance', 'Geburtsdatum', 'تاريخ الميلاد', 'Tarehe ya kuzaliwa', '出生日期'],
 'ky.profession': ['Profissão', 'Profession', 'Profesión', 'Profession', 'Beruf', 'المهنة', 'Taaluma', '职业'],
 'ky.idFront': ['Identificação — frente', 'ID — front side', 'Identificación — anverso', "Pièce d'identité — recto", 'Ausweis — Vorderseite', 'الهوية — الوجه الأمامي', 'Kitambulisho — mbele', '证件 — 正面'],
 'ky.idBack': ['Identificação — verso', 'ID — back side', 'Identificación — reverso', "Pièce d'identité — verso", 'Ausweis — Rückseite', 'الهوية — الوجه الخلفي', 'Kitambulisho — nyuma', '证件 — 背面'],
 'ky.docCert': ['Certificado/Diploma', 'Certificate/Diploma', 'Certificado/Diploma', 'Certificat/Diplôme', 'Zertifikat/Diplom', 'الشهادة/الدبلوم', 'Cheti/Diploma', '证书/文凭'],
 'ky.cv': ['CV (currículo)', 'CV (résumé)', 'CV (currículum)', 'CV (curriculum)', 'CV (Lebenslauf)', 'السيرة الذاتية', 'CV (wasifu)', '简历'],
 'ky.photo': ['Foto tipo passe', 'Passport-type photo', 'Foto tipo pasaporte', "Photo type passeport", 'Passfoto', 'صورة نوع جواز', 'Picha ya pasipoti', '证件照片'],
 'ky.docLegacy': ['Documento antigo', 'Legacy document', 'Documento antiguo', 'Document ancien', 'Altes Dokument', 'وثيقة قديمة', 'Nyaraka ya zamani', '旧文档'],
 'ky.highestQual': ['Habilitação mais alta', 'Highest qualification', 'Cualificación más alta', 'Plus haut diplôme', 'Höchste Qualifikation', 'أعلى مؤهل', 'Vyetuma cha juu zaidi', '最高学历'],
 'ky.photoHint': ['Foto de rosto em fundo neutro (tipo passe).', 'Face photo on a neutral background (passport-style).', 'Foto de rostro en fondo neutro (tipo pasaporte).', "Photo de face sur fond neutre (type passeport).", 'Gesichtsfoto vor neutralem Hintergrund (Passfoto-Stil).', 'صورة للوجه على خلفية محايدة (نوع جواز).', 'Picha ya uso kwa mandhari wazi (aina ya pasipoti).', '中性背景的正面免冠照（证件照风格）。'],
 'ky.cvHint': ['PDF ou imagem — o admin revê inline, sem descarregamento.', 'PDF or image — the admin reviews it inline, no download needed.', 'PDF o imagen — el admin lo revisa en línea, sin descargas.', "PDF ou image — l'admin le consulte en ligne, sans téléchargement.", 'PDF oder Bild — der Admin prüft es inline, ohne Download.', 'PDF أو صورة — يراجعها المسؤول مباشرة دون تنزيل.', 'PDF au picha — msimamizi huipitia mtandaoni bila kupakua.', 'PDF 或图片 — 管理员在线审阅，无需下载。'],
 'ky.privacyNote': ['Os documentos são confidenciais: só o administrador da plataforma os vê (renderizados inline, sem zip).', 'Documents are confidential: only the platform administrator sees them (rendered inline, no zip).', 'Los documentos son confidenciales: solo el administrador los ve (en línea, sin zip).', 'Les documents sont confidentiels : seul l’administrateur les consulte (en ligne, sans zip).', 'Dokumente sind vertraulich: Nur der Administrator sieht sie (inline, ohne ZIP).', 'المستندات سرية: لا يراها إلا مسؤول المنصة (دون ملف مضغوط).', 'Nyaraka ni za siri: ni msimamizi tu huiona (mtandaoni, bila zip).', '文档保密：仅平台管理员可见（在线查看，无压缩包）。'],
 'ky.needIdFront': ['Anexa a frente do documento de identidade', 'Attach the front of your ID document', 'Adjunta el anverso del documento de identidad', "Joins le recto de ta pièce d'identité", 'Hänge die Vorderseite deines Ausweises an', 'أرفق الوجه الأمامي لوثيقة الهوية', 'Ambatanisha mbele ya kitambulisho', '请附上证件正面'],
 'ky.needPhoto': ['Anexa a foto tipo passe', 'Attach a passport-type photo', 'Adjunta una foto tipo pasaporte', "Joins une photo d'identité", 'Hänge ein Passfoto an', 'أرفق صورة نوع جواز', 'Ambatanisha picha ya pasipoti', '请附上证件照片'],
 'ky.needIdNumber': ['Indica o número do documento', 'Enter the document number', 'Indica el número del documento', 'Indique le numéro du document', 'Gib die Dokumentnummer an', 'أدخل رقم الوثيقة', 'Weka namba ya kitambulisho', '请填写证件号码'],
 'ky.reviewDocs': ['Rever documentos', 'Review documents', 'Revisar documentos', 'Examiner les documents', 'Dokumente prüfen', 'مراجعة المستندات', 'Kagua nyaraka', '审阅文档'],
 # ── área da instituição ──
 'n.orgArea': ['Área da instituição', 'Institution area', 'Área de la institución', 'Espace institution', 'Institutionsbereich', 'مساحة المؤسسة', 'Eneo la taasisi', '机构专区'],
 'org.noArea': ['Sem instituição activa', 'No active institution', 'Sin institución activa', 'Aucune institution active', 'Keine aktive Institution', 'لا توجد مؤسسة نشطة', 'Hakuna taasisi hai', '暂无启用中的机构'],
 'org.noAreaAdmin': ['Como administrador, vês todas as instituições em Admin → Instituições.', 'As an administrator you can see all institutions under Admin → Institutions.', 'Como administrador, ves todas las instituciones en Admin → Instituciones.', "En tant qu'administrateur, tu vois toutes les institutions sous Admin → Institutions.", 'Als Administrator siehst du alle Institutionen unter Admin → Institutionen.', 'بصفتك مسؤولاً، ترى كل المؤسسات في Admin → المؤسسات.', 'Kama msimamizi, unaona taasisi zote katika Admin → Taasisi.', '管理员可在 Admin → 机构 中查看所有机构。'],
 'org.noAreaHint': ['Cria a tua instituição ou pede entrada numa existente (área Formador → Instituição) — o dono tem acesso a esta área.', 'Create your institution or request to join one (Instructor area → Institution) — the owner gets access to this area.', 'Crea tu institución o pide entrar en una existente (área Formador → Institución) — el dueño tiene acceso.', "Crée ton institution ou demande à rejoindre l'une (espace Formateur → Institution) — le propriétaire y accède.", 'Erstelle deine Institution oder tritt einer bei (Trainerbereich → Institution) — der Besitzer hat Zugriff.', 'أنشئ مؤسستك أو اطلب الانضمام إلى واحدة (مساحة المدرب → المؤسسة) — المالك له صلاحية الوصول.', 'Unda taasisi yako auomba kujiunga (eneo la Mwalimu → Taasisi) — mmiliki anao ufikiaji.', '创建你的机构或申请加入现有机构（讲师区 → 机构）— 所有者拥有此区访问权限。'],
 'org.openInstitution': ['Ir à instituição', 'Go to institution', 'Ir a la institución', "Aller à l'institution", 'Zur Institution', 'الذهاب إلى المؤسسة', 'Nenda taasisi', '前往机构'],
 'org.statMembers': ['Membros activos', 'Active members', 'Miembros activos', 'Membres actifs', 'Aktive Mitglieder', 'أعضاء نشطون', 'Wanachama hai', '活跃成员'],
 'org.statCourses': ['Cursos', 'Courses', 'Cursos', 'Cours', 'Kurse', 'الدورات', 'Kozi', '课程'],
 'org.statStudents': ['Estudantes', 'Students', 'Estudiantes', 'Étudiants', 'Studenten', 'الطلاب', 'Wanafunzi', '学生'],
 'org.statRevenue': ['Receita da instituição', 'Institution revenue', 'Ingresos de la institución', "Revenus de l'institution", 'Institutionserlös', 'إيرادات المؤسسة', 'Mapato ya taasisi', '机构收入'],
 'org.pendingRequests': ['Pedidos de entrada pendentes', 'Pending join requests', 'Solicitudes pendentes', "Demandes d'adhésion en attente", 'Ausstehende Beitrittsanfragen', 'طلبات الانضمام المعلقة', 'Maombi yanayosubiri', '待处理的加入请求'],
 'org.recentEnrollments': ['Inscrições recentes', 'Recent enrollments', 'Inscripciones recientes', 'Inscriptions récentes', 'Neue Einschreibungen', 'التسجيلات الأخيرة', 'Usajili wa hivi karibuni', '最新报名'],
 'org.noneYet': ['Nada aqui por agora.', 'Nothing here yet.', 'Nada aquí por ahora.', 'Rien ici pour le moment.', 'Hier noch nichts.', 'لا شيء هنا بعد.', 'Hakuna kitu kwa sasa.', '这里暂无内容。'],
 'org.membersTitle': ['Formadores da instituição', 'Institution instructors', 'Formadores de la institución', 'Formateurs de l’institution', 'Trainer der Institution', 'مدرّبو المؤسسة', 'Walimu wa taasisi', '机构讲师'],
 'org.membersSub': ['Aprova pedidos de entrada e gere os membros.', 'Approve join requests and manage members.', 'Aprueba solicitudes y gestiona miembros.', 'Approuve les demandes et gère les membres.', 'Anfragen genehmigen und Mitglieder verwalten.', 'وافق على الطلبات وأدر الأعضاء.', 'Idhini maombi na udhibiti wanachama.', '批准加入请求并管理成员。'],
 'org.coursesTitle': ['Cursos dos membros', 'Member courses', 'Cursos de los miembros', 'Cours des membres', 'Kurse der Mitglieder', 'دورات الأعضاء', 'Kozi za wanachama', '成员课程'],
 'org.coursesSub': ['Todos os cursos publicados pelos formadores da instituição.', 'All courses published by the institution’s instructors.', 'Todos los cursos publicados por los formadores de la institución.', "Tous les cours publiés par les formateurs de l'institution.", 'Alle Kurse der Trainer der Institution.', 'جميع الدورات المنشورة من مدرّبي المؤسسة.', 'Kozi zote zilizochapishwa na walimu wa taasisi.', '机构讲师发布的所有课程。'],
 'org.lessonsTitle': ['Aulas (auditoria curricular)', 'Lessons (curriculum audit)', 'Lecciones (auditoría curricular)', 'Leçons (audit du cursus)', 'Lektionen (Curriculum-Audit)', 'الدروس (تدقيق المنهج)', 'Somo (ukaguzi wa mtaala)', '课时（课程审计）'],
 'org.lessonsSub': ['Aulas de todos os cursos dos membros — leitura.', 'Lessons across all member courses — read-only.', 'Lecciones de todos los cursos de los miembros — solo lectura.', 'Leçons de tous les cours des membres — lecture seule.', 'Lektionen aller Mitgliedskurse — schreibgeschützt.', 'دروس جميع دورات الأعضاء — للقراءة فقط.', 'Somo za kozi zote za wanachama — kusoma tu.', '所有成员课程的课时 — 只读。'],
 'org.auditsTitle': ['Auditoria de actividade', 'Activity audit', 'Auditoría de actividad', 'Audit d’activité', 'Aktivitäts-Audit', 'تدقيق النشاط', 'Ukaguzi wa shughuli', '活动审计'],
 'org.auditsSub': ['Registos de actividade dos formadores membros.', 'Activity logs of member instructors.', 'Registros de actividad de los formadores miembros.', "Journaux d'activité des formateurs membres.", 'Aktivitätsprotokolle der Mitglieds-Trainer.', 'سجلات نشاط المدرّبين الأعضاء.', 'Kumbukumbu za shughuli za walimu wanachama.', '成员讲师的活动日志。'],
 'org.action': ['Acção', 'Action', 'Acción', 'Action', 'Aktion', 'الإجراء', 'Kitendo', '操作'],
 'org.details': ['Detalhes', 'Details', 'Detalles', 'Détails', 'Details', 'التفاصيل', 'Maelezo', '详情'],
 'org.commTitle': ['Comunicação e notificações', 'Communication & notifications', 'Comunicación y notificaciones', 'Communication et notifications', 'Kommunikation & Mitteilungen', 'التواصل والإشعارات', 'Mawasiliano na arifa', '沟通与通知'],
 'org.commSub': ['Envia notificações aos membros e aos estudantes dos cursos da instituição.', 'Send notifications to members and to students of the institution’s courses.', 'Envía notificaciones a los miembros y a los estudiantes de los cursos.', 'Envoie des notifications aux membres et aux étudiants des cours.', 'Sende Mitteilungen an Mitglieder und Studierende der Kurse.', 'أرسل إشعارات إلى الأعضاء وطلاب دورات المؤسسة.', 'Tuma arifa kwa wanachama na wanafunzi wa kozi.', '向成员和机构课程的学生发送通知。'],
 'org.newMessage': ['Nova mensagem', 'New message', 'Nuevo mensaje', 'Nouveau message', 'Neue Nachricht', 'رسالة جديدة', 'Ujumbe mpya', '新消息'],
 'org.needTitleBody': ['Preenche o título e a mensagem', 'Fill in the title and message', 'Rellena el título y el mensaje', 'Renseigne le titre et le message', 'Titel und Nachricht ausfüllen', 'املأ العنوان والرسالة', 'Jaza kichwa na ujumbe', '请填写标题和消息'],
 'org.sentTo': ['Enviada a {name}', 'Sent to {name}', 'Enviado a {name}', 'Envoyé à {name}', 'An {name} gesendet', 'أُرسلت إلى {name}', 'Imetumwa kwa {name}', '已发送给 {name}'],
 'org.confirmAll': ['Enviar a {n} pessoas?', 'Send to {n} people?', '¿Enviar a {n} personas?', 'Envoyer à {n} personnes ?', 'An {n} Personen senden?', 'إرسال إلى {n} شخص؟', 'Tuma kwa watu {n}?', '发送给 {n} 人？'],
 'org.sentAll': ['Enviadas: {ok} · falhas: {fail}', 'Sent: {ok} · failed: {fail}', 'Enviados: {ok} · fallidos: {fail}', 'Envoyés : {ok} · échecs : {fail}', 'Gesendet: {ok} · fehlgeschlagen: {fail}', 'أُرسلت: {ok} · فشلت: {fail}', 'Zilizotumwa: {ok} · zilizoshindikana: {fail}', '已发送：{ok} · 失败：{fail}'],
 'org.tabMembers': ['Membros', 'Members', 'Miembros', 'Membres', 'Mitglieder', 'الأعضاء', 'Wanachama', '成员'],
 'org.tabStudents': ['Estudantes', 'Students', 'Estudiantes', 'Étudiants', 'Studenten', 'الطلاب', 'Wanafunzi', '学生'],
 'org.coursesCount': ['Cursos', 'Courses', 'Cursos', 'Cours', 'Kurse', 'الدورات', 'Kozi', '课程数'],
 'org.send': ['Enviar', 'Send', 'Enviar', 'Envoyer', 'Senden', 'إرسال', 'Tuma', '发送'],
 'org.sendAll': ['Enviar a todos', 'Send to all', 'Enviar a todos', 'Envoyer à tous', 'An alle senden', 'إرسال إلى الجميع', 'Tuma kwa wote', '发送给所有人'],
 'org.earningsTitle': ['Receitas da instituição', 'Institution earnings', 'Ingresos de la institución', "Revenus de l'institution", 'Einnahmen der Institution', 'أرباح المؤسسة', 'Mapato ya taasisi', '机构收益'],
 'org.earningsSub': ['A quota de 10% da instituição em cada inscrição paga.', 'The institution’s 10% share of each paid enrollment.', 'La cuota del 10% de la institución en cada inscripción.', "La part de 10 % de l'institution sur chaque inscription.", 'Der 10-%-Anteil der Institution pro bezahlter Einschreibung.', 'نسبة المؤسسة 10٪ من كل تسجيل مدفوع.', 'Hisа 10% ya taasisi kwa kila usajili.', '机构从每笔付费报名中获得 10% 份额。'],
 'org.settingsTitle': ['Definições da instituição', 'Institution settings', 'Ajustes de la institución', "Paramètres de l'institution", 'Einstellungen der Institution', 'إعدادات المؤسسة', 'Mipangilio ya taasisi', '机构设置'],
 'org.settingsSub': ['Nome, descrição, contactos e logótipo.', 'Name, description, contacts and logo.', 'Nombre, descripción, contactos y logotipo.', 'Nom, description, contacts et logo.', 'Name, Beschreibung, Kontakte und Logo.', 'الاسم والوصف وجهات الاتصال والشعار.', 'Jina, maelezo, mawasiliano na nembo.', '名称、描述、联系方式和标志。'],
 'org.ownerOnly': ['Apenas o dono da instituição pode alterar as definições.', 'Only the institution owner can change the settings.', 'Solo el dueño puede cambiar los ajustes.', "Seul le propriétaire peut modifier les paramètres.", 'Nur der Besitzer kann die Einstellungen ändern.', 'يمكن لمالك المؤسسة فقط تغيير الإعدادات.', 'Mmiliki tu anaweza kubadilisha mipangilio.', '仅机构所有者可以更改设置。'],
 'org.navMembers': ['Membros', 'Members', 'Miembros', 'Membres', 'Mitglieder', 'الأعضاء', 'Wanachama', '成员'],
 'org.navCourses': ['Cursos', 'Courses', 'Cursos', 'Cours', 'Kurse', 'الدورات', 'Kozi', '课程'],
 'org.navLessons': ['Aulas', 'Lessons', 'Lecciones', 'Leçons', 'Lektionen', 'الدروس', 'Masomo', '课时'],
 'org.navAudits': ['Auditoria', 'Audit', 'Auditoría', 'Audit', 'Audit', 'التدقيق', 'Ukaguzi', '审计'],
 'org.navComm': ['Comunicação', 'Communication', 'Comunicación', 'Communication', 'Kommunikation', 'التواصل', 'Mawasiliano', '沟通'],
 'org.navEarnings': ['Receitas', 'Earnings', 'Ingresos', 'Revenus', 'Einnahmen', 'الأرباح', 'Mapato', '收益'],
 'org.navSettings': ['Definições', 'Settings', 'Ajustes', 'Paramètres', 'Einstellungen', 'الإعدادات', 'Mipangilio', '设置'],
 # ── área do parceiro ──
 'n.partnerArea': ['Área do parceiro', 'Partner area', 'Área del socio', 'Espace partenaire', 'Partnerbereich', 'مساحة الشريك', 'Eneo la mshirika', '合作伙伴专区'],
 'pt.noArea': ['Sem conta de parceiro', 'No partner account', 'Sin cuenta de socio', 'Aucun compte partenaire', 'Kein Partnerkonto', 'لا يوجد حساب شريك', 'Hakuna akaunti ya mshirika', '暂无合作伙伴账号'],
 'pt.noAreaHint': ['A conta tem de ser associada a um parceiro pelo administrador (Admin → Parceiros).', 'The account must be linked to a partner by the administrator (Admin → Partners).', 'El administrador debe asociar la cuenta a un socio (Admin → Socios).', 'Le compte doit être associé à un partenaire par l’admin (Admin → Partenaires).', 'Das Konto muss vom Admin einem Partner zugeordnet werden (Admin → Partner).', 'يجب أن يربط المسؤول الحساب بشريك (المسؤول → الشركاء).', 'Msimamizi lazima aunganishe akaunti na mshirika (Admin → Washirika).', '账号需由管理员关联到合作伙伴（管理 → 合作伙伴）。'],
 'pt.planFree': ['Grátis', 'Free', 'Gratis', 'Gratuit', 'Kostenlos', 'مجاني', 'Bure', '免费版'],
 'pt.planBasic': ['Básico', 'Basic', 'Básico', 'Basique', 'Basis', 'أساسي', 'Msingi', '基础版'],
 'pt.planPremium': ['Premium', 'Premium', 'Premium', 'Premium', 'Premium', 'مميز', 'Premium', '高级版'],
 'pt.planFreeDesc': ['1 anúncio activo. Blog não incluído.', '1 active ad. Blog not included.', '1 anuncio activo. Blog no incluido.', '1 annonce active. Blog non inclus.', '1 aktive Anzeige. Blog nicht enthalten.', 'إعلان نشط واحد. المدونة غير متاحة.', 'Tangazo 1 hai. Blogu haijashumiwa.', '1 个有效广告。不含博客。'],
 'pt.planBasicDesc': ['5 anúncios activos + blog (rascunhos publicados pelo admin).', '5 active ads + blog (drafts published by the admin).', '5 anuncios activos + blog (borradores publicados por el admin).', '5 annonces actives + blog (brouillons publiés par l’admin).', '5 aktive Anzeigen + Blog (Entwürfe vom Admin veröffentlicht).', '5 إعلانات نشطة + مدونة (ينشر المسؤول المسودات).', 'Tangazo 5 hai + blogu (rasimu huchapishwa na msimamizi).', '5 个有效广告 + 博客（草稿由管理员发布）。'],
 'pt.planPremiumDesc': ['15 anúncios activos + blog + prioridade na moderação.', '15 active ads + blog + moderation priority.', '15 anuncios activos + blog + prioridad en moderación.', '15 annonces actives + blog + priorité de modération.', '15 aktive Anzeigen + Blog + Priorität bei der Moderation.', '15 إعلاناً نشطاً + مدونة + أولوية في المراجعة.', 'Tangazo 15 hai + blogu + kipaumbele katika ukaguzi.', '15 个有效广告 + 博客 + 审核优先。'],
 'pt.plansTitle': ['Planos de parceiro', 'Partner plans', 'Planes de socio', 'Formules partenaires', 'Partner-Tarife', 'خطط الشركاء', 'Vipango vya mshirika', '合作伙伴方案'],
 'pt.upgradeHint': ['Para mudar de plano, fala com o administrador da plataforma.', 'To change your plan, contact the platform administrator.', 'Para cambiar de plan, habla con el administrador.', 'Pour changer de formule, contacte l’administrateur.', 'Für einen Tarifwechsel kontaktiere den Administrator.', 'لتغيير خطتك، تواصل مع مسؤول المنصة.', 'Kubadilisha kipango, wasiliana na msimamizi.', '如需更改方案，请联系平台管理员。'],
 'pt.statActiveAds': ['Anúncios activos', 'Active ads', 'Anuncios activos', 'Annonces actives', 'Aktive Anzeigen', 'إعلانات نشطة', 'Tangazo hai', '有效广告'],
 'pt.statImpressions': ['Impressões', 'Impressions', 'Impresiones', 'Impressions', 'Impressionen', 'الظهور', 'Maonekano', '曝光量'],
 'pt.statClicks': ['Cliques', 'Clicks', 'Clics', 'Clics', 'Klicks', 'النقرات', 'Mibonyezo', '点击量'],
 'pt.statPosts': ['Posts publicados', 'Published posts', 'Posts publicados', 'Articles publiés', 'Veröffentlichte Beiträge', 'منشورات منشورة', 'Machapisho', '已发布文章'],
 'pt.adsTitle': ['Os meus anúncios', 'My ads', 'Mis anuncios', 'Mes annonces', 'Meine Anzeigen', 'إعلاناتي', 'Tangazo langu', '我的广告'],
 'pt.adsSub': ['Cria e gere os teus anúncios — o admin aprova antes de publicarem.', 'Create and manage your ads — the admin approves before they go live.', 'Crea y gestiona tus anuncios — el admin aprueba antes de publicar.', 'Crée et gère tes annonces — l’admin approuve avant publication.', 'Erstelle und verwalte deine Anzeigen — der Admin genehmigt vor Veröffentlichung.', 'أنشئ وأدر إعلاناتك — يوافق عليها المسؤول قبل النشر.', 'Unda na udhibiti matangazo — msimamizi anaidhini kwanza.', '创建并管理你的广告 — 管理员批准后才会展示。'],
 'pt.newAd': ['Novo anúncio', 'New ad', 'Nuevo anuncio', 'Nouvelle annonce', 'Neue Anzeige', 'إعلان جديد', 'Tangazo jipya', '新广告'],
 'pt.limitInfo': ['Planos: {active}/{limit} anúncios activos.', 'Plan usage: {active}/{limit} active ads.', 'Uso del plan: {active}/{limit} anuncios activos.', 'Utilisation : {active}/{limit} annonces actives.', 'Tarif: {active}/{limit} aktive Anzeigen.', 'الاستخدام: {active}/{limit} إعلان نشط.', 'Matumizi: {active}/{limit} tangazo hai.', '方案用量：{active}/{limit} 个有效广告。'],
 'pt.atLimit': ['Atingiste o limite do teu plano — desactiva um anúncio ou melhora o plano.', 'You reached your plan limit — deactivate an ad or upgrade.', 'Alcanzaste el límite de tu plan — desactiva un anuncio o mejora.', 'Limite de la formule atteinte — désactive une annonce ou change de plan.', 'Tariflimit erreicht — deaktiviere eine Anzeige oder wechsle.', 'وصلت إلى حد خطتك — أوقف إعلاناً أو قم بالترقية.', 'Umefika kikomo — zima tangazo au ongeza kipango.', '已达到方案上限 — 请停用一个广告或升级方案。'],
 'pt.noAds': ['Ainda não há anúncios — cria o primeiro.', 'No ads yet — create the first one.', 'Aún no hay anuncios — crea el primero.', 'Aucune annonce — crée la première.', 'Noch keine Anzeigen — erstelle die erste.', 'لا توجد إعلانات — أنشئ الأول.', 'Hakuna matangazo — unda la kwanza.', '暂无广告 — 创建第一个。'],
 'pt.stApproved': ['Aprovado', 'Approved', 'Aprobado', 'Approuvée', 'Genehmigt', 'مقبول', 'Imeidhinishwa', '已批准'],
 'pt.stPending': ['Em moderação', 'In moderation', 'En moderación', 'En modération', 'In Moderation', 'قيد المراجعة', 'Inakaguliwa', '审核中'],
 'pt.stRejected': ['Recusado', 'Rejected', 'Rechazado', 'Refusée', 'Abgelehnt', 'مرفوض', 'Imekataliwa', '已拒绝'],
 'pt.impressions': ['impressões', 'impressions', 'impresiones', 'impressions', 'Impressionen', 'ظهور', 'maonekano', '曝光'],
 'pt.clicks': ['cliques', 'clicks', 'clics', 'clics', 'Klicks', 'نقرة', 'mibonyezo', '点击'],
 'pt.waitApproval': ['O anúncio precisa de aprovação do admin antes de activar.', 'The ad needs admin approval before activation.', 'El anuncio necesita aprobación del admin antes de activarse.', 'L’annonce doit être approuvée avant activation.', 'Die Anzeige muss vor Aktivierung genehmigt werden.', 'يجب موافقة المسؤول قبل التفعيل.', 'Tangazo linahitaji idhini ya msimamizi kwanza.', '广告需管理员批准后才能启用。'],
 'pt.needAdFields': ['Preenche o nome e o conteúdo', 'Fill in the name and content', 'Rellena el nombre y el contenido', 'Renseigne le nom et le contenu', 'Name und Inhalt ausfüllen', 'املأ الاسم والمحتوى', 'Jaza jina na maudhui', '请填写名称和内容'],
 'pt.adCreated': ['Anúncio enviado para moderação!', 'Ad submitted for moderation!', '¡Anuncio enviado a moderación!', 'Annonce envoyée en modération !', 'Anzeige zur Moderation eingereicht!', 'أُرسل الإعلان للمراجعة!', 'Tangazo limetumwa kwa ukaguzi!', '广告已提交审核！'],
 'pt.adUpdated': ['Anúncio actualizado', 'Ad updated', 'Anuncio actualizado', 'Annonce mise à jour', 'Anzeige aktualisiert', 'تم تحديث الإعلان', 'Tangazo limesasishwa', '广告已更新'],
 'pt.adName': ['Nome do anúncio', 'Ad name', 'Nombre del anuncio', "Nom de l'annonce", 'Anzeigenname', 'اسم الإعلان', 'Jina la tangazo', '广告名称'],
 'pt.placement': ['Localização', 'Placement', 'Ubicación', 'Emplacement', 'Platzierung', 'الموضع', 'Mahali', '投放位置'],
 'pt.kind': ['Tipo', 'Type', 'Tipo', 'Type', 'Typ', 'النوع', 'Aina', '类型'],
 'pt.content': ['Conteúdo', 'Content', 'Contenido', 'Contenu', 'Inhalt', 'المحتوى', 'Maudhui', '内容'],
 'pt.linkUrl': ['Link (opcional)', 'Link (optional)', 'Enlace (opcional)', 'Lien (optionnel)', 'Link (optional)', 'الرابط (اختياري)', 'Kiungo (hiari)', '链接（可选）'],
 'pt.moderationNote': ['O anúncio entra em moderação — o administrador aprova e activa.', 'The ad goes into moderation — the administrator approves and activates it.', 'El anuncio pasa a moderación — el administrador lo aprueba y activa.', 'L’annonce passe en modération — l’administrateur l’approuve et l’active.', 'Die Anzeige wird geprüft — der Admin genehmigt und aktiviert sie.', 'يدخل الإعلان المراجعة — يوافق عليه المسؤول ويفعّله.', 'Tangazo linaenda kwa ukaguzi — msimamizi anaidhinisha na kuwasha.', '广告进入审核 — 管理员批准并启用。'],
 'pt.editAd': ['Editar anúncio', 'Edit ad', 'Editar anuncio', "Modifier l'annonce", 'Anzeige bearbeiten', 'تعديل الإعلان', 'Hariri tangazo', '编辑广告'],
 'pt.blogTitle': ['Blog do parceiro', 'Partner blog', 'Blog del socio', 'Blog du partenaire', 'Partner-Blog', 'مدونة الشريك', 'Blogu ya mshirika', '合作伙伴博客'],
 'pt.blogSub': ['Escreve artigos — o admin publica após revisão.', 'Write articles — the admin publishes after review.', 'Escribe artículos — el admin publica tras revisar.', 'Écris des articles — l’admin publie après révision.', 'Schreibe Beiträge — der Admin veröffentlicht nach Prüfung.', 'اكتب المقالات — ينشرها المسؤول بعد المراجعة.', 'Andika makala — msimamizi huchapisha baada ya kukagua.', '撰写文章 — 管理员审核后发布。'],
 'pt.newPost': ['Novo artigo', 'New post', 'Nuevo artículo', 'Nouvel article', 'Neuer Beitrag', 'مقال جديد', 'Machapisho mapya', '新文章'],
 'pt.noPosts': ['Ainda não há artigos — escreve o primeiro.', 'No posts yet — write the first one.', 'Aún no hay artículos — escribe el primero.', 'Aucun article — écris le premier.', 'Noch keine Beiträge — schreibe den ersten.', 'لا توجد مقالات — اكتب الأول.', 'Hakuna makala — andika ya kwanza.', '暂无文章 — 撰写第一篇。'],
 'pt.postPublished': ['Publicado', 'Published', 'Publicado', 'Publié', 'Veröffentlicht', 'منشور', 'Imechapishwa', '已发布'],
 'pt.postDraft': ['Em revisão', 'In review', 'En revisión', 'En révision', 'In Prüfung', 'قيد المراجعة', 'Inakaguliwa', '审核中'],
 'pt.needPostFields': ['Preenche o título e o conteúdo', 'Fill in the title and content', 'Rellena el título y el contenido', 'Renseigne le titre et le contenu', 'Titel und Inhalt ausfüllen', 'املأ العنوان والمحتوى', 'Jaza kichwa na maudhui', '请填写标题和内容'],
 'pt.postCreated': ['Artigo enviado — aguarda publicação!', 'Post submitted — awaiting publication!', '¡Artículo enviado — espera publicación!', 'Article envoyé — en attente de publication !', 'Beitrag eingereicht — wartet auf Veröffentlichung!', 'أُرسل المقال — بانتظار النشر!', 'Machapisho yametumwa — yasubiri kuchapishwa!', '文章已提交 — 等待发布！'],
 'pt.postUpdated': ['Artigo actualizado', 'Post updated', 'Artículo actualizado', 'Article mis à jour', 'Beitrag aktualisiert', 'تم تحديث المقال', 'Machapisho yamesasishwa', '文章已更新'],
 'pt.postTitle': ['Título do artigo', 'Post title', 'Título del artículo', "Titre de l'article", 'Beitragstitel', 'عنوان المقال', 'Kichwa cha makala', '文章标题'],
 'pt.postExcerpt': ['Resumo', 'Excerpt', 'Resumen', 'Extrait', 'Auszug', 'المقتطف', 'Muhtasari', '摘要'],
 'pt.viewPost': ['Ver publicado', 'View published', 'Ver publicado', 'Voir publié', 'Veröffentlicht ansehen', 'عرض المنشور', 'Ona kilichochapishwa', '查看已发布'],
 'pt.moderationNotePost': ['Os artigos entram como rascunho — o administrador publica após revisão.', 'Posts are saved as drafts — the administrator publishes them after review.', 'Los artículos se guardan como borrador — el admin los publica tras revisar.', 'Les articles sont enregistrés en brouillon — l’admin les publie après révision.', 'Beiträge werden als Entwurf gespeichert — der Admin veröffentlicht sie nach Prüfung.', 'تُحفظ المقالات كمسودة — ينشرها المسؤول بعد المراجعة.', 'Machapisho huhifadhiwa kama rasimu — msimamizi huchapisha baada ya kukagua.', '文章保存为草稿 — 管理员审核后发布。'],
 'pt.editPost': ['Editar artigo', 'Edit post', 'Editar artículo', "Modifier l'article", 'Beitrag bearbeiten', 'تعديل المقال', 'Hariri makala', '编辑文章'],
 'pt.navAds': ['Anúncios', 'Ads', 'Anuncios', 'Annonces', 'Anzeigen', 'الإعلانات', 'Matangazo', '广告'],
 'pt.navBlog': ['Blog', 'Blog', 'Blog', 'Blog', 'Blog', 'المدونة', 'Blogu', '博客'],
 'pt.adminLinkTitle': ['Conta e plano do parceiro', 'Partner account & plan', 'Cuenta y plan del socio', 'Compte et formule du partenaire', 'Partner-Konto & Tarif', 'حساب الشريك وخطة', 'Akaunti na kipango', '合作伙伴账号与方案'],
 'pt.plan': ['Plano', 'Plan', 'Plan', 'Formule', 'Tarif', 'الخطة', 'Kipango', '方案'],
 'pt.contactEmail': ['E-mail de contacto', 'Contact e-mail', 'E-mail de contacto', 'E-mail de contact', 'Kontakt-E-Mail', 'البريد للتواصل', 'Barua pepe', '联系邮箱'],
 'pt.linkedUser': ['Conta associada', 'Linked account', 'Cuenta asociada', 'Compte associé', 'Verknüpftes Konto', 'الحساب المرتبط', 'Akaunti iliyounganishwa', '关联账号'],
 'pt.noLinkedUser': ['Sem conta associada', 'No linked account', 'Sin cuenta asociada', 'Aucun compte associé', 'Kein verknüpftes Konto', 'لا يوجد حساب مرتبط', 'Hakuna akaunti', '未关联账号'],
 'pt.linkedUserHint': ['A conta escolhida ganha acesso à área /partner/* (anúncios + blog).', 'The selected account gets access to the /partner/* area (ads + blog).', 'La cuenta elegida accede al área /partner/* (anuncios + blog).', 'Le compte choisi accède à l’espace /partner/* (annonces + blog).', 'Das gewählte Konto erhält Zugriff auf /partner/* (Anzeigen + Blog).', 'الحساب المحدد يصل إلى مساحة /partner/* (إعلانات + مدونة).', 'Akaunti iliyochaguliwa inafikia /partner/* (matangazo + blogu).', '所选账号将获得 /partner/* 专区访问权限（广告 + 博客）。'],
 'pt.hasAccount': ['Com conta', 'With account', 'Con cuenta', 'Avec compte', 'Mit Konto', 'بحساب', 'Akaunti ipo', '已关联账号'],
 # ── ferramentas ──
 'tl.allTools': ['Todas as ferramentas', 'All tools', 'Todas las herramientas', 'Tous les outils', 'Alle Werkzeuge', 'كل الأدوات', 'Zana zote', '全部工具'],
 'tl.pomodoroDesc': ['Sessões de foco com pausas cronometradas.', 'Timed focus sessions with breaks.', 'Sesiones de enfoque con pausas.', 'Sessions de concentration avec pauses.', 'Fokus-Sitzungen mit Pausen.', 'جلسات تركيز مع استراحات.', 'Vipindi vya kuzingatia na mapumziko.', '专注计时与会话休息。'],
 'tl.flashDesc': ['Memoriza com cartões frente/verso.', 'Memorize with front/back cards.', 'Memoriza con tarjetas anverso/reverso.', 'Mémorise avec des cartes recto/verso.', 'Auswendiglernen mit Vorder-/Rückseite.', 'احفظ ببطاقات وجه/ظهر.', 'Hifadhi kwa kadi mbele/nyuma.', '正面/背面卡片记忆。'],
 'tl.notesDesc': ['Notas rápidas guardadas no dispositivo.', 'Quick notes saved on your device.', 'Notas rápidas guardadas en el dispositivo.', 'Notes rapides sur ton appareil.', 'Schnellnotizen auf dem Gerät.', 'ملاحظات سريعة على جهازك.', 'Maelezo ya haraka kifaa chako.', '保存在设备上的快速笔记。'],
 'tl.verifyDesc': ['Confirma a autenticidade de um certificado.', 'Verify the authenticity of a certificate.', 'Verifica la autenticidad de un certificado.', 'Vérifie l’authenticité d’un certificat.', 'Echtheit eines Zertifikats prüfen.', 'تحقق من صحة الشهادة.', 'Thibitisha uhalali wa cheti.', '验证证书真伪。'],
 'tl.currency': ['Conversor MZN↔USD', 'MZN↔USD converter', 'Conversor MZN↔USD', 'Convertisseur MZN↔USD', 'MZN↔USD-Rechner', 'محول متين↔دولار', 'Kibadilishaji MZN↔USD', 'MZN↔USD 换算器'],
 'tl.currencyDesc': ['Converte usando a taxa oficial da plataforma.', 'Convert using the platform’s official rate.', 'Convierte con la tasa oficial de la plataforma.', 'Convertis avec le taux officiel de la plateforme.', 'Umrechnung mit dem offiziellen Kurs.', 'حوّل بسعر المنصة الرسمي.', 'Badilisha kwa kiwango rasmi.', '使用平台官方汇率换算。'],
 'tl.grades': ['Calculadora de notas', 'Grade calculator', 'Calculadora de notas', 'Calculatrice de notes', 'Notenrechner', 'حاسبة الدرجات', 'Kikokotoo cha alama', '成绩计算器'],
 'tl.gradesDesc': ['Média ponderada e nota necessária no exame final.', 'Weighted average and the grade you need on the final.', 'Media ponderada y nota necesaria en el examen.', 'Moyenne pondérée et note nécessaire à l’examen.', 'Gewichteter Schnitt und nötige Prüfungsnote.', 'المعدل المرجح والدرجة المطلوبة في الامتحان.', 'Wastani uliopimwa na alama inazohitajika.', '加权平均分与期末所需分数。'],
 'tl.checklist': ['Checklist de estudos', 'Study checklist', 'Checklist de estudio', 'Checklist d’études', 'Lern-Checkliste', 'قائمة الدراسة', 'Orodha ya masomo', '学习清单'],
 'tl.checklistDesc': ['Tarefas com prazos e progresso.', 'Tasks with deadlines and progress.', 'Tareas con plazos y progreso.', 'Tâches avec échéances et progression.', 'Aufgaben mit Fristen und Fortschritt.', 'مهام بمواعيد وتقدّم.', 'Kazi na muda na maendeleo.', '带截止日期与进度的任务。'],
 'tl.curAmount': ['Montante', 'Amount', 'Cantidad', 'Montant', 'Betrag', 'المبلغ', 'Kiasi', '金额'],
 'tl.curResult': ['Resultado', 'Result', 'Resultado', 'Résultat', 'Ergebnis', 'النتيجة', 'Matokeo', '结果'],
 'tl.curRateNote': ['taxa da plataforma', 'platform rate', 'tasa de la plataforma', 'taux de la plateforme', 'Plattform-Kurs', 'سعر المنصة', 'kiwango cha jukwaa', '平台汇率'],
 'tl.curHint': ['O checkout converte automaticamente quando escolhes um método que cobra em USD.', 'Checkout converts automatically when you pick a method that charges in USD.', 'El checkout convierte automáticamente si eliges un método que cobra en USD.', 'Le paiement convertit automatiquement si tu choisis une méthode en USD.', 'Der Checkout rechnet automatisch um, wenn du eine USD-Methode wählst.', 'يحوّل الدفع تلقائياً عند اختيار وسيلة تدفع بالدولار.', 'Malipo hubadilika kiotomatiki ukitumia njia ya USD.', '选择以美元收费的支付方式时，结账会自动换算。'],
 'tl.gradeName': ['Avaliação', 'Assessment', 'Evaluación', 'Évaluation', 'Bewertung', 'التقييم', 'Tathmini', '测评项'],
 'tl.gradeNamePh': ['Ex.: Teste 1', 'e.g. Quiz 1', 'ej.: Examen 1', 'ex. : Test 1', 'z. B. Test 1', 'مثال: اختبار 1', 'k.mf. Jaribio 1', '例如：测验 1'],
 'tl.gradeWeight': ['Peso', 'Weight', 'Peso', 'Poids', 'Gewichtung', 'الوزن', 'Uzito', '权重'],
 'tl.gradeValue': ['Nota', 'Grade', 'Nota', 'Note', 'Note', 'الدرجة', 'Alama', '分数'],
 'tl.gradeAdd': ['Adicionar avaliação', 'Add assessment', 'Añadir evaluación', 'Ajouter une évaluation', 'Bewertung hinzufügen', 'إضافة تقييم', 'Ongeza tathmini', '添加测评'],
 'tl.gradeDone': ['Média até agora', 'Average so far', 'Media hasta ahora', 'Moyenne actuelle', 'Schnitt bisher', 'المعدل حتى الآن', 'Wastani hadi sasa', '当前平均'],
 'tl.gradeTarget': ['Nota alvo', 'Target grade', 'Nota objetivo', 'Note visée', 'Zielnote', 'الدرجة المستهدفة', 'Alama lengwa', '目标分数'],
 'tl.gradeNeeded': ['Precisas nos restantes', 'Needed on the rest', 'Necesaria en lo restante', 'Nécessaire sur le reste', 'Nötig im Rest', 'المطلوب في الباقي', 'Inahitajika kwa iliyobaki', '剩余部分需要'],
 'tl.gradeImpossible': ['A nota alvo já não é alcançável com os pesos actuais.', 'The target grade is no longer reachable with the current weights.', 'La nota objetivo ya no es alcanzable con estos pesos.', 'La note visée n’est plus atteignable avec ces poids.', 'Die Zielnote ist mit diesen Gewichtungen nicht mehr erreichbar.', 'لم تعد الدرجة المستهدفة قابلة للتحقيق بهذه الأوزان.', 'Alama lengwa haipatikani tena kwa uzito huu.', '按当前权重已无法达到目标分数。'],
 'tl.gradeAlready': ['Já atingiste a nota alvo — mantém o ritmo!', 'You already reached the target — keep it up!', 'Ya alcanzaste la nota objetivo — ¡sigue así!', 'Objectif déjà atteint — continue comme ça !', 'Ziel bereits erreicht — weiter so!', 'حققت الدرجة المستهدفة — استمر!', 'Umeafikia lengwa — endelea hivyo!', '已达目标分数 — 继续保持！'],
 'tl.gradeNote': ['Escala 0–20. Itens com nota 0 contam como por avaliar.', '0–20 scale. Items graded 0 count as pending.', 'Escala 0–20. Los ítems con 0 cuentan como pendientes.', 'Échelle 0–20. Les items à 0 comptent comme à évaluer.', 'Skala 0–20. Punkte 0 gelten als ausstehend.', 'مقياس 0–20. العناصر بصفر تُحسب غير مقيّمة.', 'Mkala 0–20. Vitu0 huhesabiwa kama hayajatathminiwa.', '0–20 分制。0 分项计为未评分。'],
 'tl.checkTaskPh': ['Nova tarefa — ex.: estudar capítulo 3', 'New task — e.g. study chapter 3', 'Nueva tarea — ej. estudiar el capítulo 3', 'Nouvelle tâche — ex. étudier le chapitre 3', 'Neue Aufgabe — z. B. Kapitel 3 lernen', 'مهمة جديدة — مثال: دراسة الفصل 3', 'Kazi mpya — k.mf. somo la babu 3', '新任务 — 例如：学习第 3 章'],
 'tl.checkDue': ['Prazo', 'Due', 'Plazo', 'Échéance', 'Fällig', 'الموعد', 'Muda', '截止日期'],
 'tl.checkAdd': ['Adicionar', 'Add', 'Añadir', 'Ajouter', 'Hinzufügen', 'إضافة', 'Ongeza', '添加'],
 'tl.checkDone': ['Concluídas', 'Done', 'Hechas', 'Terminées', 'Erledigt', 'منجزة', 'Imekamilika', '已完成'],
 'tl.checkPending': ['Pendentes', 'Pending', 'Pendientes', 'En attente', 'Offen', 'قيد الانتظار', 'Zinasubiri', '待办'],
 'tl.checkOverdue': ['Atrasadas', 'Overdue', 'Atrasadas', 'En retard', 'Überfällig', 'متأخرة', 'Zimechelewa', '已逾期'],
 'tl.checkProgress': ['Progresso', 'Progress', 'Progreso', 'Progression', 'Fortschritt', 'التقدم', 'Maendeleo', '进度'],
 'tl.checkNoTasks': ['Sem tarefas — adiciona a primeira acima.', 'No tasks — add the first one above.', 'Sin tareas — añade la primera arriba.', 'Aucune tâche — ajoute la première ci-dessus.', 'Keine Aufgaben — füge oben die erste hinzu.', 'لا مهام — أضف الأولى أعلاه.', 'Hakuna kazi — ongeza ya kwanza hapo juu.', '暂无任务 — 在上方添加第一个。'],
 # ── definições admin: taxas ──
 'set.feeTitle': ['Taxas da plataforma (cursos e materiais)', 'Platform fees (courses & materials)', 'Tasas de la plataforma (cursos y materiales)', 'Frais de la plateforme (cours et matériaux)', 'Plattform-Gebühren (Kurse & Materialien)', 'رسوم المنصة (الدورات والمواد)', 'Ada ya jukwaa (kozi na vifaa)', '平台费用（课程与资料）'],
 'set.feeHint': ['Aplicadas nas novas repartições — cursos 25–30% (plataforma + instituição) e materiais 15%.', 'Applied to new splits — courses 25–30% (platform + institution) and materials 15%.', 'Se aplican a los nuevos repartos — cursos 25–30% (plataforma + institución) y materiales 15%.', 'Appliqués aux nouvelles répartitions — cours 25–30 % (plateforme + institution) et matériaux 15 %.', 'Gelten für neue Aufteilungen — Kurse 25–30 % (Plattform + Institution) und Materialien 15 %.', 'تُطبق على التوزيعات الجديدة — الدورات 25–30٪ (المنصة + المؤسسة) والمواد 15٪.', 'Hutumika kwa magawiano mapya — kozi 25–30% (jukwaa + taasisi) na vifaa 15%.', '适用于新的分成 — 课程 25–30%（平台 + 机构）与资料 15%。'],
 'set.feeCourseVerified': ['Curso · verificado (%)', 'Course · verified (%)', 'Curso · verificado (%)', 'Cours · vérifié (%)', 'Kurs · verifiziert (%)', 'دورة · موثّق (%)', 'Kozi · imethibitishwa (%)', '课程 · 已认证 (%)'],
 'set.feeCourseUnverified': ['Curso · não verificado (%)', 'Course · unverified (%)', 'Curso · no verificado (%)', 'Cours · non vérifié (%)', 'Kurs · unverifiziert (%)', 'دورة · غير موثّق (%)', 'Kozi · haijathibitishwa (%)', '课程 · 未认证 (%)'],
 'set.feeMaterials': ['Materiais (%)', 'Materials (%)', 'Materiales (%)', 'Matériaux (%)', 'Materialien (%)', 'المواد (%)', 'Vifaa (%)', '资料 (%)'],
 'set.feeInstPlatformVerified': ['Instituição · plataforma, verificado (%)', 'Institution · platform, verified (%)', 'Institución · plataforma, verificado (%)', 'Institution · plateforme, vérifié (%)', 'Institution · Plattform, verifiziert (%)', 'مؤسسة · المنصة، موثّق (%)', 'Taasisi · jukwaa, imethibitishwa (%)', '机构 · 平台，已认证 (%)'],
 'set.feeInstPlatformUnverified': ['Instituição · plataforma, não verificado (%)', 'Institution · platform, unverified (%)', 'Institución · plataforma, no verificado (%)', 'Institution · plateforme, non vérifié (%)', 'Institution · Plattform, unverifiziert (%)', 'مؤسسة · المنصة، غير موثّق (%)', 'Taasisi · jukwaa, haijathibitishwa (%)', '机构 · 平台，未认证 (%)'],
 'set.feeInstitution': ['Instituição · quota da instituição (%)', 'Institution · institution share (%)', 'Institución · cuota de la institución (%)', 'Institution · part de l’institution (%)', 'Institution · Anteil der Institution (%)', 'مؤسسة · نصيب المؤسسة (%)', 'Taasisi · sehemu ya taasisi (%)', '机构 · 机构份额 (%)'],
}

# ── actualizações de terminologia (taxa em vez de comissão; 25–30%; materiais 15%) ──
UPD = {
 'cm.nav': ['Taxas', 'Fees', 'Tasas', 'Frais', 'Gebühren', 'الرسوم', 'Ada', '费用'],
 'cm.title': ['Taxas da plataforma', 'Platform fees', 'Tasas de la plataforma', 'Frais de la plateforme', 'Plattform-Gebühren', 'رسوم المنصة', 'Ada ya jukwaa', '平台费用'],
 'cm.subtitle': ['Repartição de receitas entre plataforma, instituições e formadores', 'Revenue split between platform, institutions and instructors', 'Reparto de ingresos entre plataforma, instituciones y formadores', 'Répartition des revenus entre plateforme, institutions et formateurs', 'Umsatzbeteiligung zwischen Plattform, Institutionen und Trainern', 'توزيع الإيرادات بين المنصة والمؤسسات والمدرّبين', 'Mgawanyo wa mapato kati ya jukwaa, taasisi na walimu', '平台、机构与讲师之间的收入分成'],
 'cm.rulesTitle': ['As tuas taxas', 'Your fees', 'Tus tasas', 'Tes frais', 'Deine Gebühren', 'رسومك', 'Ada zako', '你的费用'],
 'cm.rulesVerified': ['Verificado: a plataforma fica com 25% de cada inscrição paga (15% + 10% da instituição se pertences a uma instituição).', 'Verified: the platform keeps 25% of each paid enrollment (15% + 10% institution if you belong to one).', 'Verificado: la plataforma se queda con el 25% de cada inscripción (15% + 10% de la institución si perteneces a una).', 'Vérifié : la plateforme garde 25 % de chaque inscription payée (15 % + 10 % institution le cas échéant).', 'Verifiziert: Die Plattform behält 25 % jeder bezahlten Einschreibung (15 % + 10 % Institution falls zutreffend).', 'موثّق: تحتفظ المنصة بنسبة 25٪ من كل تسجيل مدفوع (15٪ + 10٪ للمؤسسة إن كنت عضواً).', 'Imethibitishwa: jukwaa linashika 25% ya kila usajili (15% + 10% taasisi ukiwa mwanachama).', '已认证：平台保留每笔付费报名的 25%（如属机构则 15% + 机构 10%）。'],
 'cm.rulesUnverified': ['Não verificado: a plataforma fica com 30% de cada inscrição paga (20% + 10% da instituição se pertences a uma). Submete a verificação para pagar menos.', 'Unverified: the platform keeps 30% of each paid enrollment (20% + 10% institution if you belong to one). Submit verification to pay less.', 'No verificado: la plataforma se queda con el 30% de cada inscripción (20% + 10% de la institución si perteneces a una). Envía la verificación para pagar menos.', 'Non vérifié : la plateforme garde 30 % de chaque inscription (20 % + 10 % institution le cas échéant). Soumets la vérification pour payer moins.', 'Unverifiziert: Die Plattform behält 30 % jeder bezahlten Einschreibung (20 % + 10 % Institution falls zutreffend). Reiche die Verifizierung ein, um weniger zu zahlen.', 'غير موثّق: تحتفظ المنصة بنسبة 30٪ من كل تسجيل مدفوع (20٪ + 10٪ للمؤسسة إن كنت عضواً). قدّم التوثيق لتدفع أقل.', 'Haijathibitishwa: jukwaa linashika 30% ya kila usajili (20% + 10% taasisi ukiwa mwanachama). Wasilisha uthibitisho kulipa kidogo.', '未认证：平台保留每笔付费报名的 30%（如属机构则 20% + 机构 10%）。提交认证可降低费率。'],
 'cm.rulesInstitution': ['Formadores de instituição: a instituição recebe 10% + a tua parte, e paga-te directamente.', 'Institution instructors: the institution receives 10% + your share, and pays you directly.', 'Formadores de institución: la institución recibe el 10% + tu parte, y te paga directamente.', 'Formateurs de l’institution : l’institution reçoit 10 % + ta part et te paie directement.', 'Institutionstrainer: Die Institution erhält 10 % + deinen Anteil und zahlt direkt an dich.', 'مدرّبو المؤسسة: تستلم المؤسسة 10٪ + نصيبك وتدفع لك مباشرة.', 'Walimu wa taasisi: taasisi inapokea 10% + sehemu yako na inakulipa moja kwa moja.', '机构讲师：机构获得 10% + 你的份额，并直接向你支付。'],
 'cm.materialFee': ['Materiais: taxa fixa de 15% da plataforma — o vendedor recebe 85%.', 'Materials: flat 15% platform fee — the seller receives 85%.', 'Materiales: tasa fija del 15% — el vendedor recibe el 85%.', 'Matières : frais fixes de 15 % — le vendeur reçoit 85 %.', 'Materialien: feste 15-%-Gebühr — der Verkäufer erhält 85 %.', 'المواد: رسوم ثابتة 15٪ — يحصل البائع على 85٪.', 'Vifaa: ada imara ya 15% — muuzaji anapokea 85%.', '资料：平台固定收取 15% 费用 — 卖家获得 85%。'],
 'wd.rulesBody': ['As taxas da plataforma (cursos: 25% verificado · 30% não verificado · instituição: 15/20% plataforma + 10% instituição · materiais: 15%) são retiradas antes do crédito — só vês e levantas a tua parte.', 'Platform fees (courses: 25% verified · 30% unverified · institution: 15/20% platform + 10% institution · materials: 15%) are deducted before credit — you only see and withdraw your share.', 'Las tasas de la plataforma (cursos: 25% verificado · 30% no verificado · institución: 15/20% plataforma + 10% institución · materiales: 15%) se descuentan antes del crédito — solo ves y retiras tu parte.', 'Les frais de la plateforme (cours : 25 % vérifié · 30 % non vérifié · institution : 15/20 % + 10 % · matériaux : 15 %) sont déduits avant le crédit — tu ne vois et ne retires que ta part.', 'Plattform-Gebühren (Kurse: 25 % verifiziert · 30 % unverifiziert · Institution: 15/20 % + 10 % · Materialien: 15 %) werden vor der Gutschrift abgezogen — du siehst und hebst nur deinen Anteil ab.', 'رسوم المنصة (الدورات: 25٪ موثّق · 30٪ غير موثّق · المؤسسة: 15/20٪ + 10٪ · المواد: 15٪) تُخصم قبل الإضافة — ترى وتسحب نصيبك فقط.', 'Ada ya jukwaa (kozi: 25% imethibitishwa · 30% haija · taasisi: 15/20% + 10% · vifaa: 15%) inakatwa kabla — unaona na kutoa sehemu yako tu.', '平台费用（课程：已认证 25% · 未认证 30% · 机构：15/20% + 机构 10% · 资料：15%）在入账前扣除 — 你只能查看和提取自己的份额。'],
 'wd.instCommission': ['Receitas da tua instituição (dono)', 'Your institution’s revenue (owner)', 'Ingresos de tu institución (dueño)', "Revenus de ton institution (propriétaire)", 'Einnahmen deiner Institution (Besitzer)', 'إيرادات مؤسستك (المالك)', 'Mapato ya taasisi yako (mmiliki)', '你机构的收入（所有者）'],
 'ky.verifiedDesc': ['Tens o selo azul, taxa de plataforma reduzida e podes vender materiais pagos.', 'You have the blue badge, a reduced platform fee, and can sell paid materials.', 'Tienes la insignia azul, una tasa reducida y puedes vender materiales de pago.', 'Tu as le badge bleu, des frais réduits et tu peux vendre des matériaux payants.', 'Du hast das blaue Abzeichen, reduzierte Gebühren und kannst kostenpflichtige Materialien verkaufen.', 'لديك الشارة الأزرق ورسوم مخفضة ويمكنك بيع مواد مدفوعة.', 'Una beji bluu, ada pungufu na unaweza kuuza vifaa vya kulipwa.', '你已拥有蓝色徽章、更低的平台费率，并可出售付费资料。'],
 'ky.unverifiedDesc': ['Submete os teus documentos para desbloqueares o selo verificado e melhores taxas.', 'Submit your documents to unlock the verified badge and better fees.', 'Envía tus documentos para desbloquear la insignia y mejores tasas.', 'Soumets tes documents pour débloquer le badge vérifié et de meilleurs frais.', 'Reiche deine Dokumente ein, um das Verifizierungs-Abzeichen und bessere Gebühren freizuschalten.', 'أرسل مستنداتك لفتح شارة التوثيق ورسوم أفضل.', 'Wasilisha nyaraka zako kupata beji na ada bora.', '提交你的文件以解锁认证徽章和更优惠费率。'],
 'ky.limit1': ['Taxa da plataforma de 30% nos cursos (verificados pagam 25%) · materiais 15%', 'Platform fee of 30% on courses (verified pay 25%) · materials 15%', 'Tasa de plataforma del 30% en cursos (verificados pagan 25%) · materiales 15%', 'Frais de plateforme de 30 % sur les cours (vérifiés : 25 %) · matériaux 15 %', 'Plattform-Gebühr von 30 % bei Kursen (verifiziert: 25 %) · Materialien 15 %', 'رسوم المنصة 30٪ على الدورات (الموثقون يدفعون 25٪) · المواد 15٪', 'Ada ya jukwaa 30% kwenye kozi (waliothibitishwa wanalia 25%) · vifaa 15%', '课程平台费 30%（已认证 25%）· 资料 15%'],
 'ins.benefitsDesc': ['Taxa total de 25% (15% plataforma + 10% instituição) em vez de 30%; a instituição recebe 10% e paga os formadores.', 'Total fee of 25% (15% platform + 10% institution) instead of 30%; the institution receives 10% and pays the instructors.', 'Tasa total del 25% (15% plataforma + 10% institución) en vez del 30%; la institución recibe el 10% y paga a los formadores.', 'Frais totaux de 25 % (15 % plateforme + 10 % institution) au lieu de 30 % ; l’institution reçoit 10 % et paie les formateurs.', 'Gesamtgebühr von 25 % (15 % Plattform + 10 % Institution) statt 30 %; die Institution erhält 10 % und zahlt die Trainer.', 'رسوم إجمالية 25٪ (15٪ المنصة + 10٪ المؤسسة) بدلاً من 30٪؛ تستلم المؤسسة 10٪ وتدفع للمدرّبين.', 'Ada jumla ya 25% (15% jukwaa + 10% taasisi) badala ya 30%; taasisi inapokea 10% na kulipa walimu.', '总费用 25%（平台 15% + 机构 10%）而非 30%；机构获得 10% 并直接支付讲师。'],
 'ins.commissionNote': ['taxa da instituição: 10%', 'institution fee: 10%', 'tasa de la institución: 10%', 'frais de l’institution : 10 %', 'Institutionsgebühr: 10 %', 'رسوم المؤسسة: 10٪', 'ada ya taasisi: 10%', '机构费用：10%'],
 'ins.subtitle': ['Cria a tua instituição ou entra numa existente — os formadores de instituição têm taxas menores e são pagos pela instituição', 'Create your institution or join an existing one — institution instructors pay lower fees and are paid by the institution', 'Crea tu institución o entra en una existente — los formadores de institución pagan menos tasas y les paga la institución', "Crée ton institution ou rejoins-en une — les formateurs d'institution paient moins de frais et sont payés par l'institution", 'Erstelle deine Institution oder tritt einer bei — Institutionstrainer zahlen weniger und werden von der Institution bezahlt', 'أنشئ مؤسستك أو انضم إلى قائمة — مدرّبو المؤسسة يدفعون رسوماً أقل وتدفع لهم المؤسسة', 'Unda taasisi yako au jiunge — walimu wa taasisi wanalipa ada ndogo na wanalipwa na taasisi', '创建你的机构或加入现有机构 — 机构讲师费率更低，由机构直接支付'],
}

def esc(v: str) -> str:
    return v.replace('\\', '\\\\').replace("'", "\\'")

def insert_block(src: str, entries: list[str]) -> str:
    """insere as chaves no fim da 1.ª linha de bloco pt do dicionário"""
    if not entries:
        return src
    block = '\n  // v2.34\n  ' + ', '.join(entries) + ',\n'
    # injecta antes do fecho do objecto: procura a última linha "}" de nível 1
    idx = src.rfind('\n}')
    return src[:idx] + block + src[idx:]

LANG_ORDER = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']
FILE_OBJECTS = {
    1: [('PT', 'pt'), ('EN', 'en'), ('ES', 'es')],
    2: [('FR', 'fr'), ('DE', 'de'), ('AR', 'ar')],
    3: [('SW', 'sw'), ('ZH', 'zh')],
}
FILES = {1: ROOT / 'src/lib/i18n/dicts-1.ts', 2: ROOT / 'src/lib/i18n/dicts-2.ts', 3: ROOT / 'src/lib/i18n/dicts-3.ts'}

added = {}
updated = {}
for fi, objects in FILE_OBJECTS.items():
    path = FILES[fi]
    src = path.read_text(encoding='utf-8')
    for obj_name, lang in objects:
        li = LANG_ORDER.index(lang)
        # ── 1) actualizações de valores existentes ──
        for key, vals in UPD.items():
            # valor com suporte a escapes: '(?:[^'\\]|\\.)*'
            pat = re.compile(r"('" + re.escape(key) + r"'): '(?:[^'\\]|\\.)*'")
            new = f"'{key}': '{esc(vals[li])}'"
            src, n = pat.subn(new, src, count=1)
            if n:
                updated.setdefault(lang, []).append(key)
        # ── 2) chaves novas ──
        # localiza o objecto e injecta antes do fecho
        start = src.find(f'export const {obj_name}: Dict = {{')
        if start < 0:
            print(f'ERRO: objecto {obj_name} não encontrado'); sys.exit(1)
        nxt = src.find('\nexport const', start + 10)
        seg_end = nxt if nxt > 0 else len(src)
        seg = src[start:seg_end]
        new_entries = []
        for key, vals in K.items():
            if f"'{key}':" in seg:
                continue  # já existe
            new_entries.append(f"'{key}': '{esc(vals[li])}'")
        if new_entries:
            inject = '\n  // v2.34\n  ' + ',\n  '.join(new_entries) + ',\n'
            close = seg.rfind('}')
            seg = seg[:close] + inject + seg[close:]
            added.setdefault(lang, []).extend([k for k, _ in K.items() if f"'{k}':" not in src[start:start] or True][:0] or [])
            added.setdefault(lang, set()) if False else None
            added[lang] = added.get(lang, [])
            added[lang].extend(new_entries)
        src = src[:start] + seg + src[seg_end:]
    path.write_text(src, encoding='utf-8')

total = sum(len(v) for v in added.values())
print(f'chaves novas inseridas: {total}')
for lang, keys in added.items():
    print(f'  {lang}: {len(keys)}')
print(f'valores actualizados: {sum(len(v) for v in updated.values())}')
for lang, keys in updated.items():
    print(f'  {lang}: {len(keys)} → {", ".join(sorted(set(keys)))}')
