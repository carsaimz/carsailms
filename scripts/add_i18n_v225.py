#!/usr/bin/env python3
# Carsai LMS v2.25 — adiciona chaves i18n novas (checkout de matrícula, progressão de aulas,
# perfil público do formador, wizard com ambiente, nota de projecto) aos 8 idiomas
import re

BLOCKS = {
"PT": """
  // v2.25 — Checkout de matrícula
  'ck.title': 'Finalizar matrícula', 'ck.summary': 'Resumo do pedido',
  'ck.subtotal': 'Preço base', 'ck.total': 'Total',
  'ck.method': 'Método de pagamento', 'ck.secure': 'Pagamento seguro — os segredos ficam no servidor.',
  'ck.autoDesc': 'Confirmação imediata pelo provedor', 'ck.manualTitle': 'Transferência / comprovativo',
  'ck.manualDesc': 'Fica pendente até aprovação', 'ck.autoReturn': 'Depois de pagar, voltas automaticamente como aprovado ou cancelado.',
  'ck.noAuto': 'Nenhum método automático activo — usa a transferência manual ou contacta a administração.',
  'ck.noManual': 'Nenhum método manual configurado — usa o pagamento automático.',
  'ck.sendPending': 'Enviar e ficar pendente',
  'ck.pendingInfo': 'O pagamento fica pendente — depois de enviares o comprovativo (ou confirmares no telefone), a equipa aprova e o curso abre.',
  'ck.enrolled': 'Já estás inscrito neste curso', 'ck.backToCourse': 'Voltar ao curso',
  // v2.25 — Progressão de aulas
  'lk.locked': 'Bloqueada', 'lk.completeFirst': 'Conclui as aulas anteriores para desbloquear esta.',
  'lk.autoComplete': 'A aula de vídeo é concluída automaticamente quando assistes 100%.',
  // v2.25 — Perfil público do formador
  'ip.notFound': 'Formador não encontrado', 'ip.joinedOn': 'Na plataforma desde',
  'ip.courses': 'Cursos', 'ip.students': 'Estudantes', 'ip.lessons': 'Aulas', 'ip.rating': 'Avaliação média',
  'ip.coursesBy': 'Cursos de {name}', 'ip.noCourses': 'Este formador ainda não tem cursos publicados.',
  // v2.25 — Wizard com ambiente
  'wz.envSchemaHint': 'O schema aplica-se com as credenciais do ambiente (.env local / Vercel) — sem SQL Editor.',
  // v2.25 — Nota oficial
  'f.projectNote': 'Carsai Mozambique, Carsai LMS e CarsaiDev são projectos independentes — não são empresas registadas.',
""",
"EN": """
  // v2.25 — Enrollment checkout
  'ck.title': 'Checkout', 'ck.summary': 'Order summary',
  'ck.subtotal': 'Base price', 'ck.total': 'Total',
  'ck.method': 'Payment method', 'ck.secure': 'Secure payment — secrets stay on the server.',
  'ck.autoDesc': 'Instant confirmation by the provider', 'ck.manualTitle': 'Transfer / receipt',
  'ck.manualDesc': 'Stays pending until approval', 'ck.autoReturn': 'After paying you return automatically as approved or cancelled.',
  'ck.noAuto': 'No automatic method active — use the manual transfer or contact the administration.',
  'ck.noManual': 'No manual method configured — use automatic payment.',
  'ck.sendPending': 'Send and keep pending',
  'ck.pendingInfo': 'The payment stays pending — after you send the receipt (or confirm on your phone), the team approves it and the course opens.',
  'ck.enrolled': 'You are already enrolled in this course', 'ck.backToCourse': 'Back to course',
  // v2.25 — Lesson progression
  'lk.locked': 'Locked', 'lk.completeFirst': 'Complete the previous lessons to unlock this one.',
  'lk.autoComplete': 'Video lessons are automatically completed when you watch 100%.',
  // v2.25 — Public instructor profile
  'ip.notFound': 'Instructor not found', 'ip.joinedOn': 'On the platform since',
  'ip.courses': 'Courses', 'ip.students': 'Students', 'ip.lessons': 'Lessons', 'ip.rating': 'Average rating',
  'ip.coursesBy': 'Courses by {name}', 'ip.noCourses': 'This instructor has no published courses yet.',
  // v2.25 — Wizard with environment
  'wz.envSchemaHint': 'The schema is applied using environment credentials (.env local / Vercel) — no SQL Editor needed.',
  // v2.25 — Official note
  'f.projectNote': 'Carsai Mozambique, Carsai LMS and CarsaiDev are independent projects — they are not registered companies.',
""",
"ES": """
  // v2.25 — Pago de la inscripción
  'ck.title': 'Finalizar inscripción', 'ck.summary': 'Resumen del pedido',
  'ck.subtotal': 'Precio base', 'ck.total': 'Total',
  'ck.method': 'Método de pago', 'ck.secure': 'Pago seguro — los secretos quedan en el servidor.',
  'ck.autoDesc': 'Confirmación inmediata del proveedor', 'ck.manualTitle': 'Transferencia / comprobante',
  'ck.manualDesc': 'Queda pendiente hasta la aprobación', 'ck.autoReturn': 'Después de pagar vuelves automáticamente como aprobado o cancelado.',
  'ck.noAuto': 'Ningún método automático activo — usa la transferencia manual o contacta con la administración.',
  'ck.noManual': 'Ningún método manual configurado — usa el pago automático.',
  'ck.sendPending': 'Enviar y quedar pendiente',
  'ck.pendingInfo': 'El pago queda pendiente — después de enviar el comprobante (o confirmar en el teléfono), el equipo lo aprueba y el curso se abre.',
  'ck.enrolled': 'Ya estás inscrito en este curso', 'ck.backToCourse': 'Volver al curso',
  // v2.25 — Progresión de lecciones
  'lk.locked': 'Bloqueada', 'lk.completeFirst': 'Completa las lecciones anteriores para desbloquear esta.',
  'lk.autoComplete': 'Las lecciones de vídeo se completan automáticamente al ver el 100%.',
  // v2.25 — Perfil público del formador
  'ip.notFound': 'Formador no encontrado', 'ip.joinedOn': 'En la plataforma desde',
  'ip.courses': 'Cursos', 'ip.students': 'Estudiantes', 'ip.lessons': 'Lecciones', 'ip.rating': 'Valoración media',
  'ip.coursesBy': 'Cursos de {name}', 'ip.noCourses': 'Este formador todavía no tiene cursos publicados.',
  // v2.25 — Asistente con entorno
  'wz.envSchemaHint': 'El esquema se aplica con las credenciales del entorno (.env local / Vercel) — sin editor SQL.',
  // v2.25 — Nota oficial
  'f.projectNote': 'Carsai Mozambique, Carsai LMS y CarsaiDev son proyectos independientes — no son empresas registradas.',
""",
"FR": """
  // v2.25 — Paiement de l'inscription
  'ck.title': 'Finaliser l\\'inscription', 'ck.summary': 'Récapitulatif de la commande',
  'ck.subtotal': 'Prix de base', 'ck.total': 'Total',
  'ck.method': 'Moyen de paiement', 'ck.secure': 'Paiement sécurisé — les secrets restent sur le serveur.',
  'ck.autoDesc': 'Confirmation immédiate par le fournisseur', 'ck.manualTitle': 'Virement / justificatif',
  'ck.manualDesc': 'Reste en attente jusqu\\'à validation', 'ck.autoReturn': 'Après le paiement, tu reviens automatiquement comme approuvé ou annulé.',
  'ck.noAuto': 'Aucun moyen automatique actif — utilise le virement manuel ou contacte l\\'administration.',
  'ck.noManual': 'Aucun moyen manuel configuré — utilise le paiement automatique.',
  'ck.sendPending': 'Envoyer et laisser en attente',
  'ck.pendingInfo': 'Le paiement reste en attente — après l\\'envoi du justificatif (ou la confirmation sur ton téléphone), l\\'équipe valide et le cours s\\'ouvre.',
  'ck.enrolled': 'Tu es déjà inscrit à ce cours', 'ck.backToCourse': 'Retour au cours',
  // v2.25 — Progression des leçons
  'lk.locked': 'Verrouillée', 'lk.completeFirst': 'Termine les leçons précédentes pour déverrouiller celle-ci.',
  'lk.autoComplete': 'Les leçons vidéo sont terminées automatiquement quand tu regardes 100%.',
  // v2.25 — Profil public du formateur
  'ip.notFound': 'Formateur introuvable', 'ip.joinedOn': 'Sur la plateforme depuis',
  'ip.courses': 'Cours', 'ip.students': 'Étudiants', 'ip.lessons': 'Leçons', 'ip.rating': 'Note moyenne',
  'ip.coursesBy': 'Cours de {name}', 'ip.noCourses': 'Ce formateur n\\'a pas encore de cours publiés.',
  // v2.25 — Assistant avec environnement
  'wz.envSchemaHint': 'Le schéma est appliqué avec les identifiants de l\\'environnement (.env local / Vercel) — sans éditeur SQL.',
  // v2.25 — Note officielle
  'f.projectNote': 'Carsai Mozambique, Carsai LMS et CarsaiDev sont des projets indépendants — ce ne sont pas des entreprises enregistrées.',
""",
"DE": """
  // v2.25 — Kursanmeldung: Checkout
  'ck.title': 'Anmeldung abschliessen', 'ck.summary': 'Bestellübersicht',
  'ck.subtotal': 'Grundpreis', 'ck.total': 'Gesamt',
  'ck.method': 'Zahlungsmethode', 'ck.secure': 'Sichere Zahlung — Geheimnisse bleiben auf dem Server.',
  'ck.autoDesc': 'Sofortige Bestätigung durch den Anbieter', 'ck.manualTitle': 'Überweisung / Beleg',
  'ck.manualDesc': 'Bleibt bis zur Freigabe ausstehend', 'ck.autoReturn': 'Nach der Zahlung kehrst du automatisch als genehmigt oder abgebrochen zurück.',
  'ck.noAuto': 'Keine automatische Methode aktiv — nutze die manuelle Überweisung oder kontaktiere die Verwaltung.',
  'ck.noManual': 'Keine manuelle Methode konfiguriert — nutze die automatische Zahlung.',
  'ck.sendPending': 'Senden und ausstehend lassen',
  'ck.pendingInfo': 'Die Zahlung bleibt ausstehend — nach dem Senden des Belegs (oder der Bestätigung am Telefon) gibt das Team frei und der Kurs öffnet sich.',
  'ck.enrolled': 'Du bist bereits in diesem Kurs angemeldet', 'ck.backToCourse': 'Zurück zum Kurs',
  // v2.25 — Lernfortschritt
  'lk.locked': 'Gesperrt', 'lk.completeFirst': 'Schliesse die vorherigen Lektionen ab, um diese freizuschalten.',
  'lk.autoComplete': 'Videolektionen werden automatisch abgeschlossen, wenn du 100% ansiehst.',
  // v2.25 — Öffentliches Dozentenprofil
  'ip.notFound': 'Dozent nicht gefunden', 'ip.joinedOn': 'Auf der Plattform seit',
  'ip.courses': 'Kurse', 'ip.students': 'Studierende', 'ip.lessons': 'Lektionen', 'ip.rating': 'Durchschnittsbewertung',
  'ip.coursesBy': 'Kurse von {name}', 'ip.noCourses': 'Dieser Dozent hat noch keine veröffentlichten Kurse.',
  // v2.25 — Assistent mit Umgebung
  'wz.envSchemaHint': 'Das Schema wird mit den Umgebungs-Zugangsdaten (.env lokal / Vercel) angewendet — ohne SQL-Editor.',
  // v2.25 — Offizieller Hinweis
  'f.projectNote': 'Carsai Mozambique, Carsai LMS und CarsaiDev sind unabhängige Projekte — keine eingetragenen Unternehmen.',
""",
"AR": """
  // v2.25 — الدفع عند التسجيل
  'ck.title': 'إتمام التسجيل', 'ck.summary': 'ملخص الطلب',
  'ck.subtotal': 'السعر الأساسي', 'ck.total': 'الإجمالي',
  'ck.method': 'طريقة الدفع', 'ck.secure': 'دفع آمن — البيانات السرية تبقى على الخادم.',
  'ck.autoDesc': 'تأكيد فوري من المزود', 'ck.manualTitle': 'تحويل / إيصال',
  'ck.manualDesc': 'يبقى معلقاً حتى الموافقة', 'ck.autoReturn': 'بعد الدفع تعود تلقائياً كمقبول أو ملغى.',
  'ck.noAuto': 'لا توجد طريقة تلقائية مفعّلة — استخدم التحويل اليدوي أو تواصل مع الإدارة.',
  'ck.noManual': 'لا توجد طريقة يدوية مُهيأة — استخدم الدفع التلقائي.',
  'ck.sendPending': 'إرسال والبقاء معلقاً',
  'ck.pendingInfo': 'يبقى الدفع معلقاً — بعد إرسال الإيصال (أو التأكيد على الهاتف)، توافق عليه الفريق ويُفتح الكورس.',
  'ck.enrolled': 'أنت مسجل بالفعل في هذا الكورس', 'ck.backToCourse': 'العودة إلى الكورس',
  // v2.25 — تقدم الدروس
  'lk.locked': 'مقفل', 'lk.completeFirst': 'أكمل الدروس السابقة لفتح هذا الدرس.',
  'lk.autoComplete': 'تكتمل دروس الفيديو تلقائياً عند مشاهدة 100%.',
  // v2.25 — الملف العام للمدرب
  'ip.notFound': 'المدرب غير موجود', 'ip.joinedOn': 'على المنصة منذ',
  'ip.courses': 'الكورسات', 'ip.students': 'الطلاب', 'ip.lessons': 'الدروس', 'ip.rating': 'متوسط التقييم',
  'ip.coursesBy': 'كورسات {name}', 'ip.noCourses': 'لا يوجد لدى هذا المدرب كورسات منشورة بعد.',
  // v2.25 — المعالج مع البيئة
  'wz.envSchemaHint': 'يُطبق المخطط باستخدام بيانات البيئة (.env المحلي / Vercel) — بدون محرر SQL.',
  // v2.25 — ملاحظة رسمية
  'f.projectNote': 'Carsai Mozambique وCarsai LMS وCarsaiDev مشاريع مستقلة — وليست شركات مسجلة.',
""",
"SW": """
  // v2.25 — Malipo ya usajili
  'ck.title': 'Kamilisha usajili', 'ck.summary': 'Muhtasari wa oda',
  'ck.subtotal': 'Bei ya msingi', 'ck.total': 'Jumla',
  'ck.method': 'Njia ya malipo', 'ck.secure': 'Malipo salama — siri zinabaki kwenye seva.',
  'ck.autoDesc': 'Uthibitisho wa papo hapo kutoka kwa mtoa huduma', 'ck.manualTitle': 'Uhamisho / uthibitisho',
  'ck.manualDesc': 'Unasubiri hadi kuidhinishwa', 'ck.autoReturn': 'Baada ya kulipa unarudi kiotomatiki kama umekubaliwa au kufutwa.',
  'ck.noAuto': 'Hakuna njia ya kiotomatiki iliyo hai — tumia uhamisho wa mkono au wasiliana na utawala.',
  'ck.noManual': 'Hakuna njia ya mkono iliyosanidiwa — tumia malipo ya kiotomatiki.',
  'ck.sendPending': 'Tuma na usubiri',
  'ck.pendingInfo': 'Malipo yanabaki yasubiri — baada ya kutuma uthibitisho (au kuthibitisha kwenye simu), timu inaidhinisha na kozi inafunguka.',
  'ck.enrolled': 'Umejiandikisha tayari kwenye kozi hii', 'ck.backToCourse': 'Rudi kwenye kozi',
  // v2.25 — Maendeleo ya masomo
  'lk.locked': 'Imefungwa', 'lk.completeFirst': 'Kamilisha masomo yaliyotangulia ili kufungua hili.',
  'lk.autoComplete': 'Masomo ya video hukamilika kiotomatiki unapowaza 100%.',
  // v2.25 — Wasifu wa umma wa mwalimu
  'ip.notFound': 'Mwalimu hajapatikana', 'ip.joinedOn': 'Kwenye jukwaa tangu',
  'ip.courses': 'Kozi', 'ip.students': 'Wanafunzi', 'ip.lessons': 'Masomo', 'ip.rating': 'Wastani wa tathmini',
  'ip.coursesBy': 'Kozi za {name}', 'ip.noCourses': 'Mwalimu huu bado hana kozi zilizochapishwa.',
  // v2.25 — Wizard na mazingira
  'wz.envSchemaHint': 'Muundo unatumika kwa vitambulisho vya mazingira (.env ya ndani / Vercel) — bila kihariri cha SQL.',
  // v2.25 — Taarifa rasmi
  'f.projectNote': 'Carsai Mozambique, Carsai LMS na CarsaiDev ni miradi huru — si kampuni zilizosajiliwa.',
""",
"ZH": """
  // v2.25 — 报名结账
  'ck.title': '完成报名', 'ck.summary': '订单摘要',
  'ck.subtotal': '基础价格', 'ck.total': '合计',
  'ck.method': '支付方式', 'ck.secure': '安全支付——密钥仅保存在服务器。',
  'ck.autoDesc': '服务商即时确认', 'ck.manualTitle': '转账 / 凭证',
  'ck.manualDesc': '在批准前保持待处理', 'ck.autoReturn': '支付后自动返回，显示已批准或已取消。',
  'ck.noAuto': '没有启用的自动方式——请使用手动转账或联系管理员。',
  'ck.noManual': '没有配置手动方式——请使用自动支付。',
  'ck.sendPending': '发送并保持待处理',
  'ck.pendingInfo': '支付保持待处理——发送凭证（或在手机上确认）后，团队批准即可打开课程。',
  'ck.enrolled': '你已报名此课程', 'ck.backToCourse': '返回课程',
  // v2.25 — 课程进度
  'lk.locked': '已锁定', 'lk.completeFirst': '先完成前面的课程才能解锁本课。',
  'lk.autoComplete': '视频课程在观看 100% 后自动标记完成。',
  // v2.25 — 讲师公开主页
  'ip.notFound': '未找到讲师', 'ip.joinedOn': '入驻平台时间',
  'ip.courses': '课程', 'ip.students': '学员', 'ip.lessons': '课时', 'ip.rating': '平均评分',
  'ip.coursesBy': '{name} 的课程', 'ip.noCourses': '该讲师还没有发布课程。',
  // v2.25 — 使用环境变量的向导
  'wz.envSchemaHint': '使用环境凭据（本地 .env / Vercel）应用数据库结构——无需 SQL 编辑器。',
  // v2.25 — 官方说明
  'f.projectNote': 'Carsai Mozambique、Carsai LMS 和 CarsaiDev 是独立项目——不是注册公司。',
""",
}

# (file, export const NAME, idioma no BLOCKS)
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
    # idempotência: a chave já existe NESTE bloco de idioma (até ao próximo export const)?
    start = src.index(marker)
    nxt = src.find('export const', start + len(marker))
    seg = src[start:nxt if nxt > 0 else len(src)]
    if "'ck.title'" in seg:
        print(f'{path} [{const}]: chaves já presentes — a saltar')
        continue
    src = src.replace(marker, marker + BLOCKS[lang], 1)
    open(path, 'w').write(src)
    print(f'{path} [{const}]: +{len(NEW_KEYS)} chaves')

print('Concluído.')
