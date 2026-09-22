#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.38 (lote N): chaves i18n novas (col.*, dis.*, nf.*, h.*, co.*, em.extraEmails)
+ CORRECÇÃO de contaminação entre idiomas (pedido do dono: "idiomas com textos
em outro idioma — swahili com partes em português, português com partes em
espanhol (taxa -> tasa)"). Os 15 textos de taxas foram reescritos nas 8 línguas
com o esquema actual (25/30% · instituição 15/20+10 · materiais 15%).
Descobertas da auditoria (scripts/i18n_audit_v238.py):
  pt: 11 chaves em espanhol · fr: 14 em árabe · de: 1 em árabe · sw: 15 em chinês
  en/es/de: percentagens antigas (20/25) — actualizadas para 25/30."""
import io, sys, pathlib, re
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

ROOT = pathlib.Path('/home/z/my-project')

# ── chaves NOVAS: [pt, en, es, fr, de, ar, sw, zh] ────────────────────────────
K = {
 # Colaboração (logotipos no herói e patrocinadores no rodapé)
 'col.title': ['Colaboração', 'Collaboration', 'Colaboración', 'Collaboration', 'Zusammenarbeit', 'التعاون', 'Ushirikiano', '合作'],
 'col.sub': ['Logotipos de colaboradores (herói) e patrocinadores (rodapé) — convertidos em base64.', 'Collaborator logos (hero) and sponsors (footer) — converted to base64.', 'Logotipos de colaboradores (héroe) y patrocinadores (pie de página) — convertidos en base64.', 'Logos des collaborateurs (héros) et des sponsors (pied de page) — convertis en base64.', 'Logos der Partner (Hero) und Sponsoren (Fußzeile) — als Base64 konvertiert.', 'شعارات المتعاونين (البانر) والرعاة (أسفل الصفحة) — تُحوَّل إلى Base64.', ' Nembo za washirika (hero) na wadhamini (footer) — zimebadilishwa kuwa base64.', '合作方标志（首页横幅）与赞助商标志（页脚）— 以 base64 存储。'],
 'col.collabs': ['Colaboradores (herói)', 'Collaborators (hero)', 'Colaboradores (héroe)', 'Collaborateurs (héros)', 'Partner (Hero)', 'المتعاونون (البانر)', 'Washirika (hero)', '合作方（横幅）'],
 'col.sponsors': ['Patrocinadores (rodapé)', 'Sponsors (footer)', 'Patrocinadores (pie de página)', 'Sponsors (pied de page)', 'Sponsoren (Fußzeile)', 'الرعاة (أسفل الصفحة)', 'Wadhamini (footer)', '赞助商（页脚）'],
 'col.collabHint': ['Aparecem no slider ao lado do logótipo no herói da página inicial.', 'They appear in the slider next to the logo in the home page hero.', 'Aparecen en el slider junto al logotipo del héroe de la página de inicio.', 'Ils apparaissent dans le carrousel à côté du logo du héros de la page d’accueil.', 'Sie erscheinen im Slider neben dem Logo im Hero der Startseite.', 'تظهر في الشريط بجانب الشعار في بانر الصفحة الرئيسية.', 'Zinaonekana kwenye slider pembeni ya nembo kwenye hero ya ukurasa wa mwanzo.', '显示在首页横幅中标志旁边的滑动区。'],
 'col.sponsorHint': ['Aparecem no slider antes do rodapé, no fundo da home e da página Sobre.', 'They appear in the slider before the footer, at the bottom of Home and About.', 'Aparecen en el slider antes del pie de página, al final de Inicio y Acerca de.', 'Ils apparaissent dans le carrousel avant le pied de page, en bas de l’accueil et de « À propos ».', 'Sie erscheinen im Slider vor der Fußzeile, unten auf Start und Über uns.', 'تظهر في شريط قبل أسفل الصفحة، في نهاية الرئيسية و"من نحن".', 'Zinaonekana kwenye slider kabla ya footer, chini ya Home na Kuhusu.', '显示在页脚之前的滑动区，位于首页与关于页底部。'],
 'col.add': ['Adicionar logótipo', 'Add logo', 'Añadir logotipo', 'Ajouter un logo', 'Logo hinzufügen', 'إضافة شعار', 'Ongeza nembo', '添加标志'],
 'col.edit': ['Editar logótipo', 'Edit logo', 'Editar logotipo', 'Modifier le logo', 'Logo bearbeiten', 'تعديل الشعار', 'Hariri nembo', '编辑标志'],
 'col.name': ['Nome', 'Name', 'Nombre', 'Nom', 'Name', 'الاسم', 'Jina', '名称'],
 'col.namePh': ['Ex.: Empresa Moçambicana', 'Ex.: Mozambican Company', 'Ej.: Empresa Mozambiqueña', 'Ex. : Entreprise mozambicaine', 'z. B.: Mosambikanisches Unternehmen', 'مثال: شركة موزمبيقية', 'Mf.: Kampuni ya Msumbiji', '例：莫桑比克公司'],
 'col.upload': ['Carregar imagem', 'Upload image', 'Subir imagen', 'Téléverser l’image', 'Bild hochladen', 'تحميل صورة', 'Pakia picha', '上传图片'],
 'col.uploadHint': ['PNG ou JPG com fundo transparente fica melhor no slider (máx. ~300px).', 'PNG or JPG with transparent background looks best in the slider (max ~300px).', 'PNG o JPG con fondo transparente queda mejor en el slider (máx. ~300px).', 'Un PNG ou JPG à fond transparent rend mieux dans le carrousel (max ~300px).', 'PNG oder JPG mit transparentem Hintergrund wirkt im Slider am besten (max. ~300px).', 'تبدو صورة PNG أو JPG بخلفية شفافة أفضل في الشريط (بحد أقصى ~300px).', 'PNG au JPG yenye mandhari wazi huonekana vizuri kwenye slider (max ~300px).', '透明背景的 PNG 或 JPG 在滑动区效果最佳（最大约 300px）。'],
 'col.link': ['Link (opcional)', 'Link (optional)', 'Enlace (opcional)', 'Lien (optionnel)', 'Link (optional)', 'رابط (اختياري)', 'Kiungo (hiari)', '链接（可选）'],
 'col.order': ['Ordem', 'Order', 'Orden', 'Ordre', 'Reihenfolge', 'الترتيب', 'Mfuatano', '顺序'],
 'col.active': ['Activo (aparece no site)', 'Active (shows on site)', 'Activo (aparece en el sitio)', 'Actif (affiché sur le site)', 'Aktiv (auf der Seite sichtbar)', 'نشط (يظهر في الموقع)', 'Hai (inaonekana kwenye tovuti)', '启用（在网站显示）'],
 'col.empty': ['Nenhum logótipo ainda', 'No logos yet', 'Aún no hay logotipos', 'Aucun logo pour le moment', 'Noch keine Logos', 'لا توجد شعارات بعد', 'Hakuna nembo bado', '还没有标志'],
 'col.noLogo': ['sem imagem', 'no image', 'sin imagen', 'sans image', 'kein Bild', 'بدون صورة', 'hakuna picha', '无图片'],
 'col.searchPh': ['Pesquisar utilizador…', 'Search user…', 'Buscar usuario…', 'Rechercher un utilisateur…', 'Benutzer suchen…', 'البحث عن مستخدم…', 'Tafuta mtumiaji…', '搜索用户…'],
 'col.all': ['Todos', 'All', 'Todos', 'Tous', 'Alle', 'الكل', 'Wote', '全选'],
 'col.none': ['Nenhum', 'None', 'Ninguno', 'Aucun', 'Keine', 'ولا أحد', 'Hakuna', '全不选'],
 'col.selected': ['{n} selecionados', '{n} selected', '{n} seleccionados', '{n} sélectionnés', '{n} ausgewählt', 'تم اختيار {n}', '{n} zimechaguliwa', '已选 {n} 人'],
 'col.noUsers': ['Sem resultados', 'No results', 'Sin resultados', 'Aucun résultat', 'Keine Ergebnisse', 'لا نتائج', 'Hakuna matokeo', '无结果'],
 # herói / patrocinadores
 'h.collabs': ['Em colaboração', 'In collaboration', 'En colaboración', 'En collaboration', 'In Zusammenarbeit', 'بالتعاون مع', 'Kwa ushirikiano', '合作方'],
 'h.sponsors': ['Patrocinadores', 'Sponsors', 'Patrocinadores', 'Sponsors', 'Sponsoren', 'الرعاة', 'Wadhamini', '赞助商'],
 # notificações: destinatários personalizados + apagar/marcar lida
 'nf.customList': ['Lista personalizada', 'Custom list', 'Lista personalizada', 'Liste personnalisée', 'Eigene Liste', 'قائمة مخصصة', 'Orodha maalum', '自定义列表'],
 'nf.pickRecipients': ['Escolhe pelo menos um destinatário', 'Pick at least one recipient', 'Elige al menos un destinatario', 'Choisis au moins un destinataire', 'Wähle mindestens einen Empfänger', 'اختر مستخدماً واحداً على الأقل', 'Chagua angalau mpokeaji mmoja', '请至少选择一名接收者'],
 'nf.delete': ['Apagar', 'Delete', 'Eliminar', 'Supprimer', 'Löschen', 'حذف', 'Futa', '删除'],
 'nf.deleteRead': ['Apagar lidas', 'Delete read', 'Eliminar leídas', 'Supprimer les lues', 'Gelesene löschen', 'حذف المقروءة', 'Futa zilizosomwa', '删除已读'],
 'nf.markOneRead': ['Marcar como lida', 'Mark as read', 'Marcar como leída', 'Marquer comme lue', 'Als gelesen markieren', 'وضع علامة مقروء', 'Weka alama ya kusomwa', '标为已读'],
 # e-mail: campo extra para e-mails manuais
 'em.extraEmails': ['E-mails adicionais (opcional, separados por vírgula)', 'Additional emails (optional, comma-separated)', 'Correos adicionales (opcional, separados por comas)', 'E-mails supplémentaires (optionnel, séparés par des virgules)', 'Zusätzliche E-Mails (optional, durch Komma getrennt)', 'بريد إلكتروني إضافي (اختياري، مفصول بفواصل)', 'Barua pepe za nyongeza (hiari, zitenganishwa kwa koma)', '其他邮箱（可选，逗号分隔）'],
 # Discord
 'dis.title': ['Discord', 'Discord', 'Discord', 'Discord', 'Discord', 'ديسكورد', 'Discord', 'Discord'],
 'dis.sub': ['Liga a plataforma ao servidor da comunidade: espelha eventos no teu canal e mostra o convite no site.', 'Connect the platform to your community server: mirror events to your channel and show the invite on the site.', 'Conecta la plataforma al servidor de la comunidad: refleja eventos en tu canal y muestra la invitación en el sitio.', 'Relie la plateforme au serveur de la communauté : reflète les événements dans ton canal et affiche l’invitation sur le site.', 'Verbinde die Plattform mit dem Community-Server: Spiegele Ereignisse in deinen Kanal und zeige die Einladung auf der Seite.', 'اربط المنصة بخادم المجتمع: انسخ الأحداث إلى قناتك وأظهر الدعوة في الموقع.', 'Unganisha jukwaa na seva ya jamii: nakili matukio kwenye chaneli yako na uonyeshe mwaliko kwenye tovuti.', '将平台连接到社区服务器：将事件同步到你的频道，并在网站上显示邀请。'],
 'dis.invite': ['Link de convite (público)', 'Invite link (public)', 'Enlace de invitación (público)', 'Lien d’invitation (public)', 'Einladungslink (öffentlich)', 'رابط الدعوة (عام)', 'Kiungo cha mwaliko (cha umma)', '邀请链接（公开）'],
 'dis.inviteHint': ['Aparece no rodapé e na página da comunidade (ícone do Discord).', 'Shown in the footer and on the community page (Discord icon).', 'Aparece en el pie de página y en la página de comunidad (icono de Discord).', 'Affiché dans le pied de page et sur la page communauté (icône Discord).', 'Erscheint in der Fußzeile und auf der Community-Seite (Discord-Symbol).', 'يظهر في أسفل الصفحة وفي صفحة المجتمع (أيقونة ديسكورد).', 'Huonekana kwenye footer na ukurasa wa jamii (ikele ya Discord).', '显示在页脚与社区页（Discord 图标）。'],
 'dis.webhook': ['Webhook do canal', 'Channel webhook', 'Webhook del canal', 'Webhook du canal', 'Kanal-Webhook', 'ويبهوك القناة', 'Webhook ya chaneli', '频道 Webhook'],
 'dis.webhookHint': ['Discord → Definições do canal → Integrações → Webhooks. Fica só no servidor.', 'Discord → Channel settings → Integrations → Webhooks. Stays on the server.', 'Discord → Ajustes del canal → Integraciones → Webhooks. Se queda en el servidor.', 'Discord → Paramètres du canal → Intégrations → Webhooks. Reste sur le serveur.', 'Discord → Kanaleinstellungen → Integrationen → Webhooks. Bleibt auf dem Server.', 'ديسكورد → إعدادات القناة → التكاملات → Webhooks. يبقى في الخادم.', 'Discord → Mipangilio ya chaneli → Integrations → Webhooks. Inabaki kwenye seva.', 'Discord → 频道设置 → 整合 → Webhooks。仅保存在服务器。'],
 'dis.events': ['Eventos espelhados no Discord', 'Events mirrored to Discord', 'Eventos reflejados en Discord', 'Événements reflétés sur Discord', 'Ereignisse, die nach Discord gespiegelt werden', 'الأحداث المنسوخة إلى ديسكورد', 'Matukio yanayonakiliwa kwa Discord', '同步到 Discord 的事件'],
 'dis.ev.payments': ['Pagamentos aprovados', 'Approved payments', 'Pagos aprobados', 'Paiements approuvés', 'Genehmigte Zahlungen', 'المدفوعات الموافق عليها', 'Malipo yaliyoidhinishwa', '已批准的付款'],
 'dis.ev.enrollments': ['Novas inscrições', 'New enrollments', 'Nuevas inscripciones', 'Nouvelles inscriptions', 'Neue Einschreibungen', 'التسجيلات الجديدة', 'Usajili mpya', '新报名'],
 'dis.ev.certificates': ['Certificados emitidos', 'Certificates issued', 'Certificados emitidos', 'Certificats émis', 'Ausgestellte Zertifikate', 'الشهادات الصادرة', 'Cheti kilichotolewa', '已颁发证书'],
 'dis.ev.posts': ['Posts publicados', 'Published posts', 'Posts publicados', 'Articles publiés', 'Veröffentlichte Beiträge', 'المقالات المنشورة', 'Makala yaliyochapishwa', '已发布文章'],
 'dis.ev.donations': ['Doações aprovadas', 'Approved donations', 'Donaciones aprobadas', 'Dons approuvés', 'Genehmigte Spenden', 'التبرعات الموافق عليها', 'Michango iliyoidhinishwa', '已批准的捐赠'],
 'dis.ev.announcements': ['Anúncios do staff', 'Staff announcements', 'Anuncios del staff', 'Annonces de l’équipe', 'Ankündigungen des Teams', 'إعلانات الفريق', 'Matangazo ya timu', '团队公告'],
 'dis.test': ['Enviar teste', 'Send test', 'Enviar prueba', 'Envoyer un test', 'Test senden', 'إرسال اختبار', 'Tuma jaribio', '发送测试'],
 'dis.testOk': ['Teste enviado — vê o canal no Discord!', 'Test sent — check the channel on Discord!', 'Prueba enviada — ¡mira el canal en Discord!', 'Test envoyé — regarde le canal sur Discord !', 'Test gesendet — sieh dir den Kanal auf Discord an!', 'تم إرسال الاختبار — تحقق من القناة في ديسكورد!', 'Jaribio limetumwa — angalia chaneli kwenye Discord!', '测试已发送 — 请在 Discord 查看频道！'],
 'dis.testFail': ['Não foi possível enviar — confirma o webhook', 'Could not send — check the webhook', 'No se pudo enviar — revisa el webhook', 'Impossible d’envoyer — vérifie le webhook', 'Senden fehlgeschlagen — prüfe den Webhook', 'تعذر الإرسال — تحقق من الويبهوك', 'Imeshindikana kutuma — angalia webhook', '发送失败 — 请检查 Webhook'],
 'dis.invalidUrl': ['URL de webhook inválida', 'Invalid webhook URL', 'URL de webhook inválida', 'URL de webhook invalide', 'Ungültige Webhook-URL', 'رابط الويبهوك غير صالح', 'URL ya webhook si sahihi', 'Webhook 地址无效'],
 'dis.botTitle': ['Bot do Discord', 'Discord bot', 'Bot de Discord', 'Bot Discord', 'Discord-Bot', 'بوت ديسكورد', 'Boti ya Discord', 'Discord 机器人'],
 'dis.botHint': ['Opcional: corre o bot incluído no repositório num servidor com Node — responde a !carsai stats/cursos/top/cert com dados públicos da plataforma.', 'Optional: run the bot included in the repo on a server with Node — it answers !carsai stats/courses/top/cert with public platform data.', 'Opcional: ejecuta el bot incluido en el repo en un servidor con Node — responde a !carsai stats/cursos/top/cert con datos públicos de la plataforma.', 'Optionnel : lance le bot inclus dans le dépôt sur un serveur avec Node — il répond à !carsai stats/cours/top/cert avec les données publiques.', 'Optional: starte den im Repo enthaltenen Bot auf einem Server mit Node — er antwortet auf !carsai stats/kurse/top/cert mit öffentlichen Daten.', 'اختياري: شغّل البوت المرفق في المستودع على خادم به Node — يجيب على أوامر !carsai ببيانات المنصة العامة.', 'Hiari: endesha boti iliyomo kwenye hazina kwenye seva yenye Node — inajibu amri za !carsai kwa data za umma.', '可选：在装有 Node 的服务器上运行仓库自带的机器人 — 用平台公开数据响应 !carsai 命令。'],
 # aula prévia
 'co.previewSwitch': ['Aula prévia (grátis para visitantes)', 'Preview lesson (free for visitors)', 'Lección de vista previa (gratis para visitantes)', 'Leçon d’aperçu (gratuite pour les visiteurs)', 'Vorschau-Lektion (kostenlos für Besucher)', 'درس معاينة (مجاني للزوار)', 'Somo la uhakiki (bure kwa wageni)', '预览课（访客免费）'],
 'co.pdfInCourse': ['O PDF está disponível dentro do curso, após a inscrição.', 'The PDF is available inside the course, after enrolling.', 'El PDF está disponible dentro del curso, tras inscribirse.', 'Le PDF est disponible dans le cours, après l’inscription.', 'Das PDF ist im Kurs nach der Einschreibung verfügbar.', 'ملف PDF متاح داخل الدورة بعد التسجيل.', 'PDF inapatikana ndani ya kozi baada ya kujisajili.', 'PDF 在报名后可在课程内查看。'],
 'co.quizInCourse': ['O quiz está disponível dentro do curso, após a inscrição.', 'The quiz is available inside the course, after enrolling.', 'El quiz está disponible dentro del curso, tras inscribirse.', 'Le quiz est disponible dans le cours, après l’inscription.', 'Das Quiz ist im Kurs nach der Einschreibung verfügbar.', 'الاختبار متاح داخل الدورة بعد التسجيل.', 'Jaribio linapatikana ndani ya kozi baada ya kujisajili.', '测验在报名后可在课程内进行。'],
}

# ── CORRECÇÃO de contaminação: reescritos nas 8 línguas (esquema 25/30%) ─────
FIX = {
 'wd.rulesBody': {
  'pt': 'As taxas da plataforma (cursos: 25% verificado · 30% não verificado · instituição: 15/20% plataforma + 10% instituição · materiais: 15%) são descontadas antes do crédito — só vês e sacas a tua parte.',
  'en': 'The platform fees (courses: 25% verified · 30% unverified · institution: 15/20% platform + 10% institution · materials: 15%) are deducted before credit — you only see and withdraw your share.',
  'es': 'Las tasas de la plataforma (cursos: 25% verificado · 30% no verificado · institución: 15/20% plataforma + 10% institución · materiales: 15%) se descuentan antes del abono — solo ves y retiras tu parte.',
  'fr': 'Les frais de la plateforme (cours : 25 % vérifié · 30 % non vérifié · institution : 15/20 % plateforme + 10 % institution · matériaux : 15 %) sont déduits avant le crédit — tu ne vois et ne retires que ta part.',
  'de': 'Die Plattformgebühren (Kurse: 25 % verifiziert · 30 % nicht verifiziert · Institution: 15/20 % Plattform + 10 % Institution · Materialien: 15 %) werden vor der Gutschrift abgezogen — du siehst und hebst nur deinen Anteil ab.',
  'ar': 'تُخصم رسوم المنصة (الدورات: 25% موثّق · 30% غير موثّق · المؤسسة: 15/20% للمنصة + 10% للمؤسسة · المواد: 15%) قبل الإضافة — ترى وتسحب نصيبك فقط.',
  'sw': 'Ada za jukwaa (kozi: 25% aliyeidhinishwa · 30% asiyeidhinishwa · taasisi: 15/20% jukwaa + 10% taasisi · vifaa: 15%) zinakatwa kabla ya kuingizwa — unaona na kutoa sehemu yako tu.',
  'zh': '平台费用（课程：已认证 25% · 未认证 30% · 机构：15/20% 平台 + 10% 机构 · 资料：15%）在入账前扣除 — 你只能查看和提取自己的份额。',
 },
 'wd.instCommission': {
  'pt': 'Receitas da tua instituição (dono)', 'en': 'Your institution revenue (owner)', 'es': 'Ingresos de tu institución (dueño)',
  'fr': 'Revenus de ton institution (propriétaire)', 'de': 'Einnahmen deiner Institution (Inhaber)', 'ar': 'إيرادات مؤسستك (المالك)',
  'sw': 'Mapato ya taasisi yako (mmiliki)', 'zh': '你机构的收入（所有者）',
 },
 'ky.verifiedDesc': {
  'pt': 'Tens o selo azul, taxa de plataforma reduzida e podes vender materiais pagos.',
  'en': 'You have the blue badge, a lower platform fee and can sell paid materials.',
  'es': 'Tienes el sello azul, tasa de plataforma reducida y puedes vender materiales de pago.',
  'fr': 'Tu as le badge bleu, des frais réduits et tu peux vendre des matériaux payants.',
  'de': 'Du hast das blaue Abzeichen, eine niedrigere Plattformgebühr und kannst kostenpflichtige Materialien verkaufen.',
  'ar': 'لديك الشارة الزرقاء ورسوم منصة مخفّضة ويمكنك بيع مواد مدفوعة.',
  'sw': 'Una beji ya bluu, ada ndogo ya jukwaa, na unaweza kuuza vifaa vya kulipiwa.',
  'zh': '你已拥有蓝色徽章、更低的平台费率，并可出售付费资料。',
 },
 'ky.unverifiedDesc': {
  'pt': 'Envia os teus documentos para desbloquear o selo de verificação e taxas melhores.',
  'en': 'Submit your documents to unlock the verified badge and better rates.',
  'es': 'Envía tus documentos para desbloquear el sello de verificación y mejores tasas.',
  'fr': 'Envoie tes documents pour débloquer le badge vérifié et de meilleurs tarifs.',
  'de': 'Reiche deine Dokumente ein, um das Verifizierungsabzeichen und bessere Gebühren freizuschalten.',
  'ar': 'أرسل مستنداتك لفتح شارة التوثيق ورسوم أفضل.',
  'sw': 'Tuma hati zako ili kupata beji ya uthibitisho na ada bora.',
  'zh': '提交你的文件以解锁认证徽章和更优惠费率。',
 },
 'ky.limit1': {
  'pt': 'Taxa de plataforma de 25% nos cursos (não verificado 30%) · materiais 15%',
  'en': 'Platform fee of 25% on courses (unverified 30%) · materials 15%',
  'es': 'Tasa de plataforma del 25% en cursos (no verificado 30%) · materiales 15%',
  'fr': 'Frais de plateforme de 25 % sur les cours (non vérifié 30 %) · matériaux 15 %',
  'de': 'Plattformgebühr von 25 % bei Kursen (nicht verifiziert 30 %) · Materialien 15 %',
  'ar': 'رسوم المنصة 25% على الدورات (غير الموثّق 30%) · المواد 15%',
  'sw': 'Ada ya jukwaa 25% kwenye kozi (asiyeidhinishwa 30%) · vifaa 15%',
  'zh': '课程平台费 25%（未认证 30%）· 资料 15%',
 },
 'ins.subtitle': {
  'pt': 'Cria a tua instituição ou entra numa existente — formadores de instituição pagam taxas menores e são pagos pela instituição',
  'en': 'Create your institution or join an existing one — institution instructors have lower fees and are paid by the institution',
  'es': 'Crea tu institución o únete a una existente — los formadores de institución pagan menos tasas y les paga la institución',
  'fr': 'Crée ton institution ou rejoins-en une existante — les formateurs d’institution paient moins de frais et sont payés par l’institution',
  'de': 'Gründe deine Institution oder tritt einer bestehenden bei — Institutionstrainer zahlen weniger Gebühren und werden von der Institution bezahlt',
  'ar': 'أنشئ مؤسستك أو انضم إلى مؤسسة قائمة — مدرّبو المؤسسة يدفعون رسوماً أقل وتدفع لهم المؤسسة',
  'sw': 'Unda taasisi yako au jiunge na iliyopo — wakufunzi wa taasisi wanalipa ada ndogo na wanalipwa na taasisi',
  'zh': '创建你的机构或加入现有机构 — 机构讲师费率更低，由机构直接支付',
 },
 'ins.benefitsDesc': {
  'pt': 'Taxa total de 25% (15% plataforma + 10% instituição) em vez de 30%; a instituição recebe 10% e paga aos formadores.',
  'en': 'Total fee of 25% (15% platform + 10% institution) instead of 30%; the institution receives 10% and pays the instructors.',
  'es': 'Tasa total del 25% (15% plataforma + 10% institución) en vez del 30%; la institución recibe el 10% y paga a los formadores.',
  'fr': 'Frais total de 25 % (15 % plateforme + 10 % institution) au lieu de 30 % ; l’institution reçoit 10 % et paie les formateurs.',
  'de': 'Gesamtgebühr von 25 % (15 % Plattform + 10 % Institution) statt 30 %; die Institution erhält 10 % und bezahlt die Trainer.',
  'ar': 'رسوم إجمالية 25% (15% للمنصة + 10% للمؤسسة) بدلاً من 30%؛ تستلم المؤسسة 10% وتدفع للمدرّبين.',
  'sw': 'Ada ya jumla 25% (15% jukwaa + 10% taasisi) badala ya 30%; taasisi inapokea 10% na inawalipa wakufunzi.',
  'zh': '总费用 25%（平台 15% + 机构 10%）而非 30%；机构获得 10% 并直接支付讲师。',
 },
 'ins.commissionNote': {
  'pt': 'taxa da instituição: 10%', 'en': 'institution fee: 10%', 'es': 'tasa de la institución: 10%',
  'fr': 'frais de l’institution : 10 %', 'de': 'Institutionsgebühr: 10 %', 'ar': 'رسوم المؤسسة: 10%',
  'sw': 'ada ya taasisi: 10%', 'zh': '机构费用：10%',
 },
 'cm.nav': {
  'pt': 'Taxas', 'en': 'Fees', 'es': 'Tasas', 'fr': 'Frais', 'de': 'Gebühren', 'ar': 'الرسوم', 'sw': 'Ada', 'zh': '费用',
 },
 'cm.title': {
  'pt': 'Taxas da plataforma', 'en': 'Platform fees', 'es': 'Tasas de la plataforma', 'fr': 'Frais de la plateforme',
  'de': 'Plattformgebühren', 'ar': 'رسوم المنصة', 'sw': 'Ada za jukwaa', 'zh': '平台费用',
 },
 'cm.subtitle': {
  'pt': 'Divisão das receitas entre plataforma, instituições e formadores', 'en': 'Revenue split between platform, institutions and instructors',
  'es': 'Reparto de ingresos entre plataforma, instituciones y formadores', 'fr': 'Partage des revenus entre plateforme, institutions et formateurs',
  'de': 'Aufteilung der Einnahmen zwischen Plattform, Institutionen und Trainern', 'ar': 'توزيع الإيرادات بين المنصة والمؤسسات والمدرّبين',
  'sw': 'Mgawanyo wa mapato kati ya jukwaa, taasisi na wakufunzi', 'zh': '平台、机构与讲师之间的收入分成',
 },
 'cm.rulesTitle': {
  'pt': 'As tuas taxas', 'en': 'Your fees', 'es': 'Tus tasas', 'fr': 'Tes frais', 'de': 'Deine Gebühren',
  'ar': 'رسومك', 'sw': 'Ada zako', 'zh': '你的费用',
 },
 'cm.rulesVerified': {
  'pt': 'Verificado: a plataforma fica com 25% de cada inscrição paga (15% + 10% da instituição se pertenceres a uma).',
  'en': 'Verified: the platform keeps 25% of each paid enrollment (15% + 10% institution if you belong to one).',
  'es': 'Verificado: la plataforma se queda con el 25% de cada inscripción pagada (15% + 10% de la institución si perteneces a una).',
  'fr': 'Vérifié : la plateforme garde 25 % de chaque inscription payée (15 % + 10 % d’institution si tu en fais partie).',
  'de': 'Verifiziert: Die Plattform behält 25 % jeder bezahlten Einschreibung (15 % + 10 % Institution bei Mitgliedschaft).',
  'ar': 'موثّق: تحتفظ المنصة بنسبة 25% من كل تسجيل مدفوع (15% + 10% للمؤسسة إن كنت عضواً).',
  'sw': 'Imeidhinishwa: jukwaa linashikilia 25% ya kila usajili uliolipiwa (15% + 10% taasisi ukiwa mwanachama).',
  'zh': '已认证：平台保留每笔付费报名的 25%（如属机构则 15% + 机构 10%）。',
 },
 'cm.rulesUnverified': {
  'pt': 'Não verificado: a plataforma fica com 30% de cada inscrição paga (20% + 10% da instituição se pertenceres a uma). Envia a verificação para pagar menos.',
  'en': 'Unverified: the platform keeps 30% of each paid enrollment (20% + 10% institution if you belong to one). Submit verification to pay less.',
  'es': 'No verificado: la plataforma se queda con el 30% de cada inscripción pagada (20% + 10% de la institución si perteneces a una). Envía la verificación para pagar menos.',
  'fr': 'Non vérifié : la plateforme garde 30 % de chaque inscription payée (20 % + 10 % d’institution si tu en fais partie). Envoie la vérification pour payer moins.',
  'de': 'Nicht verifiziert: Die Plattform behält 30 % jeder bezahlten Einschreibung (20 % + 10 % Institution bei Mitgliedschaft). Reiche die Verifizierung ein, um weniger zu zahlen.',
  'ar': 'غير موثّق: تحتفظ المنصة بنسبة 30% من كل تسجيل مدفوع (20% + 10% للمؤسسة إن كنت عضواً). قدّم التوثيق لتدفع أقل.',
  'sw': 'Haujaidhinishwa: jukwaa linashikilia 30% ya kila usajili uliolipiwa (20% + 10% taasisi ukiwa mwanachama). Tuma uthibitisho ili ulipe kidogo.',
  'zh': '未认证：平台保留每笔付费报名的 30%（如属机构则 20% + 机构 10%）。提交认证可降低费率。',
 },
 'cm.rulesInstitution': {
  'pt': 'Formadores de instituição: a instituição recebe 10% + a tua parte, e paga-te directamente.',
  'en': 'Institution instructors: the institution receives 10% + your share, and pays you directly.',
  'es': 'Formadores de institución: la institución recibe el 10% + tu parte, y te paga directamente.',
  'fr': 'Formateurs d’institution : l’institution reçoit 10 % + ta part, et te paie directement.',
  'de': 'Institutionstrainer: Die Institution erhält 10 % + deinen Anteil und bezahlt dich direkt.',
  'ar': 'مدرّبو المؤسسة: تستلم المؤسسة 10% + نصيبك وتدفع لك مباشرة.',
  'sw': 'Wakufunzi wa taasisi: taasisi inapokea 10% + sehemu yako, na inakulipa moja kwa moja.',
  'zh': '机构讲师：机构获得 10% + 你的份额，并直接向你支付。',
 },
}

def esc(v: str) -> str:
    return v.replace('\\', '\\\\').replace("'", "\\'")

LANG_ORDER = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']
FILE_OBJECTS = {1: [('PT', 'pt'), ('EN', 'en'), ('ES', 'es')],
                2: [('FR', 'fr'), ('DE', 'de'), ('AR', 'ar')],
                3: [('SW', 'sw'), ('ZH', 'zh')]}
FILES = {1: ROOT / 'src/lib/i18n/dicts-1.ts', 2: ROOT / 'src/lib/i18n/dicts-2.ts', 3: ROOT / 'src/lib/i18n/dicts-3.ts'}

added_count = 0
fixed_count = 0
for fi, objects in FILE_OBJECTS.items():
    path = FILES[fi]
    src = path.read_text(encoding='utf-8')
    for obj_name, lang in objects:
        li = LANG_ORDER.index(lang)
        start = src.find(f'export const {obj_name}: Dict = {{')
        if start < 0:
            print(f'ERRO: objecto {obj_name} não encontrado'); sys.exit(1)
        nxt = src.find('\nexport const', start + 10)
        seg_end = nxt if nxt > 0 else len(src)
        seg = src[start:seg_end]

        # 1) chaves novas (injecta antes de fechar o objecto)
        new_entries = []
        for key, vals in K.items():
            if f"'{key}':" not in seg:
                new_entries.append(f"'{key}': '{esc(vals[li])}'")
        if new_entries:
            inject = '\n  // v2.38\n  ' + ',\n  '.join(new_entries) + ',\n'
            close = seg.rfind('}')
            seg = seg[:close] + inject + seg[close:]
            added_count += len(new_entries)

        # 2) correcções (substitui o valor existente)
        for key, vals in FIX.items():
            pat = re.compile(rf"'{re.escape(key)}':\s*'(?:[^'\\]|\\.)*'")
            m = pat.search(seg)
            if m:
                seg = pat.sub(f"'{key}': '{esc(vals[lang])}'", seg, count=1)
                fixed_count += 1

        src = src[:start] + seg + src[seg_end:]
    path.write_text(src, encoding='utf-8')

print(f'chaves novas adicionadas: {added_count} (esperado {len(K) * 8})')
print(f'valores corrigidos: {fixed_count} (esperado {len(FIX) * 8})')
ok = added_count == len(K) * 8 and fixed_count == len(FIX) * 8
print('OK' if ok else '⚠️ VERIFICAR')
sys.exit(0 if ok else 1)
