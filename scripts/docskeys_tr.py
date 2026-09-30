# -*- coding: utf-8 -*-
# v2.68 (Lote W) — traduções das novas secções /docs para es, fr, de, ar, sw, zh.
# Estrutura: TR['docs.<tab>.tN' | 'docs.<tab>.bN'] = (es, fr, de, ar, sw, zh)
TR = {}

def _add(key, es, fr, de, ar, sw, zh):
    TR[key] = (es, fr, de, ar, sw, zh)

# ── platform t8/b8 ──
_add('docs.platform.t8', 'El área del estudiante', 'L’espace étudiant', 'Der Studierendenbereich', 'منطقة الطالب', 'Eneo la mwanafunzi', '学生区')
_add('docs.platform.b8',
 'Panel con progreso, metas semanales y mapa de hábitos.\nCalendario con plazos de trabajos y clases en vivo.\nTienda de cosméticos, paquetes y regalos por puntos.\nMensajes estilo WhatsApp y grupos de estudio.\nCertificados emitidos con serial y verificación pública.',
 'Tableau de bord avec progression, objectifs hebdomadaires et carte d’habitudes.\nCalendrier avec échéances de devoirs et leçons en direct.\nBoutique de cosmétiques, packs et cadeaux en points.\nMessages style WhatsApp et groupes d’étude.\nCertificats émis avec numéro et vérification publique.',
 'Dashboard mit Fortschritt, Wochenzielen und Lern-Heatmap.\nKalender mit Aufgabenfristen und Live-Lektionen.\nKosmetik-Shop, Pakete und Geschenke für Punkte.\nWhatsApp-artige Nachrichten und Lerngruppen.\nZertifikate mit Seriennummer und öffentlicher Verifizierung.',
 'لوحة تتضمن التقدم والأهداف الأسبوعية وخريطة العادات.\nتقويم بمواعيد الواجبات والدروس المباشرة.\nمتجر تخصيصات وباقات وهدايا بالنقاط.\nرسائل بأسلوب واتساب ومجموعات دراسية.\nشهادات برقم تسلسلي وتحقق عام.',
 'Dashibodi na maendeleo, malengo ya wiki na ramani ya tabia.\nKalenda na mikataba ya kazi na masomo ya moja kwa moja.\nDuka la mapamadi, vifurushi na zawadi kwa pointi.\nUjumbe wa mtindo wa WhatsApp na vikundi vya masomo.\nCheti zilizotolewa na serial na uthibitisho wa umma.',
 '带有进度、每周目标和习惯热力图的面板。\n包含作业截止日期和直播课的日历。\n装饰商店、礼包和积分礼物。\nWhatsApp 风格的消息和学习小组。\n带序列号和公开验证的证书。')

# ── platform t9/b9 ──
_add('docs.platform.t9', 'El área del formador', 'L’espace formateur', 'Der Trainerbereich', 'منطقة المدرب', 'Eneo la mwalimu', '讲师区')
_add('docs.platform.b9',
 'Editor de cursos con lecciones, vídeos, PDFs, módulos y arrastrar-y-soltar.\nQuizzes con banco de preguntas y trabajos con rúbrica por criterios.\nInformes de retención, satisfacción y estadísticas por lección.\nGanancias, métodos de retiro y comisiones por venta.\nVerificación KYC desbloquea todos los límites de la plataforma.',
 'Éditeur de cours avec leçons, vidéos, PDF, modules et glisser-déposer.\nQuiz avec banque de questions et devoirs avec grille de critères.\nRapports de rétention, satisfaction et statistiques par leçon.\nRevenus, méthodes de retrait et commissions de vente.\nLa vérification KYC débloque toutes les limites de la plateforme.',
 'Kurseditor mit Lektionen, Videos, PDFs, Modulen und Drag-and-Drop.\nQuiz mit Fragenbank und Aufgaben mit Kriterien-Rubrik.\nBerichte zu Bindung, Zufriedenheit und Statistiken je Lektion.\nEinnahmen, Auszahlungsmethoden und Verkaufsprovisionen.\nKYC-Verifizierung schaltet alle Plattformlimits frei.',
 'محرر دورات بدروس وفيديوهات وملفات PDF ووحدات وسحب وإفلات.\nاختبارات ببنك أسئلة وواجبات بمعايير تقييم.\nتقارير استمرار ورضا وإحصاءات لكل درس.\nأرباح وطرق سحب وعمولات بيع.\nالتحقق KYC يفتح كل حدود المنصة.',
 'Kihariri cha kozi chenye masomo, video, PDF, moduli na buruta-tua.\nVipimo vyenye benki ya maswali na kazi zenye rubani ya vigezo.\nRipoti za kushikilia, kuridhisha na takwimu kwa somo.\nMapato, njia za kutoa na kamisheni za mauzo.\nUthibitisho wa KYC unafungua mipaka yote ya jukwaa.',
 '课程编辑器：课时、视频、PDF、模块和拖放操作。\n带题库的测验和带评分标准的作业。\n留存率、满意度和每课时统计报告。\n收益、提现方式和销售佣金。\nKYC 认证解锁平台全部限制。')

# ── platform t10/b10 ──
_add('docs.platform.t10', 'Instituciones, patrocinadores y socios', 'Institutions, sponsors et partenaires', 'Institutionen, Sponsoren und Partner', 'المؤسسات والرعاة والشركاء', 'Taasisi, wasponsor na washirika', '机构、赞助商与合作伙伴')
_add('docs.platform.b10',
 'Las instituciones gestionan subcuentas, inscripción masiva e informes de dirección.\nLos patrocinadores cubren costes de estudiantes y ganan visibilidad con logotipo.\nLos socios publican anuncios con planes, segmentación, A/B y moderación.\nCada área tiene su guía en este hub — vea la barra lateral izquierda.',
 'Les institutions gèrent sous-comptes, inscriptions en masse et rapports de direction.\nLes sponsors couvrent les coûts des étudiants et gagnent en visibilité avec logo.\nLes partenaires publient des annonces avec plans, ciblage, A/B et modération.\nChaque espace a son guide dans ce hub — voir la barre latérale à gauche.',
 'Institutionen verwalten Unterkonten, Masseneinschreibung und Vorstandsberichte.\nSponsoren übernehmen Studienkosten und gewinnen Logosichtbarkeit.\nPartner schalten Anzeigen mit Plänen, Targeting, A/B und Moderation.\nJeder Bereich hat einen eigenen Guide in diesem Hub — siehe linke Seitenleiste.',
 'تدير المؤسسات الحسابات الفرعية والتسجيل الجماعي وتقارير الإدارة.\nيرعى الرعاة تكاليف الطلاب ويحصلون على إبراز بشعارهم.\nينشر الشركاء إعلانات بخطط واستهداف واختبار A/B ومراجعة.\nلكل منطقة دليل خاص في هذا المركز — انظر الشريط الجانبي الأيسر.',
 'Taasisi husimamia akaunti-ndogo, usajili wa wingi na ripoti za uongozi.\nWasponsor wanagharamia wanafunzi na kupata umaarufu na logotype.\nWashirika huchapisha matangazo na mipango, lengo, A/B na udhibiti.\nKila eneo lina miongozo yake hapa — angalia upau wa kushoto.',
 '机构管理子账户、批量报名和管理层报告。\n赞助商承担学员费用并通过标志获得曝光。\n合作伙伴发布广告：套餐、定向、A/B 测试和审核。\n每个区域在此中心都有专属指南——请查看左侧栏。')

# ── platform t11/b11 ──
_add('docs.platform.t11', 'FAQ y apoyo', 'FAQ et assistance', 'FAQ und Support', 'الأسئلة الشائعة والدعم', 'Maswali na msaada', '常见问题与支持')
_add('docs.platform.b11',
 'La página FAQ (con búsqueda) responde dudas comunes en 7 categorías.\nLas guías por área dan el paso a paso completo de cada función.\nEl formulario de contacto abre un ticket con seguimiento por correo.\nSi algo falla, la página de contacto muestra el correo oficial del equipo.',
 'La page FAQ (avec recherche) répond aux questions courantes en 7 catégories.\nLes guides par espace donnent le pas-à-pas complet de chaque fonction.\nLe formulaire de contact ouvre un ticket suivi par e-mail.\nEn cas de problème, la page contact affiche l’e-mail officiel de l’équipe.',
 'Die durchsuchbare FAQ beantwortet häufige Fragen in 7 Kategorien.\nDie Bereichs-Guides liefern die vollständigen Schritt-für-Schritt-Anleitungen.\nDas Kontaktformular erstellt ein Ticket mit E-Mail-Follow-up.\nBei Problemen zeigt die Kontaktseite die offizielle Team-E-Mail.',
 'صفحة الأسئلة الشائعة (قابلة للبحث) تجيب عن الأسئلة في 7 فئات.\nأدلة كل منطقة تقدم شرحاً كاملاً خطوة بخطوة لكل وظيفة.\nنموذج الاتصال يفتح تذكرة تتابع بالبريد الإلكتروني.\nعند وجود مشكلة تعرض صفحة الاتصال البريد الرسمي للفريق.',
 'Ukurasa wa maswali (unaotafutika) hujibu maswali ya kawaida katika makundi 7.\nMiongozo ya kila eneo inatoa hatua kamili kwa kila kipengele.\nFomu ya mawasiliano inafungua tiketi inayofuatiliwa kwa barua.\nIkiwa kuna hitilafu, ukurasa wa mawasiliano unaonyesha barua rasmi ya timu.',
 '可搜索的常见问题页按 7 个类别回答常见疑问。\n各区域指南为每个功能提供完整的分步说明。\n联系表单会创建工单并通过邮件跟进。\n出现问题时，联系页会显示团队的官方邮箱。')

# ── platform t12/b12 ──
_add('docs.platform.t12', 'Equipo y transparencia', 'Équipe et transparence', 'Team und Transparenz', 'الفريق والشفافية', 'Timu na uwazi', '团队与透明度')
_add('docs.platform.b12',
 'La página Acerca de presenta la misión, la historia y el equipo con cargos, bio y redes sociales.\nLas donaciones se publican con recibos e informes de impacto de patrocinadores.\nEl CHANGELOG del repositorio documenta todas las versiones.\nEl roadmap público muestra lo hecho y lo que viene.',
 'La page À propos présente la mission, l’histoire et l’équipe avec rôles, bio et réseaux sociaux.\nLes dons sont publiés avec reçus et rapports d’impact des sponsors.\nLe CHANGELOG du dépôt documente toutes les versions.\nLa feuille de route publique montre ce qui est fait et ce qui arrive.',
 'Die Über-uns-Seite zeigt Mission, Geschichte und Team mit Rollen, Bio und sozialen Netzwerken.\nSpenden werden mit Quittungen und Sponsor-Wirkungsberichten veröffentlicht.\nDas CHANGELOG des Repos dokumentiert alle Versionen.\nDie öffentliche Roadmap zeigt Erledigtes und Künftiges.',
 'تعرض صفحة حول الرسالة والتاريخ والفريق بأدوارهم وسِيَرهم وشبكاتهم الاجتماعية.\nتنشر التبرعات بإيصالات وتقارير أثر الرعاة.\nيسجّل CHANGELOG في المستودع كل الإصدارات.\nتعرض خطة العمل العامة ما أُنجز وما سيأتي.',
 'Ukurasa wa Kuhusu unaonyesha dhamira, historia na timu na majukumu, wasifu na mitandao ya kijamii.\nMichango huchapishwa na risiti na ripoti za athari za wasponsor.\nCHANGELOG ya hazina inarekodi matoleo yote.\nRamani ya umma inaonyesha kilichofanyika na kijacho.',
 '“关于”页展示了使命、历史以及团队的职务、简介和社交链接。\n捐款连同收据和赞助商影响力报告一起公布。\n仓库的 CHANGELOG 记录了所有版本。\n公开路线图展示了已完成和即将推出的内容。')

# ── student t10/b10 ──
_add('docs.student.t10', 'Tutorial: calendario, plazos y WebCal', 'Tutoriel : calendrier, échéances et WebCal', 'Tutorial: Kalender, Fristen und WebCal', 'دليل: التقويم والمواعيد وWebCal', 'Mafunzo: kalenda, mikataba na WebCal', '教程：日历、截止日期与 WebCal')
_add('docs.student.b10',
 'Abra el Calendario en el área del estudiante — plazos y clases en vivo aparecen en orden.\nPulse "Añadir al calendario (.ics)" para descargar el archivo y abrirlo en Google/Apple/Outlook.\nEn el perfil, copie el URL WebCal: su calendario se actualizará solo.\nSi hace falta, use "Generar nuevo token" — el URL antiguo deja de funcionar.',
 'Ouvrez le Calendrier dans l’espace étudiant — échéances et leçons en direct apparaissent dans l’ordre.\nCliquez « Ajouter au calendrier (.ics) » pour télécharger le fichier et l’ouvrir dans Google/Apple/Outlook.\nDans le profil, copiez l’URL WebCal : votre calendrier se met à jour tout seul.\nAu besoin, utilisez « Générer un nouveau jeton » — l’ancien URL cesse de fonctionner.',
 'Öffnen Sie den Kalender im Studierendenbereich — Fristen und Live-Lektionen erscheinen geordnet.\nKlicken Sie auf „Zum Kalender hinzufügen (.ics)", laden Sie die Datei herunter und öffnen Sie sie in Google/Apple/Outlook.\nKopieren Sie im Profil die WebCal-URL: Ihr Kalender aktualisiert sich nun selbst.\nBei Bedarf „Neuen Token erzeugen" — die alte URL hört auf zu funktionieren.',
 'افتح التقويم في منطقة الطالب — تظهر المواعيد والدروس المباشرة بالترتيب.\nانقر «إضافة إلى التقويم (.ics)» لتنزيل الملف وفتحه في Google/Apple/Outlook.\nفي ملفك انسخ رابط WebCal: سيحدَّث تقويمك تلقائياً.\nعند الحاجة استخدم «توليد رمز جديد» — يتوقف الرابط القديم عن العمل.',
 'Fungua Kalenda kwenye eneo la mwanafunzi — mikataba na masomo ya moja kwa moja huonekana kwa mpangilio.\nBofya "Ongeza kwenye kalenda (.ics)" kupakua faili na kuifungua Google/Apple/Outlook.\nKwenye wasifu nakili URL ya WebCal: kalenda yako itajisasisha yenyewe.\nIkiwa ni lazima tumia "Tengeneza tokeni mpya" — URL ya zamani inaacha kufanya kazi.',
 '在学生区打开日历——截止日期和直播课会按顺序显示。\n点击“添加到日历 (.ics)”下载文件并在 Google/Apple/Outlook 中打开。\n在个人资料中复制 WebCal 链接：您的日历将自动更新。\n如有需要，使用“生成新令牌”——旧链接将失效。')

# ── student t11/b11 ──
_add('docs.student.t11', 'Tutorial: cuaderno, Q&A y valoraciones', 'Tutoriel : carnet, Q&R et évaluations', 'Tutorial: Notizbuch, Q&A und Bewertungen', 'دليل: الدفتر والأسئلة والتقييمات', 'Mafunzo: daftari, Q&A na tathmini', '教程：笔记本、问答与评价')
_add('docs.student.b11',
 'En una lección, use el cuaderno para notas privadas — con búsqueda ⌘K y exportación MD/CSV.\nEn el Q&A de la lección escriba su duda: el formador responde y todos los inscritos se benefician.\nDé 👍 o 👎 a la lección para ayudar a mejorar el material.\nEl progreso y el tiempo de estudio se registran automáticamente.',
 'Dans une leçon, utilisez le carnet pour des notes privées — recherchables par ⌘K et exportables en MD/CSV.\nDans le Q&R de la leçon, écrivez votre question : le formateur répond et tous les inscrits en profitent.\nDonnez un 👍 ou 👎 à la leçon pour aider le formateur à améliorer le contenu.\nLa progression et le temps d’étude sont enregistrés automatiquement.',
 'Nutzen Sie in einer Lektion das Notizbuch für private Notizen — per ⌘K durchsuchbar, als MD/CSV exportierbar.\nSchreiben Sie im Lektions-Q&A Ihre Frage: Der Trainer antwortet, alle Teilnehmenden profitieren.\nGeben Sie der Lektion 👍 oder 👎, um den Trainer zu verbessern.\nFortschritt und Lernzeit werden automatisch erfasst.',
 'داخل الدرس استخدم الدفتر لملاحظات خاصة — قابلة للبحث بـ ⌘K والتصدير MD/CSV.\nفي قسم الأسئلة اكتب سؤالك: يجيب المدرب ويستفيد جميع المسجلين.\nقيّم الدرس بـ 👍 أو 👎 لمساعدة المدرب على تحسين المحتوى.\nيُسجَّل التقدم ووقت الدراسة تلقائياً.',
 'Ndani ya somo tumia daftari kwa madokezo ya faragha — yanayotafutika kwa ⌘K na kuhamishwa MD/CSV.\nKwenye Q&A ya somo andika swali lako: mwalimu hujibu na walioteuliwa wote wanafaidi.\nPa somo 👍 au 👎 kumsaidia mwalimu kuboresha vifaa.\nMaendeleo na muda wa kusoma huwekwa kiotomatiki.',
 '在课时内使用笔记本记录私人笔记——可用 ⌘K 搜索并导出为 MD/CSV。\n在课时问答区写下您的疑问：讲师会回答，所有报名的学员都能受益。\n为课时点 👍 或 👎，帮助讲师改进内容。\n进度和学习时间会自动记录。')

# ── student t12/b12 ──
_add('docs.student.t12', 'Pódio, retos y metas', 'Podium, défis et objectifs', 'Podium, Challenges und Ziele', 'المنصة والتحديات والأهداف', 'Podium, changamoto na malengo', '领奖台、挑战与目标')
_add('docs.student.b12',
 'Defina una meta semanal de lecciones en el panel y siga la barra de progreso.\nEstudie todos los días para mantener la racha — rachas largas dan puntos extra.\nEl pódio cierra por mes y por categoría: los 3 primeros reciben medallas en el perfil.\nVea el histórico público de todas las ediciones en la página de ranking.',
 'Fixez un objectif hebdomadaire de leçons sur le tableau et suivez la barre de progression.\nÉtudiez chaque jour pour garder votre série — les longues séries rapportent des points bonus.\nLe podium se clôture par mois et par catégorie : le top 3 reçoit des médailles sur le profil.\nConsultez l’historique public de toutes les éditions sur la page de classement.',
 'Legen Sie im Dashboard ein wöchentliches Lektionsziel fest und beobachten Sie den Fortschrittsbalken.\nLernen Sie täglich, um die Serie zu halten — lange Serien bringen Bonuspunkte.\nDas Podium schließt monatlich je Kategorie: Die Top 3 erhalten Profil-Medaillen.\nSehen Sie den öffentlichen Verlauf aller Runden auf der Ranking-Seite.',
 'حدد هدفاً أسبوعياً للدروس في اللحة وراقب شريط التقدم.\nادرس يومياً للحفاظ على السلسلة — السلاسل الطويلة تمنح نقاطاً إضافية.\nتُغلق المنصة شهرياً ولكل فئة: يحصل الثلاثة الأوائل على ميداليات في ملفاتهم.\nراجع السجل العام لكل النسخ في صفحة الترتيب.',
 'Weka lengo la wiki la masomo kwenye dashibodi na ufuate kipimo cha maendeleo.\nSoma kila siku kudumisha mfululizo — mfululizo mrefu huleta pointi za ziada.\nPodium hufungwa kwa mwezi na kitegory: top 3 hupata medali kwenye wasifu.\nAngalia historia ya umma ya mashindano yote ukurasa wa utaratibu.',
 '在面板上设定每周课时目标并关注进度条。\n每天学习以保持连续记录——长连续记录可获得额外积分。\n领奖台按月和按类别结算：前三名获得个人资料奖牌。\n在排行榜页查看所有届次的公开历史。')

# ── student t13/b13 ──
_add('docs.student.t13', 'Perfil, VIP y preferencias', 'Profil, VIP et préférences', 'Profil, VIP und Einstellungen', 'الملف الشخصي وVIP والتفضيلات', 'Wasifu, VIP na mapendeleo', '个人资料、VIP 与偏好')
_add('docs.student.b13',
 'En el perfil edite nombre, foto, bio y contactos en cualquier momento.\nLa suscripción VIP elimina todos los anuncios, da un curso gratis al mes y desbloquea grupos y cosméticos exclusivos.\nElija el idioma arriba (8 lenguas) y la frecuencia del resumen por correo en el perfil.\nLa tarjeta WebCal y las preferencias de notificación quedan en el mismo sitio.',
 'Dans le profil, modifiez nom, photo, bio et contacts à tout moment.\nL’abonnement VIP supprime toutes les publicités, offre un cours gratuit par mois et débloque groupes et cosmétiques exclusifs.\nChoisissez la langue en haut (8 langues) et la fréquence du résumé par e-mail dans le profil.\nLa carte WebCal et les préférences de notification sont au même endroit.',
 'Bearbeiten Sie im Profil jederzeit Name, Foto, Bio und Kontakte.\nDas VIP-Abo entfernt alle Werbung, gewährt einen Gratis-Kurs pro Monat und schaltet Gruppen und exklusive Kosmetika frei.\nWählen Sie oben die Sprache (8 Sprachen) und im Profil die Digest-Frequenz.\nDie WebCal-Karte und die Benachrichtigungseinstellungen liegen alle am selben Ort.',
 'في ملفك عدّل الاسم والصورة والنبذة وجهات الاتصال في أي وقت.\nاشتراك VIP يزيل كل الإعلانات ويمنح دورة مجانية شهرياً ويفتح المجموعات والتخصيصات الحصرية.\nاختر اللغة في الأعلى (8 لغات) وتكرار الملخص البريدي من ملفك.\nبطاقة WebCal وتفضيلات الإشعارات كلها في مكان واحد.',
 'Kwenye wasifu badilisha jina, picha, wasifu na mawasiliano wakati wowote.\nUsajili wa VIP huondoa matangazo yote, hutoa kozi ya bure kwa mwezi na kufungua vikundi na mapamadi ya kipekee.\nChagua lugha juu (lugha 8) na marudio ya muhtasari barua kwenye wasifu.\nKadi ya WebCal na mapendeleo ya arifa yako pamoja.',
 '在个人资料中随时编辑姓名、头像、简介和联系方式。\nVIP 订阅移除所有广告，每月赠送一门免费课程，并解锁小组和专属装饰。\n在顶部选择语言（8 种），在资料中设置邮件摘要频率。\nWebCal 卡片和通知偏好设置都集中在同一处。')

# ── instructor t10/b10 ──
_add('docs.instructor.t10', 'Tutorial: planes de estudio y módulos', 'Tutoriel : syllabi et modules', 'Tutorial: Lehrpläne und Module', 'دليل: المخططات والوحدات', 'Mafunzo: mitaala na moduli', '教程：教学大纲与模块')
_add('docs.instructor.b10',
 'En el editor, pegue el plan del curso (1 lección por línea) en la importación de sílabas — numeración y viñetas se quitan solas.\nRevise el esquema: los encabezados de módulo ("Módulo 3: Título") nombran los módulos de las lecciones siguientes.\nArrastre las lecciones para reordenar; suéltelas en el encabezado del módulo para moverlas juntas.\nEl reproductor muestra "2/5" por módulo para que el estudiante sepa dónde está.',
 'Dans l’éditeur, collez le plan du cours (1 leçon par ligne) dans l’import de syllabus — numérotation et puces retirées automatiquement.\nVérifiez le plan : les en-têtes de module (« Module 3 : Titre ») nomment les modules des leçons suivantes.\nGlissez les leçons pour les réordonner ; déposez-les sur un en-tête de module pour les déplacer ensemble.\nLe lecteur affiche « 2/5 » par module pour que l’étudiant se repère.',
 'Fügen Sie im Editor den Kursplan (1 Lektion pro Zeile) in den Lehrplan-Import ein — Nummerierung und Aufzählungen werden entfernt.\nPrüfen Sie die Gliederung: Modul-Überschriften („Modul 3: Titel“) benennen die Module der folgenden Lektionen.\nZiehen Sie Lektionen zum Sortieren; lassen Sie sie auf einer Modulüberschrift fallen, um sie gemeinsam zu verschieben.\nDer Player zeigt „2/5“ je Modul, damit Studierende wissen, wo sie sind.',
 'في المحرر الصق خطة الدورة (درس لكل سطر) في استيراد المخطط — تُزال الترقيم والنقاط تلقائياً.\nراجع المخطط: عناوين الوحدات («الوحدة 3: العنوان») تسمّي وحدات الدروس التالية.\nاسحب الدروس لإعادة الترتيب؛ وأفلتها على عنوان وحدة لنقلها معاً.\nيعرض المشغل «2/5» لكل وحدة ليعرف الطالب موقعه.',
 'Kwenye kihariri weka mpango wa kozi (somo 1 kwa mstari) kwenye uagizaji wa mtaala — namba na alama huondolewa kiotomatiki.\nKagua muhtasari: vichwa vya moduli ("Moduli 3: Kichwa") huita moduli za masomo yanayofuata.\nBuruta masomo kupanga upya; yatupe kwenye kichwa cha moduli kuvisonga pamoja.\nKicheza kinaonyesha "2/5" kwa moduli ili mwanafunzi ajue alipo.',
 '在编辑器中将课程计划（每行一课）粘贴到大纲导入——编号和列表符号会自动去除。\n检查大纲：模块标题（“模块 3：标题”）会命名后续课时的模块。\n拖动课时可重新排序；拖放到模块标题上可整体移动。\n播放器按模块显示“2/5”，让学生清楚自己的位置。')

# ── instructor t11/b11 ──
_add('docs.instructor.t11', 'Tutorial: copia de seguridad y duplicar cursos', 'Tutoriel : sauvegarde et duplication de cours', 'Tutorial: Backup und Kursduplikation', 'دليل: النسخ الاحتياطي وتكرار الدورات', 'Mafunzo: backup na kunakili kozi', '教程：备份与复制课程')
_add('docs.instructor.b11',
 'En el editor, "Backup JSON" exporta lecciones, quizzes con preguntas y trabajos en un solo archivo.\n"Duplicar curso" copia todo a un nuevo borrador en un clic — ideal para clases paralelas.\n"Importar backup" recrea el contenido en el curso actual: los quizzes vuelven a enlazar con las lecciones.\nGuarde una copia antes de grandes cambios.',
 'Dans l’éditeur, « Sauvegarde JSON » exporte leçons, quiz avec questions et devoirs dans un seul fichier.\n« Dupliquer le cours » copie tout dans un nouveau brouillon en un clic — parfait pour des classes parallèles.\n« Importer la sauvegarde » recrée le contenu dans le cours actuel : les quiz se rattachent aux leçons.\nGardez une sauvegarde avant les grands changements.',
 'Im Editor exportiert „Backup JSON“ Lektionen, Quiz mit Fragen und Aufgaben in eine Datei.\n„Kurs duplizieren“ kopiert alles mit einem Klick in einen neuen Entwurf — ideal für Parallelklassen.\n„Backup importieren“ stellt den Inhalt im aktuellen Kurs wieder her: Quiz hängen sich wieder an Lektionen.\nErstellen Sie ein Backup vor großen Änderungen.',
 'في المحرر يصدّر «نسخ JSON» الدروس والاختبارات بأسئلتها والواجبات في ملف واحد.\n«تكرار الدورة» ينسخ كل شيء إلى مسودة جديدة بنقرة واحدة — مثالي للمجموعات المتوازية.\n«استيراد النسخة» يعيد إنشاء المحتوى في الدورة الحالية: تعود الاختبارات لترتبط بالدروس.\nاحفظ نسخة احتياطية قبل التغييرات الكبيرة.',
 'Kwenye kihariri, "Backup JSON" hutoa masomo, vipimo na maswali yake na kazi katika faili moja.\n"Nakili kozi" inanakili kila kitu kwenye rasimu mpya kwa mbofyo mmoja — nzuri kwa madarasa sambamba.\n"Agiza backup" huunda upya maudhui kwenye kozi ya sasa: vipimo vinaunganishwa tena na masomo.\nHifadhi backup kabla ya mabadiliko makubwa.',
 '在编辑器中，“备份 JSON”可将课时、测验（含题目）和作业导出为单个文件。\n“复制课程”一键将所有内容复制到新草稿——非常适合平行班级。\n“导入备份”会在当前课程中重建内容：测验会按原顺序重新关联课时。\n重大更改前请先备份。')

# ── instructor t12/b12 ──
_add('docs.instructor.t12', 'Trabajos, plazos y rúbricas', 'Devoirs, échéances et grilles', 'Aufgaben, Fristen und Rubriken', 'الواجبات والمواعيد ومعايير التقييم', 'Kazi, mikataba na rubani', '作业、截止日期与评分标准')
_add('docs.instructor.b12',
 'Cree el trabajo en la lección con título, descripción y plazo.\nDefina la rúbrica por criterios (ej.: contenido 50%, claridad 30%, puntualidad 20%).\nEl alumno envía texto o archivo antes del plazo; los retrasos quedan marcados.\nEvalúe con la rúbrica, escriba feedback y el alumno recibe la notificación al instante.',
 'Créez le devoir sur la leçon avec titre, description et échéance.\nDéfinissez la grille par critères (ex. : contenu 50 %, clarté 30 %, ponctualité 20 %).\nL’étudiant envoie texte ou fichier avant l’échéance ; les retards sont marqués.\nÉvaluez avec la grille, écrivez un retour et l’étudiant est notifié immédiatement.',
 'Erstellen Sie die Aufgabe in der Lektion mit Titel, Beschreibung und Frist.\nDefinieren Sie die Kriterien-Rubrik (z. B.: Inhalt 50 %, Klarheit 30 %, Pünktlichkeit 20 %).\nDer Studierende reicht Text oder Datei vor der Frist ein; Verspätungen werden markiert.\nBewerten Sie mit der Rubrik, schreiben Sie Feedback — die Person wird sofort benachrichtigt.',
 'أنشئ الواجب في الدرس بعنوان ووصف وموعد نهائي.\nحدد معايير التقييم (مثال: المحتوى 50%، الوضوح 30%، الالتزام بالوقت 20%).\nيرسل الطالب نصاً أو ملفاً قبل الموعد؛ وتُعلَّم التأخيرات.\nقيّم بالمعايير واكتب الملاحظات فيصل الإشعار للطالب فوراً.',
 'Tengeneza kazi kwenye somo na kichwa, maelezo na muda wa mwisho.\nWeka rubani ya vigezo (mfano: maudhui 50%, uwazi 30%, uKamilifu wa wakati 20%).\nMwanafunzi anatuma maandishi au faili kabla ya muda; ucheleweshaji unaalamishwa.\nPima kwa rubani, andika maoni na mwanafunzi hapokei arifa mara moja.',
 '在课时中创建作业：标题、描述和截止日期。\n定义评分标准（如：内容 50%、清晰度 30%、准时 20%）。\n学员在截止前提交文本或文件；逾期会被标记。\n按标准评分并写反馈，学员会立即收到通知。')

# ── instructor t13/b13 ──
_add('docs.instructor.t13', 'Informes y estadísticas por lección', 'Rapports et statistiques par leçon', 'Berichte und Statistiken je Lektion', 'التقارير وإحصاءات كل درس', 'Ripoti na takwimu kwa somo', '报告与每课时统计')
_add('docs.instructor.b13',
 'Los informes muestran retención, satisfacción (👍/👎) y resultados de quizzes por curso.\nPor lección: iniciadas, completadas, abandono y tiempo medio de estudio.\n"Versión PDF" abre el informe imprimible con encabezado oficial.\nLos botones CSV exportan todo a Excel con codificación correcta.',
 'Les rapports montrent rétention, satisfaction (👍/👎) et résultats de quiz par cours.\nPar leçon : commencées, terminées, abandons et temps d’étude moyen.\n« Version PDF » ouvre le rapport imprimable avec en-tête officiel.\nLes boutons CSV exportent tout vers Excel avec le bon encodage.',
 'Die Berichte zeigen Bindung, Zufriedenheit (👍/👎) und Quiz-Ergebnisse je Kurs.\nJe Lektion: begonnen, abgeschlossen, Abbruch und durchschnittliche Lernzeit.\n„PDF-Version“ öffnet den druckbaren Bericht mit offiziellem Kopfbereich.\nCSV-Schaltflächen exportieren alles korrekt kodiert nach Excel.',
 'تعرض التقارير الاستمرار والرضا (👍/👎) ونتائج الاختبارات لكل دورة.\nلكل درس: بدأ وأكمل وتسرّب ومتوسط وقت الدراسة.\n«نسخة PDF» تفتح التقرير القابل للطباعة بترويسة رسمية.\nأزرار CSV تصدّر كل شيء إلى Excel بترميز صحيح.',
 'Ripoti zinaonyesha kushikilia, kuridhika (👍/👎) na matokeo ya vipimo kwa kozi.\nKwa somo: yaliyoanza, yaliyokamilika, kutokuendelea na muda wa wastani wa kusoma.\n"Toleo la PDF" linafungua ripoti inayochapishwa na kichwa rasmi.\nVitufe vya CSV huhamishia Excel kwa usimbaji sahihi.',
 '报告显示每个课程的留存率、满意度（👍/👎）和测验结果。\n每课时：开始数、完成数、流失率和平均学习时间。\n“PDF 版本”打开带官方页眉的可打印报告。\nCSV 按钮可将全部数据以正确编码导出到 Excel。')

# ── instructor t14/b14 ──
_add('docs.instructor.t14', 'Materiales y ventas extra', 'Matériel et ventes additionnelles', 'Materialien und Zusatzverkäufe', 'المواد والمبيعات الإضافية', 'Vifaa na mauzo ya ziada', '资料与额外销售')
_add('docs.instructor.b14',
 'Además de los cursos, puede vender materiales (PDF, plantillas, guías) en la plataforma.\nEnvíe el material con precio y portada; la administración lo aprueba antes de la venta.\nEl comprador recibe el archivo tras confirmarse el pago y la comisión entra en su saldo.\nLos retiros siguen el mismo flujo que las ganancias de cursos.',
 'En plus des cours, vous pouvez vendre du matériel (PDF, modèles, guides) sur la plateforme.\nSoumettez le matériel avec prix et couverture ; l’administration l’approuve avant la vente.\nL’acheteur reçoit le fichier après confirmation du paiement et votre commission entre dans votre solde.\nLes retraits suivent le même flux que les gains de cours.',
 'Neben Kursen können Sie Materialien (PDFs, Vorlagen, Anleitungen) auf der Plattform verkaufen.\nReichen Sie das Material mit Preis und Cover ein; die Verwaltung gibt es vor dem Verkauf frei.\nDer Käufer erhält die Datei nach Zahlungsbestätigung, Ihre Provision geht aufs Guthaben.\nAuszahlungen folgen demselben Ablauf wie Kurseinnahmen.',
 'إضافة إلى الدورات يمكنك بيع مواد (PDF وقوالب وأدلة) على المنصة.\nأرسل المادة مع السعر والغلاف؛ توافق الإدارة قبل البيع.\nيتسلم المشتري الملف بعد تأكيد الدفع وتدخل العمولة في رصيدك.\nالسحبات تتبع نفس مسار أرباح الدورات.',
 'Mbali na kozi, unaweza kuuza vifaa (PDF, violezo, miongozo) kwenye jukwaa.\nTuma kifaa na bei na jalada; utawala huidhinisha kabla ya mauzo.\nMnunuzi hapokea faili baada ya malipo kuthibitishwa na kamisheni yako huingia salio.\nKutoa kunafuata mtiririko uleule wa mapato ya kozi.',
 '除课程外，您还可以在平台上销售资料（PDF、模板、指南）。\n提交资料并附价格和封面；管理员会在销售前审核。\n买家在付款确认后收到文件，佣金进入您的余额。\n提现流程与课程收益相同。')

# ── institutional t7/b7 ──
_add('docs.institutional.t7', 'Tutorial: crear la organización', 'Tutoriel : créer l’organisation', 'Tutorial: die Organisation anlegen', 'دليل: إنشاء المؤسسة', 'Mafunzo: kutengeneza shirika', '教程：创建组织')
_add('docs.institutional.b7',
 'Cree la cuenta y presente la candidatura de la organización (nombre, logotipo y contactos).\nTras la aprobación, invite miembros por correo con el cargo correcto (dueño, gestor, formador).\nUse la inscripción masiva para matricular clases enteras en un curso de una vez.\nSiga el progreso agregado y descargue informes para la dirección.',
 'Créez le compte et déposez la candidature de l’organisation (nom, logo et contacts).\nAprès approbation, invitez les membres par e-mail avec le bon rôle (propriétaire, gestionnaire, formateur).\nUtilisez l’inscription en masse pour inscrire des classes entières dans un cours d’un coup.\nSuivez la progression agrégée et téléchargez les rapports pour la direction.',
 'Erstellen Sie das Konto und reichen Sie die Bewerbung der Organisation ein (Name, Logo und Kontakte).\nNach Freigabe laden Sie Mitglieder per E-Mail mit der passenden Rolle ein (Eigentümer, Verwalter, Trainer).\nNutzen Sie die Masseneinschreibung, um ganze Klassen auf einmal in einen Kurs einzuschreiben.\nVerfolgen Sie den Gesamtfortschritt und laden Sie Vorstandsberichte herunter.',
 'أنشئ الحساب وقدّم طلب المؤسسة (الاسم والشعار وجهات الاتصال).\nبعد الموافقة ادعُ الأعضاء بالبريد بالدور الصحيح (مالك، مدير، مدرب).\nاستخدم التسجيل الجماعي لتسجيل صفوف كاملة في دورة مرة واحدة.\nراقب التقدم الإجمالي ونزّل تقارير جاهزة للإدارة.',
 'Tengeneza akaunti na utume maombi ya shirika (jina, logotype na mawasiliano).\nBaada ya uidhinishaji, karibisha wanachama kwa barua na jukumu sahihi (mmiliki, msimamizi, mwalimu).\nTumia usajili wa wingi kuandikisha madarasa yote kwenye kozi mara moja.\nFuatilia maendeleo ya jumla na pakua ripoti kwa uongozi.',
 '创建账户并提交组织申请（名称、标志和联系方式）。\n获批后，通过邮件以正确角色（所有者、管理者、讲师）邀请成员。\n使用批量报名功能将整个班级一次性报名到课程中。\n跟踪汇总进度并下载供管理层使用的报告。')

# ── institutional t8/b8 ──
_add('docs.institutional.t8', 'Retos de clase y seguimiento', 'Défis de classe et suivi', 'Klassen-Challenges und Betreuung', 'تحديات الصفوف والمتابعة', 'Changamoto za madarasa na ufuatiliaji', '班级挑战与跟进')
_add('docs.institutional.b8',
 'La tarjeta "Reto semanal de clases" compara las clases de la organización por lecciones completadas.\nCada clase tiene clasificación, medallas, barras y el miembro más activo de la semana.\nUse los informes de retención para detectar alumnos en riesgo de abandono.\nEl resumen de dirección lo resume todo por correo en la frecuencia elegida.',
 'La carte « Défi hebdomadaire de classes » compare les classes de l’organisation par leçons terminées.\nChaque classe a un classement, des médailles, des barres et le membre le plus actif de la semaine.\nUtilisez les rapports de rétention pour repérer les élèves à risque d’abandon.\nLe digest de direction résume tout par e-mail à la fréquence choisie.',
 'Die Karte „Wöchentliche Klassen-Challenge“ vergleicht die Klassen der Organisation nach abgeschlossenen Lektionen.\nJede Klasse hat Rangliste, Medaillen, Balken und das aktivste Mitglied der Woche.\nNutzen Sie Bindungsberichte, um Abbruchrisiken zu erkennen.\nDer Vorstands-Digest fasst alles per E-Mail in der gewählten Frequenz zusammen.',
 'قارن بطاقة «تحدي الصفوف الأسبوعي» صفوف المؤسسة بعدد الدروس المكتملة.\nلكل صف ترتيب وميداليات وأشرطة والعضو الأكثر نشاطاً في الأسبوع.\nاستخدم تقارير الاستمرار لاكتشاف الطلاب المعرّضين للتسرّب.\nملخص الإدارة يجمع كل شيء بالبريد بالتكرار الذي تختاره.',
 'Kadi "Changamoto ya wiki ya madarasa" inalinganisha madarasa ya shirika kwa masomo yaliyokamilika.\nKila darasa lina utaratibu, medali, baa na mwanachama haiwa zaidi wa wiki.\nTumia ripoti za kushikilia kutambua wanafunzi hatarini kuacha.\nMuhtasari wa uongozi unafupisha yote kwa barua kwa marudio uliyochagua.',
 '“每周班级挑战”卡片按完成课时数比较组织内的班级。\n每个班级都有排名、奖牌、进度条和本周最活跃成员。\n使用留存报告发现有辍学风险的学员。\n管理层摘要会按您选择的频率通过邮件汇总一切。')

# ── sponsor t7/b7 ──
_add('docs.sponsor.t7', 'Tutorial: convertirse en patrocinador', 'Tutoriel : devenir sponsor', 'Tutorial: Sponsor werden', 'دليل: كيف تصبح راعياً', 'Mafunzo: kuwa msponsor', '教程：如何成为赞助商')
_add('docs.sponsor.b7',
 'Contacte al equipo por el formulario o correo indicando el nivel deseado.\nAcordado el patrocinio, envíe el logotipo — aparece en el héroe de la portada y el pie.\nElija los estudiantes o cursos a patrocinar (matrículas y/o certificados).\nReciba el informe de impacto periódico con números reales de beneficiarios.',
 'Contactez l’équipe via le formulaire ou l’e-mail en précisant le niveau souhaité.\nLe parrainage convenu, envoyez votre logo — il apparaît dans le héros de l’accueil et le pied de page.\nChoisissez les étudiants ou cours à parrainer (inscriptions et/ou certificats).\nRecevez le rapport d’impact périodique avec les chiffres réels de bénéficiaires.',
 'Kontaktieren Sie das Team über das Formular oder per E-Mail mit der gewünschten Stufe.\nNach Vereinbarung senden Sie Ihr Logo — es erscheint im Hero der Startseite und im Footer.\nWählen Sie zu fördernde Studierende oder Kurse (Einschreibungen und/oder Zertifikate).\nErhalten Sie den periodischen Wirkungsbericht mit echten Empfängerzahlen.',
 'تواصل مع الفريق عبر النموذج أو البريد مع تحديد المستوى المطلوب.\nبعد الاتفاق على الرعاية أرسل شعارك — يظهر في واجهة الصفحة الرئيسية والتذييل.\nاختر الطلاب أو الدورات لرعايتها (تسجيلات و/أو شهادات).\nستصلك تقارير الأثر الدورية بأرقام حقيقية للمستفيدين.',
 'Wasiliana na timu kwa fomu au barua ukionyesha kiwango unachotaka.\nMkataba wa usponsor ukakubalika, tuma logotype yako — inaonekana kwenye hero ya ukurasa wa mbele na footer.\nChagua wanafunzi au kozi kusponsor (usajili na/au cheti).\nUtapokea ripoti ya athari kwa muda na namba halisi za wanufaika.',
 '通过表单或邮箱联系团队并说明期望的级别。\n商定赞助后，发送您的标志——它将出现在首页主视觉和页脚。\n选择要赞助的学员或课程（报名和/或证书）。\n您将收到定期的影响力报告，包含真实的受益人数据。')

# ── sponsor t8/b8 ──
_add('docs.sponsor.t8', 'Reconocimiento e informes', 'Reconnaissance et rapports', 'Anerkennung und Berichte', 'التقدير والتقارير', 'Uthibitisho na ripoti', '认可与报告')
_add('docs.sponsor.b8',
 'El logotipo del patrocinador queda visible en todas las páginas, con enlace a su sitio.\nLa página pública del patrocinador describe la alianza y su impacto.\nLos informes muestran estudiantes apoyados, cursos completados y certificados emitidos.\nPuede renovar o ajustar el nivel en cualquier momento con el equipo.',
 'Le logo du sponsor reste visible sur toutes les pages, avec un lien vers votre site.\nLa page publique du sponsor décrit le partenariat et son impact.\nLes rapports montrent étudiants soutenus, cours terminés et certificats émis.\nVous pouvez renouveler ou ajuster le niveau à tout moment avec l’équipe.',
 'Das Sponsorenlogo bleibt auf allen Seiten sichtbar, mit Link zu Ihrer Website.\nDie öffentliche Sponsorenseite beschreibt die Partnerschaft und ihre Wirkung.\nBerichte zeigen unterstützte Studierende, abgeschlossene Kurse und ausgestellte Zertifikate.\nSie können die Stufe jederzeit mit dem Team erneuern oder anpassen.',
 'يبقى شعار الراعي ظاهراً في كل الصفحات مع رابط لموقعك.\nتصف الصفحة العامة للراعي الشراكة وأثرها.\nتعرض التقارير الطلاب المدعومين والدورات المكتملة والشهادات الصادرة.\nيمكنك التجديد أو تعديل المستوى في أي وقت مع الفريق.',
 'Logotype ya msponsor inaonekana kwenye kurasa zote, ikiwa na kiungo cha tovuti yako.\nUkurasa wa umma wa msponsor unaeleza ushirikiano na athari zake.\nRipoti zinaonyesha wanafunzi waliosaidiwa, kozi zilizokamilika na cheti zilizotolewa.\nUnaweza kuunganisha au kubadilisha kiwango wakati wowote na timu.',
 '赞助商标志在所有页面可见，并链接到您的网站。\n赞助商公开页介绍合作关系及其影响力。\n报告展示受助学员、完成课程和已签发证书的数量。\n您可以随时与团队协商续约或调整级别。')

# ── partner t11/b11 ──
_add('docs.partner.t11', 'Tutorial: de la candidatura al 1.er anuncio', 'Tutoriel : de la candidature à la 1re annonce', 'Tutorial: von der Bewerbung zur ersten Anzeige', 'دليل: من الطلب إلى أول إعلان', 'Mafunzo: kutoka maombi hadi tangazo la kwanza', '教程：从申请到第一条广告')
_add('docs.partner.b11',
 'Envíe la candidatura en /partner con los datos de la organización.\nAprobado, entre en el área de socio y elija el plan (free, basic o premium).\nCree el anuncio: nombre, ubicación, formato, contenido y enlace — la segmentación es opcional.\nEnvíe a moderación; aprobado, el anuncio entra en rotación y las estadísticas empiezan en el panel.',
 'Envoyez la candidature sur /partner avec les données de l’organisation.\nUne fois approuvé, entrez dans l’espace partenaire et choisissez le plan (free, basic ou premium).\nCréez l’annonce : nom, emplacement, format, contenu et lien — le ciblage est optionnel.\nSoumettez à modération ; approuvée, l’annonce entre en rotation et les statistiques arrivent au tableau.',
 'Senden Sie die Bewerbung unter /partner mit den Daten der Organisation.\nNach Freigabe öffnen Sie den Partnerbereich und wählen den Plan (free, basic oder premium).\nErstellen Sie die Anzeige: Name, Platzierung, Format, Inhalt und Link — Targeting ist optional.\nZur Moderation einreichen; nach Freigabe rotiert die Anzeige und die Statistiken starten im Dashboard.',
 'أرسل الطلب في /partner ببيانات المنظمة.\nبعد الموافقة ادخل منطقة الشريك واختر الخطة (free أو basic أو premium).\nأنشئ الإعلان: الاسم والموضع والصيغة والمحتوى والرابط — الاستهداف اختياري.\nأرسله للمراجعة؛ بعد الموافقة يدخل الإعلان التدوير وتبدأ الإحصاءات في اللوحة.',
 'Tuma maombi kwenye /partner na maelezo ya shirika.\nUkidhinishwa, ingia eneo la mshirika na chagua mpango (free, basic au premium).\nTengeneza tangazo: jina, mahali, muundo, maudhui na kiungo — kulenga ni hiari.\nTuma kwa udhibiti; ukidhinishwa, tangazo linaingia mzunguko na takwimu zinaanza dashibodi.',
 '在 /partner 提交申请并填写机构信息。\n获批后进入合作伙伴区并选择套餐（free、basic 或 premium）。\n创建广告：名称、位置、格式、内容和链接——定向为可选项。\n提交审核；通过后广告进入轮换，统计开始显示在面板中。')

# ── partner t12/b12 ──
_add('docs.partner.t12', 'Interstitial: duración y buenas prácticas', 'Interstitiel : durée et bonnes pratiques', 'Interstitial: Dauer und Best Practices', 'الإعلان البيني: المدة وأفضل الممارسات', 'Interstitial: muda na mazoezi mazuri', '插屏广告：时长与最佳实践')
_add('docs.partner.b12',
 'La interstitial abre a pantalla completa ~2,5 s después de entrar en el área.\nEl botón de cerrar aparece al final de la cuenta (10–15 s recomendado, configurable por anuncio).\nUse "Segundos hasta cerrar" para equilibrar visibilidad y respeto por el usuario.\nLimite la frecuencia diaria y evite repetir el mismo creativo — las denuncias reducen la reputación.',
 'L’interstitiel s’ouvre en plein écran ~2,5 s après l’entrée dans l’espace.\nLe bouton fermer n’apparaît qu’à la fin du compte à rebours (10–15 s recommandé, configurable par annonce).\nUtilisez « Secondes avant fermeture » pour équilibrer visibilité et respect de l’utilisateur.\nLimitez la fréquence quotidienne et évitez de répéter le même créatif — les signalements nuisent à la réputation.',
 'Das Interstitial öffnet sich ~2,5 s nach Betreten des Bereichs im Vollbild.\nDer Schließen-Button erscheint erst am Ende des Countdowns (10–15 s empfohlen, je Anzeige einstellbar).\nNutzen Sie „Sekunden bis Schließen“, um Sichtbarkeit und Nutzerrespekt auszubalancieren.\nBegrenzen Sie die Tagesfrequenz und wiederholen Sie nicht dasselbe Creative — Meldungen schaden dem Ruf.',
 'يفتح الإعلان البيني بملء الشاشة بعد ~2,5 ثانية من الدخول للمنطقة.\nلا يظهر زر الإغلاق إلا بعد انتهاء العد (يُنصح بـ 10–15 ثانية، قابل للضبط لكل إعلان).\nاستخدم «ثوانٍ حتى الإغلاق» لموازنة الظهور واحترام المستخدم.\nحدّد التكرار اليومي وتجنّب تكرار نفس الإبداع — البلاغات تضر بالسمعة.',
 'Interstitial hufunguka skrini kamili ~2,5 s baada ya kuingia enea.\nKitufe cha kufunga huonekana mwishoni mwa kihesabu (sekunde 10–15 zinapendekezwa, kinapangwa kwa kila tangazo).\nTumia "Sekunde hadi kufunga" kusawazisha kuonekana na kuheshimu mtumiaji.\nPunguza marudio ya siku na epuka kurudia ubunifu uleule — ripoti hupunguza sifa.',
 '插屏广告在进入区域约 2.5 秒后全屏打开。\n关闭按钮仅在倒计时结束后出现（建议 10–15 秒，可按广告配置）。\n使用“距关闭秒数”来平衡曝光与用户体验。\n限制每日频次并避免重复同一素材——举报会损害声誉。')

# ── donations t6/b6 ──
_add('docs.donations.t6', 'Tutorial: donar paso a paso', 'Tutoriel : faire un don pas à pas', 'Tutorial: Schritt für Schritt spenden', 'دليل: التبرع خطوة بخطوة', 'Mafunzo: kutoa mchango hatua kwa hatua', '教程：分步捐赠')
_add('docs.donations.b6',
 'Abra /donate y elija el importe (o uno sugerido).\nElija M-Pesa, e-Mola, Stripe o PayPal y cree la referencia.\nPague y envíe el comprobante; las donaciones anónimas son una opción.\nAprobada, la donación aparece en la lista pública con recibo descargable.',
 'Ouvrez /donate et choisissez le montant (ou un montant suggéré).\nChoisissez M-Pesa, e-Mola, Stripe ou PayPal et créez la référence.\nPayez et envoyez le justificatif ; les dons anonymes sont possibles.\nUne fois approuvé, le don apparaît sur la liste publique avec reçu téléchargeable.',
 'Öffnen Sie /donate und wählen Sie einen Betrag (oder einen vorgeschlagenen).\nWählen Sie M-Pesa, e-Mola, Stripe oder PayPal und erstellen Sie die Referenz.\nZahlen Sie und senden Sie den Nachweis; anonyme Spenden sind möglich.\nNach Freigabe erscheint die Spende in der öffentlichen Liste mit herunterladbarer Quittung.',
 'افتح /donate واختر المبلغ (أو مبلغاً مقترحاً).\nاختر M-Pesa أو e-Mola أو Stripe أو PayPal وأنشئ المرجع.\nادفع وأرسل الإثبات؛ والتبرع المجهول خيار متاح.\nبعد الموافقة يظهر التبرع في القائمة العامة مع إيصال قابل للتنزيل.',
 'Fungua /donate na uchague kiasi (au kiasi kilichopendekezwa).\nChagua M-Pesa, e-Mola, Stripe au PayPal na utengeneze reference.\nLipa na tuma uthibitisho; mchango wa jina la siri ni chaguo.\nUkidhinishwa, mchango unaonekana kwenye orodha ya umma na risiti inayopakuliwa.',
 '打开 /donate 并选择金额（或建议金额）。\n选择 M-Pesa、e-Mola、Stripe 或 PayPal 并创建参考号。\n付款并发送凭证；也可选择匿名捐赠。\n审核通过后，捐赠会显示在公开列表中，收据可下载。')

# ── tools t10/b10 ──
_add('docs.tools.t10', 'Flujo de estudio recomendado', 'Flux d’étude recommandé', 'Empfohlener Lernablauf', 'تدفق الدراسة الموصى به', 'Mtiririko unaopendekezwa wa kusoma', '推荐学习流程')
_add('docs.tools.b10',
 'Antes de empezar, ajuste el Pomodoro a 25 min de foco + 5 min de pausa.\nEn el foco, vea una lección o lea el material; en las pausas, revise flashcards.\nAl terminar, marque la lección como completada y anote dudas en el cuaderno.\nAl final de la semana, confirme si cumplió la meta semanal y ajuste la siguiente.',
 'Avant de commencer, réglez le Pomodoro sur 25 min de concentration + 5 min de pause.\nPendant la concentration, regardez une leçon ou lisez le contenu ; aux pauses, révisez les flashcards.\nÀ la fin, marquez la leçon comme terminée et notez vos questions dans le carnet.\nEn fin de semaine, vérifiez si l’objectif hebdomadaire est atteint et ajustez le suivant.',
 'Stellen Sie vor dem Start den Pomodoro auf 25 Min. Fokus + 5 Min. Pause.\nIm Fokus sehen Sie eine Lektion oder lesen das Material; in den Pausen wiederholen Sie Flashcards.\nMarkieren Sie die Lektion danach als abgeschlossen und notieren Sie Fragen im Notizbuch.\nPrüfen Sie am Wochenende das Wochenziel und passen Sie das nächste an.',
 'قبل البدء اضبط مؤقت بومودورو على 25 دقيقة تركيز + 5 دقائق راحة.\nفي التركيز شاهد درساً أو اقرأ المادة؛ وفي الراحات راجع البطاقات.\nعند الانتهاء ضع علامة إكمال على الدرس ودوّن أسئلتك في الدفتر.\nفي نهاية الأسبوع تحقق من تحقيق الهدف الأسبوعي وعدّل الهدف التالي.',
 'Kabla ya kuanza, weka Pomodoro dakika 25 za kuzingatia + dakika 5 za mapumziko.\nWakati wa kuzingatia, tazama somo au soma vifaa; mapumzikoni, rudia flashcards.\nMaliziani, weka alama ya somo kama limetimia na andika maswali daftarini.\nMwisho wa wiki, thibitisha kama ulifika lengo la wiki na urekebishe lijalo.',
 '开始前，将番茄钟设置为 25 分钟专注 + 5 分钟休息。\n专注时观看课时或阅读材料；休息时复习闪卡。\n完成后将课时标记为已完成，并把疑问记入笔记本。\n周末检查是否达成每周目标，并调整下一周的目标。')

# ── features t10/b10 ──
_add('docs.features.t10', 'FAQ — respuestas rápidas', 'FAQ — réponses rapides', 'FAQ — schnelle Antworten', 'الأسئلة الشائعة — إجابات سريعة', 'Maswali — majibu ya haraka', '常见问题——快速解答')
_add('docs.features.b10',
 'La página FAQ reúne las dudas más comunes en 7 categorías con búsqueda.\nLa búsqueda ignora acentos y funciona en su idioma.\nCada respuesta remite a la guía detallada correspondiente en /docs.\nSi no encuentra la respuesta, el contacto directo abre un ticket con el equipo.',
 'La page FAQ rassemble les questions courantes en 7 catégories avec recherche.\nLa recherche ignore les accents et fonctionne dans votre langue.\nChaque réponse renvoie au guide détaillé correspondant dans /docs.\nSi vous ne trouvez pas la réponse, le contact direct ouvre un ticket avec l’équipe.',
 'Die FAQ-Seite sammelt häufige Fragen in 7 durchsuchbaren Kategorien.\nDie Suche ignoriert Akzente und funktioniert in Ihrer Sprache.\nJede Antwort verweist auf den passenden Detail-Guide unter /docs.\nFinden Sie nichts, öffnet der direkte Kontakt ein Ticket beim Team.',
 'تجمع صفحة الأسئلة الشائعة الأسئلة الأكثر شيوعاً في 7 فئات قابلة للبحث.\nالبحث يتجاهل التشكيل ويعمل بلغتك.\nكل إجابة تحيل إلى الدليل التفصيلي المقابل في /docs.\nإن لم تجد الجواب يفتح التواصل المباشر تذكرة مع الفريق.',
 'Ukurasa wa maswali hukusanya maswali ya kawaida katika makundi 7 yanayotafutika.\nUtafutaji unapuuza alama za sauti na unafanya kazi kwa lugha yako.\nKila jibu linaelekeza kwenye miongozo ya kina /docs.\nUsipopata jibu, mawasiliano ya moja kwa moja yanafungua tiketi na timu.',
 '常见问题页汇集了 7 个可搜索类别中的常见疑问。\n搜索忽略重音符号并支持您的语言。\n每条答案都会指向 /docs 中对应的详细指南。\n找不到答案时，直接联系可向团队创建工单。')

# ── features t11/b11 ──
_add('docs.features.t11', 'Equipo y transparencia', 'Équipe et transparence', 'Team und Transparenz', 'الفريق والشفافية', 'Timu na uwazi', '团队与透明度')
_add('docs.features.b11',
 'La sección Equipo en la página Acerca de muestra quién construye la plataforma: nombres, cargos, bio y redes.\nLa gestión del equipo la hace la administración en su área.\nDonaciones, recibos e informes de patrocinadores son públicos.\nEl código de conducta y los términos garantizan un espacio seguro para todos.',
 'La section Équipe de la page À propos montre qui construit la plateforme : noms, rôles, bio et réseaux.\nLa gestion de l’équipe est assurée par l’administration dans son espace.\nDons, reçus et rapports de sponsors sont publics.\nLe code de conduite et les conditions garantissent un espace sûr pour tous.',
 'Der Team-Bereich auf der Über-uns-Seite zeigt, wer die Plattform baut: Namen, Rollen, Bio und Netzwerke.\nDas Team wird von der Verwaltung in deren Bereich gepflegt.\nSpenden, Quittungen und Sponsorenberichte sind öffentlich.\nVerhaltenskodex und Nutzungsbedingungen garantieren einen sicheren Raum für alle.',
 'يظهر قسم الفريق في صفحة حول مَن يبني المنصة: أسماء وأدوار وسِيَر وشبكات اجتماعية.\nيتولى قسم الإدارة إدارة الفريق.\nالتبرعات والإيصالات وتقارير الرعاة عامة.\nيضمن مدونة السلوك والشروط مساحة آمنة للجميع.',
 'Sehemu ya Timu kwenye ukurasa wa Kuhusu inaonyesha wanajenga jukwaa: majina, majukumu, wasifu na mitandao.\nUsimamizi wa timu unafanywa na utawala kwenye eneo lake.\nMichango, risiti na ripoti za wasponsor ni za umma.\nMwongozo wa maadili na masharti huhakikisha nafasi salama kwa wote.',
 '“关于”页的团队区展示了平台的建设者：姓名、职务、简介和社交链接。\n团队管理由管理员在管理区完成。\n捐赠、收据和赞助商报告均为公开。\n行为准则和条款为所有人保证安全的环境。')

# ── features t12/b12 ──
_add('docs.features.t12', 'Novedades y versiones', 'Nouveautés et versions', 'Neuigkeiten und Versionen', 'الأخبار والإصدارات', 'Habari na matoleo', '动态与版本')
_add('docs.features.b12',
 'Cada versión trae mejoras documentadas en el CHANGELOG (pt y en).\nEl roadmap público lista lo hecho y lo que viene.\nLas funciones nuevas se anuncian en el blog y en las notificaciones internas.\nLas sugerencias de usuarios entran en el roadmap — hable con nosotros por contacto.',
 'Chaque version apporte des améliorations documentées dans le CHANGELOG (pt et en).\nLa feuille de route publique liste ce qui est fait et ce qui vient.\nLes nouvelles fonctions sont annoncées sur le blog et via les notifications internes.\nLes suggestions des utilisateurs entrent dans la feuille de route — contactez-nous.',
 'Jede Version bringt Verbesserungen, dokumentiert im CHANGELOG (pt und en).\nDie öffentliche Roadmap listet Erledigtes und Künftiges.\nNeue Funktionen werden im Blog und per In-App-Benachrichtigung angekündigt.\nNutzervorschläge fließen in die Roadmap ein — sprechen Sie uns an.',
 'كل إصدار يجلب تحسينات موثقة في CHANGELOG (pt وen).\nتسرد خطة العمل العامة ما أُنجز وما سيأتي.\nتُعلن الميزات الجديدة في المدونة وإشعارات التطبيق.\nمقترحات المستخدمين تدخل خطة العمل — تواصل معنا.',
 'Kila toleo linaleta maboresho yaliyorekodiwa kwenye CHANGELOG (pt na en).\nRamani ya umma inaorodhesha kilichofanyika na kijacho.\nVipengele vipya hutangazwa kwenye blogu na arifa za ndani.\nMapendekezo ya watumiaji hu ingia ramani — wasiliana nasi.',
 '每个版本都有记录在 CHANGELOG（pt 和 en）中的改进。\n公开路线图列出了已完成和即将推出的内容。\n新功能会通过博客和应用内通知公布。\n用户建议会进入路线图——请通过联系页告诉我们。')
