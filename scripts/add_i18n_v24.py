#!/usr/bin/env python3
# Carsai LMS v2.4 — adiciona chaves i18n novas (temas, ferramentas, wizard Vercel) aos 8 idiomas
import re

BLOCKS = {
"PT": """
  // v2.4 — temas
  'th.title': 'Tema', 'th.light': 'Claro', 'th.dark': 'Escuro', 'th.system': 'Sistema', 'th.accent': 'Cor de destaque',
  // v2.4 — ferramentas
  'tl.title': 'Ferramentas', 'tl.sub': 'Ferramentas de estudo gratuitas para acompanhar a tua aprendizagem.',
  'tl.pomodoro': 'Pomodoro', 'tl.flash': 'Flashcards', 'tl.notes': 'Notas', 'tl.verify': 'Verificar certificado',
  'tl.focus': 'Foco', 'tl.break': 'Pausa', 'tl.cycles': 'Ciclos concluídos', 'tl.pause': 'Pausar', 'tl.start': 'Iniciar', 'tl.reset': 'Reiniciar',
  'tl.focusMin': 'Minutos de foco', 'tl.breakMin': 'Minutos de pausa',
  'tl.front': 'Frente', 'tl.back': 'Verso', 'tl.addCard': 'Adicionar cartão', 'tl.tapFlip': 'Clica para virar', 'tl.noCards': 'Ainda não há flashcards — cria o primeiro acima.',
  'tl.notePlaceholder': 'Escreve uma nota rápida…', 'tl.addNote': 'Guardar nota', 'tl.noNotes': 'Sem notas guardadas neste dispositivo.',
  'tl.certCode': 'Código do certificado', 'tl.validCert': 'Certificado válido', 'tl.invalidCert': 'Certificado não encontrado',
  'tl.issued': 'Emitido em', 'tl.course': 'Curso', 'tl.verifyNote': 'O código aparece no PDF do certificado (formato CS-XXXX-XXXX). A verificação consulta o banco oficial da plataforma.',
  // v2.4 — wizard (Vercel primeiro)
  'wz.vercelFirstSub': 'Passo recomendado: liga a Vercel antes do banco de dados',
  'wz.vercelFirstNote': 'O token é usado apenas nesta sessão para sincronizar automaticamente as variáveis do Supabase no próximo passo — sem copiar nada à mão.',
  'wz.testConn': 'Testar ligação', 'wz.connOk': 'Ligação à Vercel OK',
  'wz.vercelSyncBtn': 'Sincronizar variáveis agora', 'wz.envSynced': 'Variáveis sincronizadas na Vercel',
  'wz.autoSyncNote': 'Ao continuar, as credenciais do Supabase serão guardadas automaticamente como variáveis de ambiente na Vercel.',
""",
"EN": """
  // v2.4 — themes
  'th.title': 'Theme', 'th.light': 'Light', 'th.dark': 'Dark', 'th.system': 'System', 'th.accent': 'Accent colour',
  // v2.4 — tools
  'tl.title': 'Tools', 'tl.sub': 'Free study tools to support your learning.',
  'tl.pomodoro': 'Pomodoro', 'tl.flash': 'Flashcards', 'tl.notes': 'Notes', 'tl.verify': 'Verify certificate',
  'tl.focus': 'Focus', 'tl.break': 'Break', 'tl.cycles': 'Completed cycles', 'tl.pause': 'Pause', 'tl.start': 'Start', 'tl.reset': 'Reset',
  'tl.focusMin': 'Focus minutes', 'tl.breakMin': 'Break minutes',
  'tl.front': 'Front', 'tl.back': 'Back', 'tl.addCard': 'Add card', 'tl.tapFlip': 'Tap to flip', 'tl.noCards': 'No flashcards yet — create the first one above.',
  'tl.notePlaceholder': 'Write a quick note…', 'tl.addNote': 'Save note', 'tl.noNotes': 'No notes saved on this device.',
  'tl.certCode': 'Certificate code', 'tl.validCert': 'Valid certificate', 'tl.invalidCert': 'Certificate not found',
  'tl.issued': 'Issued on', 'tl.course': 'Course', 'tl.verifyNote': 'The code appears on the certificate PDF (CS-XXXX-XXXX format). Verification queries the official platform database.',
  // v2.4 — wizard (Vercel first)
  'wz.vercelFirstSub': 'Recommended step: connect Vercel before the database',
  'wz.vercelFirstNote': 'The token is used only in this session to automatically sync the Supabase variables in the next step — no manual copying.',
  'wz.testConn': 'Test connection', 'wz.connOk': 'Vercel connection OK',
  'wz.vercelSyncBtn': 'Sync variables now', 'wz.envSynced': 'Variables synced to Vercel',
  'wz.autoSyncNote': 'When you continue, the Supabase credentials will be saved automatically as environment variables in Vercel.',
""",
"ES": """
  // v2.4 — temas
  'th.title': 'Tema', 'th.light': 'Claro', 'th.dark': 'Oscuro', 'th.system': 'Sistema', 'th.accent': 'Color de acento',
  // v2.4 — herramientas
  'tl.title': 'Herramientas', 'tl.sub': 'Herramientas de estudio gratuitas para apoyar tu aprendizaje.',
  'tl.pomodoro': 'Pomodoro', 'tl.flash': 'Flashcards', 'tl.notes': 'Notas', 'tl.verify': 'Verificar certificado',
  'tl.focus': 'Enfoque', 'tl.break': 'Descanso', 'tl.cycles': 'Ciclos completados', 'tl.pause': 'Pausar', 'tl.start': 'Iniciar', 'tl.reset': 'Reiniciar',
  'tl.focusMin': 'Minutos de enfoque', 'tl.breakMin': 'Minutos de descanso',
  'tl.front': 'Frente', 'tl.back': 'Reverso', 'tl.addCard': 'Añadir tarjeta', 'tl.tapFlip': 'Toca para girar', 'tl.noCards': 'Aún no hay flashcards — crea la primera arriba.',
  'tl.notePlaceholder': 'Escribe una nota rápida…', 'tl.addNote': 'Guardar nota', 'tl.noNotes': 'Sin notas guardadas en este dispositivo.',
  'tl.certCode': 'Código del certificado', 'tl.validCert': 'Certificado válido', 'tl.invalidCert': 'Certificado no encontrado',
  'tl.issued': 'Emitido el', 'tl.course': 'Curso', 'tl.verifyNote': 'El código aparece en el PDF del certificado (formato CS-XXXX-XXXX). La verificación consulta la base oficial de la plataforma.',
  // v2.4 — wizard (Vercel primero)
  'wz.vercelFirstSub': 'Paso recomendado: conecta Vercel antes de la base de datos',
  'wz.vercelFirstNote': 'El token se usa solo en esta sesión para sincronizar automáticamente las variables de Supabase en el siguiente paso — sin copiar nada a mano.',
  'wz.testConn': 'Probar conexión', 'wz.connOk': 'Conexión a Vercel OK',
  'wz.vercelSyncBtn': 'Sincronizar variables ahora', 'wz.envSynced': 'Variables sincronizadas en Vercel',
  'wz.autoSyncNote': 'Al continuar, las credenciales de Supabase se guardarán automáticamente como variables de entorno en Vercel.',
""",
"FR": """
  // v2.4 — thèmes
  'th.title': 'Thème', 'th.light': 'Clair', 'th.dark': 'Sombre', 'th.system': 'Système', 'th.accent': 'Couleur d\\u2019accent',
  // v2.4 — outils
  'tl.title': 'Outils', 'tl.sub': 'Outils d\\u2019étude gratuits pour soutenir votre apprentissage.',
  'tl.pomodoro': 'Pomodoro', 'tl.flash': 'Flashcards', 'tl.notes': 'Notes', 'tl.verify': 'Vérifier un certificat',
  'tl.focus': 'Concentration', 'tl.break': 'Pause', 'tl.cycles': 'Cycles terminés', 'tl.pause': 'Pause', 'tl.start': 'Démarrer', 'tl.reset': 'Réinitialiser',
  'tl.focusMin': 'Minutes de concentration', 'tl.breakMin': 'Minutes de pause',
  'tl.front': 'Recto', 'tl.back': 'Verso', 'tl.addCard': 'Ajouter une carte', 'tl.tapFlip': 'Toucher pour retourner', 'tl.noCards': 'Aucune flashcard — créez la première ci-dessus.',
  'tl.notePlaceholder': 'Écrivez une note rapide…', 'tl.addNote': 'Enregistrer la note', 'tl.noNotes': 'Aucune note enregistrée sur cet appareil.',
  'tl.certCode': 'Code du certificat', 'tl.validCert': 'Certificat valide', 'tl.invalidCert': 'Certificat introuvable',
  'tl.issued': 'Délivré le', 'tl.course': 'Cours', 'tl.verifyNote': 'Le code figure sur le PDF du certificat (format CS-XXXX-XXXX). La vérification interroge la base officielle de la plateforme.',
  // v2.4 — assistant (Vercel d'abord)
  'wz.vercelFirstSub': 'Étape recommandée : connectez Vercel avant la base de données',
  'wz.vercelFirstNote': 'Le token n\\u2019est utilisé que dans cette session pour synchroniser automatiquement les variables Supabase à l\\u2019étape suivante — sans copie manuelle.',
  'wz.testConn': 'Tester la connexion', 'wz.connOk': 'Connexion Vercel OK',
  'wz.vercelSyncBtn': 'Synchroniser les variables', 'wz.envSynced': 'Variables synchronisées sur Vercel',
  'wz.autoSyncNote': 'En continuant, les identifiants Supabase seront enregistrés automatiquement comme variables d\\u2019environnement dans Vercel.',
""",
"DE": """
  // v2.4 — Themes
  'th.title': 'Design', 'th.light': 'Hell', 'th.dark': 'Dunkel', 'th.system': 'System', 'th.accent': 'Akzentfarbe',
  // v2.4 — Werkzeuge
  'tl.title': 'Werkzeuge', 'tl.sub': 'Kostenlose Lernwerkzeuge zur Unterstützung Ihres Lernens.',
  'tl.pomodoro': 'Pomodoro', 'tl.flash': 'Lernkarten', 'tl.notes': 'Notizen', 'tl.verify': 'Zertifikat prüfen',
  'tl.focus': 'Fokus', 'tl.break': 'Pause', 'tl.cycles': 'Abgeschlossene Zyklen', 'tl.pause': 'Pause', 'tl.start': 'Start', 'tl.reset': 'Zurücksetzen',
  'tl.focusMin': 'Fokus-Minuten', 'tl.breakMin': 'Pausen-Minuten',
  'tl.front': 'Vorderseite', 'tl.back': 'Rückseite', 'tl.addCard': 'Karte hinzufügen', 'tl.tapFlip': 'Zum Umdrehen tippen', 'tl.noCards': 'Noch keine Lernkarten — erstellen Sie die erste oben.',
  'tl.notePlaceholder': 'Kurze Notiz schreiben…', 'tl.addNote': 'Notiz speichern', 'tl.noNotes': 'Keine Notizen auf diesem Gerät gespeichert.',
  'tl.certCode': 'Zertifikatscode', 'tl.validCert': 'Gültiges Zertifikat', 'tl.invalidCert': 'Zertifikat nicht gefunden',
  'tl.issued': 'Ausgestellt am', 'tl.course': 'Kurs', 'tl.verifyNote': 'Der Code steht auf dem Zertifikat-PDF (Format CS-XXXX-XXXX). Die Prüfung fragt die offizielle Datenbank der Plattform ab.',
  // v2.4 — Wizard (Vercel zuerst)
  'wz.vercelFirstSub': 'Empfohlener Schritt: Vercel vor der Datenbank verbinden',
  'wz.vercelFirstNote': 'Das Token wird nur in dieser Sitzung verwendet, um im nächsten Schritt die Supabase-Variablen automatisch zu synchronisieren — ohne manuelles Kopieren.',
  'wz.testConn': 'Verbindung testen', 'wz.connOk': 'Vercel-Verbindung OK',
  'wz.vercelSyncBtn': 'Variablen jetzt synchronisieren', 'wz.envSynced': 'Variablen mit Vercel synchronisiert',
  'wz.autoSyncNote': 'Beim Fortfahren werden die Supabase-Zugangsdaten automatisch als Umgebungsvariablen in Vercel gespeichert.',
""",
"AR": """
  // v2.4 — السمات
  'th.title': 'المظهر', 'th.light': 'فاتح', 'th.dark': 'داكن', 'th.system': 'النظام', 'th.accent': 'لون التمييز',
  // v2.4 — الأدوات
  'tl.title': 'الأدوات', 'tl.sub': 'أدوات دراسة مجانية لدعم تعلمك.',
  'tl.pomodoro': 'بومودورو', 'tl.flash': 'بطاقات المراجعة', 'tl.notes': 'ملاحظات', 'tl.verify': 'التحقق من الشهادة',
  'tl.focus': 'تركيز', 'tl.break': 'استراحة', 'tl.cycles': 'الدورات المكتملة', 'tl.pause': 'إيقاف مؤقت', 'tl.start': 'بدء', 'tl.reset': 'إعادة ضبط',
  'tl.focusMin': 'دقائق التركيز', 'tl.breakMin': 'دقائق الاستراحة',
  'tl.front': 'الوجه', 'tl.back': 'الظهر', 'tl.addCard': 'إضافة بطاقة', 'tl.tapFlip': 'اضغط للقلب', 'tl.noCards': 'لا توجد بطاقات بعد — أنشئ الأولى أعلاه.',
  'tl.notePlaceholder': 'اكتب ملاحظة سريعة…', 'tl.addNote': 'حفظ الملاحظة', 'tl.noNotes': 'لا توجد ملاحظات محفوظة على هذا الجهاز.',
  'tl.certCode': 'رمز الشهادة', 'tl.validCert': 'شهادة صالحة', 'tl.invalidCert': 'الشهادة غير موجودة',
  'tl.issued': 'تاريخ الإصدار', 'tl.course': 'الدورة', 'tl.verifyNote': 'يظهر الرمز في ملف PDF للشهادة (بصيغة CS-XXXX-XXXX). يتحقق التحقق من قاعدة البيانات الرسمية للمنصة.',
  // v2.4 — المعالج (Vercel أولاً)
  'wz.vercelFirstSub': 'خطوة موصى بها: اربط Vercel قبل قاعدة البيانات',
  'wz.vercelFirstNote': 'يُستخدم الرمز في هذه الجلسة فقط لمزامنة متغيرات Supabase تلقائياً في الخطوة التالية — دون نسخ يدوي.',
  'wz.testConn': 'اختبار الاتصال', 'wz.connOk': 'تم الاتصال بـ Vercel',
  'wz.vercelSyncBtn': 'مزامنة المتغيرات الآن', 'wz.envSynced': 'تمت مزامنة المتغيرات مع Vercel',
  'wz.autoSyncNote': 'عند المتابعة، ستُحفظ بيانات اعتماد Supabase تلقائياً كمتغيرات بيئة في Vercel.',
""",
"SW": """
  // v2.4 — mandhari
  'th.title': 'Mandhari', 'th.light': 'Mwanga', 'th.dark': 'Nyeusi', 'th.system': 'Mfumo', 'th.accent': 'Rangi ya mwelekeo',
  // v2.4 — zana
  'tl.title': 'Zana', 'tl.sub': 'Zana za masomo za bure kukuunga mkono katika kujifunza.',
  'tl.pomodoro': 'Pomodoro', 'tl.flash': 'Kadi za kujifunza', 'tl.notes': 'Madoadoa', 'tl.verify': 'Thibitisha cheti',
  'tl.focus': 'Mkazo', 'tl.break': 'Mapumziko', 'tl.cycles': 'Mizunguko iliyokamilika', 'tl.pause': 'Sitisha', 'tl.start': 'Anza', 'tl.reset': 'Anza upya',
  'tl.focusMin': 'Dakika za mkazo', 'tl.breakMin': 'Dakika za mapumziko',
  'tl.front': 'Mbele', 'tl.back': 'Nyuma', 'tl.addCard': 'Ongeza kadi', 'tl.tapFlip': 'Bofya kugeuza', 'tl.noCards': 'Hakuna kadi bado — tengeneza ya kwanza hapo juu.',
  'tl.notePlaceholder': 'Andika dokezo la haraka…', 'tl.addNote': 'Hifadhi dokezo', 'tl.noNotes': 'Hakuna madoadoa yaliyohifadhiwa kwenye kifaa hiki.',
  'tl.certCode': 'Msimbo wa cheti', 'tl.validCert': 'Cheti halali', 'tl.invalidCert': 'Cheti hakipatikani',
  'tl.issued': 'Kilitolewa', 'tl.course': 'Kozi', 'tl.verifyNote': 'Msimbo unatokea kwenye PDF ya cheti (muundo CS-XXXX-XXXX). Uthibitishaji unauliza hifadhidata rasmi ya jukwaa.',
  // v2.4 — wizard (Vercel kwanza)
  'wz.vercelFirstSub': 'Hatua inayopendekezwa:unganisha Vercel kabla ya hifadhidata',
  'wz.vercelFirstNote': 'Tokeni hutumika katika kipindi hiki tu kusawazisha automatically vigezo vya Supabase katika hatua inayofuata — bila kunakili mkono.',
  'wz.testConn': 'Jaribu muunganisho', 'wz.connOk': 'Muunganisho wa Vercel umefanikiwa',
  'wz.vercelSyncBtn': 'Sawazisha vigezo sasa', 'wz.envSynced': 'Vigezo vimetasawazishwa na Vercel',
  'wz.autoSyncNote': 'Ukiendelea, vitufe vya Supabase vitahifadhiwa kiotomatiki kama vigezo vya mazingira kwenye Vercel.',
""",
"ZH": """
  // v2.4 — 主题
  'th.title': '主题', 'th.light': '浅色', 'th.dark': '深色', 'th.system': '跟随系统', 'th.accent': '强调色',
  // v2.4 — 工具
  'tl.title': '学习工具', 'tl.sub': '免费的学习工具，助力你的课程。',
  'tl.pomodoro': '番茄钟', 'tl.flash': '记忆卡片', 'tl.notes': '笔记', 'tl.verify': '证书验证',
  'tl.focus': '专注', 'tl.break': '休息', 'tl.cycles': '已完成循环', 'tl.pause': '暂停', 'tl.start': '开始', 'tl.reset': '重置',
  'tl.focusMin': '专注分钟数', 'tl.breakMin': '休息分钟数',
  'tl.front': '正面', 'tl.back': '背面', 'tl.addCard': '添加卡片', 'tl.tapFlip': '点击翻面', 'tl.noCards': '还没有记忆卡片——在上面创建第一张。',
  'tl.notePlaceholder': '写一条快速笔记…', 'tl.addNote': '保存笔记', 'tl.noNotes': '此设备上暂无保存的笔记。',
  'tl.certCode': '证书编号', 'tl.validCert': '证书有效', 'tl.invalidCert': '未找到证书',
  'tl.issued': '签发日期', 'tl.course': '课程', 'tl.verifyNote': '编号显示在证书 PDF 上（CS-XXXX-XXXX 格式）。验证将查询平台官方数据库。',
  // v2.4 — 向导（先 Vercel）
  'wz.vercelFirstSub': '推荐步骤：先连接 Vercel，再配置数据库',
  'wz.vercelFirstNote': '令牌仅在本会话中用于在下一步自动同步 Supabase 变量——无需手动复制。',
  'wz.testConn': '测试连接', 'wz.connOk': 'Vercel 连接成功',
  'wz.vercelSyncBtn': '立即同步变量', 'wz.envSynced': '变量已同步到 Vercel',
  'wz.autoSyncNote': '继续时，Supabase 凭据将自动保存为 Vercel 中的环境变量。',
""",
}

FILES = {
  'src/lib/i18n/dicts-1.ts': ['PT', 'EN', 'ES'],
  'src/lib/i18n/dicts-2.ts': ['FR', 'DE', 'AR'],
  'src/lib/i18n/dicts-3.ts': ['SW', 'ZH'],
}

for path, langs in FILES.items():
    src = open(path, encoding='utf-8').read()
    for lang in langs:
        block = BLOCKS[lang].encode().decode('unicode_escape') if '\\u2019' in BLOCKS[lang] else BLOCKS[lang]
        # localizar "export const <LANG>: Dict = {" e inserir antes do fecho respectivo
        m = re.search(rf"export const {lang}: Dict = \{{", src)
        if not m:
            print(f"ERRO: {lang} não encontrado em {path}")
            continue
        start = m.end()
        # encontrar o fecho do objecto: próxima linha só com "}" no nível 0
        close = src.find("\n}", start)
        src = src[:close] + block + src[close:]
        print(f"ok {lang} → {path}")
    open(path, 'w', encoding='utf-8').write(src)
print("concluído")
