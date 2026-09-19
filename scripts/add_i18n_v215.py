# -*- coding: utf-8 -*-
# v2.15 — chaves: footer completo (f.desc), labels hardcoded (c.avatar, c.bio, ad.website,
# ad.payDetails), diagnóstico do chatbot (ad.chatTest*) e página do formador (tp.*) × 8 idiomas
# Âncora: 'n.wizard' dentro de cada secção de idioma (export const XX: Dict = {)
import io, re

NEW = {
    'PT': [
        ("'f.desc'", 'Formação digital de Moçambique: cursos acessíveis em qualquer dispositivo, com certificados verificáveis e apoio directo dos formadores.'),
        ("'c.avatar'", 'Avatar'),
        ("'c.bio'", 'Bio'),
        ("'ad.website'", 'Website'),
        ("'ad.payDetails'", 'Número / detalhes'),
        ("'ad.chatTest'", 'Diagnóstico do chatbot'),
        ("'ad.chatTestHint'", 'Testa a cadeia de provedores na mesma ordem do chat e mostra o resultado de cada tentativa (latência e erro).'),
        ("'ad.chatTestRun'", 'Testar ligação'),
        ("'ad.chatTestOk'", 'Ligação a funcionar via'),
        ("'ad.chatTestAllFail'", 'Nenhum provedor respondeu — por agora o bot responde pelo motor local (CarsaiBrain). Corrija a configuração acima.'),
        ("'ad.chatTestLocal'", 'Fallback garantido: o CarsaiBrain responde sempre, mesmo sem provedores.'),
        ("'tp.badge'", 'Carsai LMS — Formador'),
        ("'tp.coursesCount'", '{n} cursos publicados'),
        ("'tp.enrollments'", '{n} inscrições'),
        ("'tp.since'", 'Na plataforma desde {m}'),
        ("'tp.coursesOf'", 'Cursos de {name}'),
        ("'tp.noCourses'", 'Ainda sem cursos publicados — volta em breve.'),
        ("'tp.free'", 'Gratuito'),
        ("'tp.learnWith'", 'Aprende com {name}'),
        ("'tp.ctaBody'", 'Inscreve-te na plataforma para acesso às aulas, quizzes, certificado e apoio directo do formador.'),
        ("'tp.ctaButton'", 'Explorar todos os cursos →'),
        ("'tp.copyright'", '© {y} Carsai Mozambique — Aprende hoje, lidera amanhã.'),
        ("'tp.home'", 'Página inicial'),
    ],
    'EN': [
        ("'f.desc'", 'Digital education from Mozambique: accessible courses on any device, with verifiable certificates and direct support from instructors.'),
        ("'c.avatar'", 'Avatar'),
        ("'c.bio'", 'Bio'),
        ("'ad.website'", 'Website'),
        ("'ad.payDetails'", 'Number / details'),
        ("'ad.chatTest'", 'Chatbot diagnostics'),
        ("'ad.chatTestHint'", 'Tries the provider chain in the same order as the chat and shows each attempt (latency and error).'),
        ("'ad.chatTestRun'", 'Test connection'),
        ("'ad.chatTestOk'", 'Connection working via'),
        ("'ad.chatTestAllFail'", 'No provider responded — for now the bot replies with the local engine (CarsaiBrain). Fix the configuration above.'),
        ("'ad.chatTestLocal'", 'Guaranteed fallback: CarsaiBrain always answers, even without providers.'),
        ("'tp.badge'", 'Carsai LMS — Instructor'),
        ("'tp.coursesCount'", '{n} published courses'),
        ("'tp.enrollments'", '{n} enrollments'),
        ("'tp.since'", 'On the platform since {m}'),
        ("'tp.coursesOf'", 'Courses by {name}'),
        ("'tp.noCourses'", 'No published courses yet — check back soon.'),
        ("'tp.free'", 'Free'),
        ("'tp.learnWith'", 'Learn with {name}'),
        ("'tp.ctaBody'", 'Join the platform for lesson access, quizzes, a certificate and direct support from the instructor.'),
        ("'tp.ctaButton'", 'Explore all courses →'),
        ("'tp.copyright'", '© {y} Carsai Mozambique — Learn today, lead tomorrow.'),
        ("'tp.home'", 'Home page'),
    ],
    'ES': [
        ("'f.desc'", 'Formación digital de Mozambique: cursos accesibles en cualquier dispositivo, con certificados verificables y apoyo directo de los formadores.'),
        ("'c.avatar'", 'Avatar'),
        ("'c.bio'", 'Bio'),
        ("'ad.website'", 'Sitio web'),
        ("'ad.payDetails'", 'Número / detalles'),
        ("'ad.chatTest'", 'Diagnóstico del chatbot'),
        ("'ad.chatTestHint'", 'Prueba la cadena de proveedores en el mismo orden del chat y muestra el resultado de cada intento (latencia y error).'),
        ("'ad.chatTestRun'", 'Probar conexión'),
        ("'ad.chatTestOk'", 'Conexión funcionando vía'),
        ("'ad.chatTestAllFail'", 'Ningún proveedor respondió — por ahora el bot responde con el motor local (CarsaiBrain). Corrige la configuración anterior.'),
        ("'ad.chatTestLocal'", 'Respaldo garantizado: el CarsaiBrain siempre responde, incluso sin proveedores.'),
        ("'tp.badge'", 'Carsai LMS — Formador'),
        ("'tp.coursesCount'", '{n} cursos publicados'),
        ("'tp.enrollments'", '{n} inscripciones'),
        ("'tp.since'", 'En la plataforma desde {m}'),
        ("'tp.coursesOf'", 'Cursos de {name}'),
        ("'tp.noCourses'", 'Aún sin cursos publicados — vuelve pronto.'),
        ("'tp.free'", 'Gratis'),
        ("'tp.learnWith'", 'Aprende con {name}'),
        ("'tp.ctaBody'", 'Únete a la plataforma para acceder a las lecciones, quizzes, certificado y apoyo directo del formador.'),
        ("'tp.ctaButton'", 'Explorar todos los cursos →'),
        ("'tp.copyright'", '© {y} Carsai Mozambique — Aprende hoy, lidera mañana.'),
        ("'tp.home'", 'Página de inicio'),
    ],
    'FR': [
        ("'f.desc'", 'La formation numérique du Mozambique : des cours accessibles sur tout appareil, avec certificats vérifiables et un accompagnement direct des formateurs.'),
        ("'c.avatar'", 'Avatar'),
        ("'c.bio'", 'Bio'),
        ("'ad.website'", 'Site web'),
        ("'ad.payDetails'", 'Numéro / détails'),
        ("'ad.chatTest'", 'Diagnostic du chatbot'),
        ("'ad.chatTestHint'", "Teste la chaîne de fournisseurs dans le même ordre que le chat et affiche le résultat de chaque tentative (latence et erreur)."),
        ("'ad.chatTestRun'", 'Tester la connexion'),
        ("'ad.chatTestOk'", 'Connexion opérationnelle via'),
        ("'ad.chatTestAllFail'", "Aucun fournisseur n'a répondu — pour l'instant, le bot répond via le moteur local (CarsaiBrain). Corrigez la configuration ci-dessus."),
        ("'ad.chatTestLocal'", 'Repli garanti : CarsaiBrain répond toujours, même sans fournisseurs.'),
        ("'tp.badge'", 'Carsai LMS — Formateur'),
        ("'tp.coursesCount'", '{n} cours publiés'),
        ("'tp.enrollments'", '{n} inscriptions'),
        ("'tp.since'", 'Sur la plateforme depuis {m}'),
        ("'tp.coursesOf'", 'Cours de {name}'),
        ("'tp.noCourses'", 'Aucun cours publié pour le moment — revenez bientôt.'),
        ("'tp.free'", 'Gratuit'),
        ("'tp.learnWith'", 'Apprenez avec {name}'),
        ("'tp.ctaBody'", 'Rejoignez la plateforme pour accéder aux leçons, quiz, certificat et au soutien direct du formateur.'),
        ("'tp.ctaButton'", 'Explorer tous les cours →'),
        ("'tp.copyright'", "© {y} Carsai Mozambique — Apprenez aujourd'hui, dirigez demain."),
        ("'tp.home'", "Page d'accueil"),
    ],
    'DE': [
        ("'f.desc'", 'Digitale Bildung aus Mosambik: Kurse auf jedem Gerät zugänglich, mit überprüfbaren Zertifikaten und direkter Unterstützung durch die Dozenten.'),
        ("'c.avatar'", 'Avatar'),
        ("'c.bio'", 'Bio'),
        ("'ad.website'", 'Website'),
        ("'ad.payDetails'", 'Nummer / Details'),
        ("'ad.chatTest'", 'Chatbot-Diagnose'),
        ("'ad.chatTestHint'", 'Testet die Anbieterkette in derselben Reihenfolge wie im Chat und zeigt jedes Ergebnis (Latenz und Fehler).'),
        ("'ad.chatTestRun'", 'Verbindung testen'),
        ("'ad.chatTestOk'", 'Verbindung aktiv über'),
        ("'ad.chatTestAllFail'", 'Kein Anbieter hat geantwortet — vorerst antwortet der Bot über die lokale Engine (CarsaiBrain). Korrigieren Sie die Konfiguration oben.'),
        ("'ad.chatTestLocal'", 'Garantierter Fallback: CarsaiBrain antwortet immer, auch ohne Anbieter.'),
        ("'tp.badge'", 'Carsai LMS — Dozent'),
        ("'tp.coursesCount'", '{n} veröffentlichte Kurse'),
        ("'tp.enrollments'", '{n} Anmeldungen'),
        ("'tp.since'", 'Auf der Plattform seit {m}'),
        ("'tp.coursesOf'", 'Kurse von {name}'),
        ("'tp.noCourses'", 'Noch keine veröffentlichten Kurse — schauen Sie bald wieder vorbei.'),
        ("'tp.free'", 'Kostenlos'),
        ("'tp.learnWith'", 'Lernen Sie mit {name}'),
        ("'tp.ctaBody'", 'Melden Sie sich an, um Zugang zu Lektionen, Quiz, Zertifikat und direkter Unterstützung des Dozenten zu erhalten.'),
        ("'tp.ctaButton'", 'Alle Kurse entdecken →'),
        ("'tp.copyright'", '© {y} Carsai Mozambique — Heute lernen, morgen führen.'),
        ("'tp.home'", 'Startseite'),
    ],
    'AR': [
        ("'f.desc'", 'التعليم الرقمي من موزمبيق: دورات متاحة على أي جهاز، مع شهادات قابلة للتحقق ودعم مباشر من المدربين.'),
        ("'c.avatar'", 'الصورة الرمزية'),
        ("'c.bio'", 'نبذة'),
        ("'ad.website'", 'الموقع الإلكتروني'),
        ("'ad.payDetails'", 'الرقم / التفاصيل'),
        ("'ad.chatTest'", 'تشخيص روبوت الدردشة'),
        ("'ad.chatTestHint'", 'يجرّب سلسلة المزودين بنفس ترتيب الدردشة ويعرض نتيجة كل محاولة (زمن الاستجابة والخطأ).'),
        ("'ad.chatTestRun'", 'اختبار الاتصال'),
        ("'ad.chatTestOk'", 'الاتصال يعمل عبر'),
        ("'ad.chatTestAllFail'", 'لم يرد أي مزود — في الوقت الحالي يرد البوت عبر المحرك المحلي (CarsaiBrain). صحّح الإعدادات أعلاه.'),
        ("'ad.chatTestLocal'", 'احتياطي مضمون: CarsaiBrain يرد دائماً، حتى بدون مزودين.'),
        ("'tp.badge'", 'Carsai LMS — مدرّب'),
        ("'tp.coursesCount'", '{n} دورات منشورة'),
        ("'tp.enrollments'", '{n} تسجيلات'),
        ("'tp.since'", 'في المنصة منذ {m}'),
        ("'tp.coursesOf'", 'دورات {name}'),
        ("'tp.noCourses'", 'لا توجد دورات منشورة بعد — عد قريباً.'),
        ("'tp.free'", 'مجاني'),
        ("'tp.learnWith'", 'تعلّم مع {name}'),
        ("'tp.ctaBody'", 'انضم إلى المنصة للوصول إلى الدروس والاختبارات والشهادة والدعم المباشر من المدرب.'),
        ("'tp.ctaButton'", 'استكشف جميع الدورات →'),
        ("'tp.copyright'", '© {y} Carsai Mozambique — تعلّم اليوم، وقُد غداً.'),
        ("'tp.home'", 'الصفحة الرئيسية'),
    ],
    'SW': [
        ("'f.desc'", 'Elimu ya kidijitali kutoka Msumbiji: kozi zinazopatikana kwa kifaa chochote, cheti vinavyothibitishwa na msaada wa moja kwa moja kutoka kwa wakufunzi.'),
        ("'c.avatar'", 'Picha ya mtumiaji'),
        ("'c.bio'", 'Wasifu'),
        ("'ad.website'", 'Tovuti'),
        ("'ad.payDetails'", 'Namba / maelezo'),
        ("'ad.chatTest'", 'Uchunguzi wa chatbot'),
        ("'ad.chatTestHint'", 'Hujaribu mnyororo watoaji kwa mpangilio uleule wa mazungumzo na kuonyesha matokeo ya kila jaribio (muda na hitilafu).'),
        ("'ad.chatTestRun'", 'Jaribu muunganisho'),
        ("'ad.chatTestOk'", 'Muunganisho unafanya kazi kupitia'),
        ("'ad.chatTestAllFail'", 'Hakuna mtoaji aliyejibu — kwa sasa bot inajibu kwa injini ya ndani (CarsaiBrain). Rekebisha mipangilio hapo juu.'),
        ("'ad.chatTestLocal'", 'Akiba iliyohakikishwa: CarsaiBrain hujibu kila wakati, hata bila watoaji.'),
        ("'tp.badge'", 'Carsai LMS — Mkufunzi'),
        ("'tp.coursesCount'", 'Kozi {n} zilizochapishwa'),
        ("'tp.enrollments'", 'Usajili {n}'),
        ("'tp.since'", 'Katika jukwaa tangu {m}'),
        ("'tp.coursesOf'", 'Kozi za {name}'),
        ("'tp.noCourses'", 'Hakuna kozi zilizochapishwa bado — rudi hivi karibuni.'),
        ("'tp.free'", 'Bure'),
        ("'tp.learnWith'", 'Jifunze na {name}'),
        ("'tp.ctaBody'", 'Jiandikishe kwenye jukwaa kupitia masomo, maswali, cheti na msaada wa moja kwa moja wa mkufunzi.'),
        ("'tp.ctaButton'", 'Tazama kozi zote →'),
        ("'tp.copyright'", '© {y} Carsai Mozambique — Jifunze leo, uongoze kesho.'),
        ("'tp.home'", 'Ukurasa wa nyumbani'),
    ],
    'ZH': [
        ("'f.desc'", '来自莫桑比克的数字教育：课程可在任何设备上学习，证书可验证，并有讲师的直接辅导。'),
        ("'c.avatar'", '头像'),
        ("'c.bio'", '简介'),
        ("'ad.website'", '网站'),
        ("'ad.payDetails'", '号码 / 详情'),
        ("'ad.chatTest'", '聊天机器人诊断'),
        ("'ad.chatTestHint'", '按聊天相同的顺序测试提供商链，并显示每次尝试的结果（延迟和错误）。'),
        ("'ad.chatTestRun'", '测试连接'),
        ("'ad.chatTestOk'", '连接正常，经由'),
        ("'ad.chatTestAllFail'", '没有提供商响应——目前机器人通过本地引擎（CarsaiBrain）回复。请修正上方的配置。'),
        ("'ad.chatTestLocal'", '保底后备：即使没有提供商，CarsaiBrain 也始终会回复。'),
        ("'tp.badge'", 'Carsai LMS — 讲师'),
        ("'tp.coursesCount'", '{n} 门已发布课程'),
        ("'tp.enrollments'", '{n} 次报名'),
        ("'tp.since'", '自 {m} 起在平台'),
        ("'tp.coursesOf'", '{name} 的课程'),
        ("'tp.noCourses'", '尚无已发布课程——请稍后再来。'),
        ("'tp.free'", '免费'),
        ("'tp.learnWith'", '与 {name} 一起学习'),
        ("'tp.ctaBody'", '加入平台即可访问课程、测验、证书以及讲师的直接辅导。'),
        ("'tp.ctaButton'", '浏览全部课程 →'),
        ("'tp.copyright'", '© {y} Carsai Mozambique — 今天学习，明天领航。'),
        ("'tp.home'", '首页'),
    ],
}

TARGETS = [
    ('src/lib/i18n/dicts-1.ts', ['PT', 'EN', 'ES']),
    ('src/lib/i18n/dicts-2.ts', ['FR', 'DE', 'AR']),
    ('src/lib/i18n/dicts-3.ts', ['SW', 'ZH']),
]

def block(lang):
    lines = []
    for k, v in NEW[lang]:
        val = v.replace('\\', '\\\\').replace("'", "\\'")
        lines.append(f"  {k}: '{val}',")
    return '\n'.join(lines)

ok = True
for path, langs in TARGETS:
    with io.open(path, 'r', encoding='utf-8') as f:
        src = f.read()
    for lang in langs:
        m = re.search(r'export const %s: Dict = \{' % lang, src)
        if not m:
            print(f'ERRO: secção {lang} não encontrada em {path}'); ok = False; continue
        sec_start = m.end()
        a = src.find("'n.wizard':", sec_start)
        nxt = src.find('export const', sec_start + 5)
        sec_end = nxt if nxt > 0 else len(src)
        if a < 0 or a > sec_end:
            print(f'ERRO: âncora n.wizard não encontrada na secção {lang} de {path}'); ok = False; continue
        # idempotência: se a chave já existe na secção, não insere de novo
        sec_text = src[sec_start:sec_end]
        if "'tp.badge'" in sec_text:
            print(f'{lang}: chaves v2.15 já presentes — ignorado')
            continue
        j = src.find('\n', a)
        src = src[:j] + '\n' + block(lang) + src[j:]
    with io.open(path, 'w', encoding='utf-8') as f:
        f.write(src)
    print(f'{path}: chaves inseridas para {", ".join(langs)}')

print('Concluído.' if ok else 'COM ERROS')
