#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.35 (lote K): chaves i18n novas — certificados de trilha (pc.*),
push Web VAPID (push.* / set.push*), relatórios de erro (er.*) e
verificação por tipo (verify.kind*)."""
import io, re, sys, pathlib
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

ROOT = pathlib.Path('/home/z/my-project')
DICTS = [ROOT / f'src/lib/i18n/dicts-{i}.ts' for i in (1, 2, 3)]
LANGS = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']

# k: [pt, en, es, fr, de, ar, sw, zh]
K = {
 # ── certificado de trilha (v2.35) ──
 'pc.available': ['Certificado de trilha disponível!', 'Path certificate available!', '¡Certificado de ruta disponible!', 'Certificat de parcours disponible !', 'Pfad-Zertifikat verfügbar!', 'شهادة المسار متاحة!', 'Cheti cha njia kipatikani!', '路径证书可用！'],
 'pc.issued': ['Certificado de trilha emitido', 'Path certificate issued', 'Certificado de ruta emitido', 'Certificat de parcours délivré', 'Pfad-Zertifikat ausgestellt', 'تم إصدار شهادة المسار', 'Cheti cha njia kimetolewa', '路径证书已颁发'],
 'pc.feeLabel': ['Taxa do certificado:', 'Certificate fee:', 'Tasa del certificado:', 'Frais du certificat :', 'Zertifikatsgebühr:', 'رسوم الشهادة:', 'Ada ya cheti:', '证书费用：'],
 'pc.freeLabel': ['Grátis — pede agora', 'Free — claim it now', 'Gratis — pídelo ahora', 'Gratuit — demande-le maintenant', 'Kostenlos — jetzt anfordern', 'مجاني — اطلبه الآن', 'Bure — omba sasa', '免费 — 立即领取'],
 'pc.request': ['Obter certificado', 'Get certificate', 'Obtener certificado', 'Obtenir le certificat', 'Zertifikat anfordern', 'احصل على الشهادة', 'Pata cheti', '获取证书'],
 'pc.freeOk': ['Certificado da trilha emitido!', 'Path certificate issued!', '¡Certificado de la ruta emitido!', 'Certificat du parcours délivré !', 'Pfad-Zertifikat wurde ausgestellt!', 'تم إصدار شهادة المسار!', 'Cheti cha njia kimetolewa!', '路径证书已颁发！'],
 'pf.pathCerts': ['Certificados de trilha', 'Path certificates', 'Certificados de ruta', 'Certificats de parcours', 'Pfad-Zertifikate', 'شهادات المسارات', 'Vyeti vya njia', '路径证书'],
 # ── push Web (VAPID) ──
 'push.title': ['Notificações push', 'Push notifications', 'Notificaciones push', 'Notifications push', 'Push-Benachrichtigungen', 'الإشعارات الفورية', 'Arifa za push', '推送通知'],
 'push.hint': ['Recebe avisos do sistema mesmo com o site fechado (Web Push).', 'Get system alerts even with the site closed (Web Push).', 'Recibe avisos del sistema incluso con el sitio cerrado (Web Push).', 'Reçois des alertes système même le site fermé (Web Push).', 'Erhalte Systemhinweise, auch wenn die Seite geschlossen ist (Web Push).', 'استلم تنبيهات النظام حتى مع إغلاق الموقع (Web Push).', 'Pokea arifa za mfumo hata ukifunga tovuti (Web Push).', '即使关闭网站也能接收系统提醒（Web 推送）。'],
 'push.enable': ['Ativar push', 'Enable push', 'Activar push', 'Activer push', 'Push aktivieren', 'تفعيل الإشعارات', 'Washa push', '开启推送'],
 'push.disable': ['Desativar', 'Disable', 'Desactivar', 'Désactiver', 'Deaktivieren', 'تعطيل', 'Zima', '关闭'],
 'push.enabled': ['Push ativado!', 'Push enabled!', '¡Push activado!', 'Push activé !', 'Push aktiviert!', 'تم تفعيل الإشعارات!', 'Push imewashwa!', '推送已开启！'],
 'push.disabled': ['Push desativado', 'Push disabled', 'Push desactivado', 'Push désactivé', 'Push deaktiviert', 'تم تعطيل الإشعارات', 'Push imenezimwa', '推送已关闭'],
 'push.on': ['Ativo', 'Active', 'Activo', 'Actif', 'Aktiv', 'نشط', 'Hai', '已开启'],
 'push.unsupported': ['Este navegador não suporta push.', 'This browser does not support push.', 'Este navegador no soporta push.', 'Ce navigateur ne prend pas en charge le push.', 'Dieser Browser unterstützt kein Push.', 'هذا المتصفح لا يدعم الإشعارات الفورية.', 'Kivinjali hiki hakitumii push.', '此浏览器不支持推送。'],
 'push.denied': ['Permissão de notificações negada.', 'Notification permission denied.', 'Permiso de notificaciones denegado.', 'Autorisation de notifications refusée.', 'Benachrichtigungsberechtigung verweigert.', 'تم رفض إذن الإشعارات.', 'Ruhusa ya arifa imekataliwa.', '通知权限被拒绝。'],
 'push.needVapid': ['O administrador ainda não configurou as chaves de push.', 'The administrator has not configured push keys yet.', 'El administrador aún no configuró las claves de push.', 'L’administrateur n’a pas encore configuré les clés de push.', 'Der Administrator hat die Push-Schlüssel noch nicht konfiguriert.', 'لم يقم المسؤول بإعداد مفاتيح الإشعارات بعد.', 'Msimamizi hajaweka funguo za push bado.', '管理员尚未配置推送密钥。'],
 'push.needVapidHint': ['O admin gera as chaves em Admin → Definições → Push.', 'The admin generates the keys under Admin → Settings → Push.', 'El admin genera las claves en Admin → Configuración → Push.', 'L’admin génère les clés dans Admin → Paramètres → Push.', 'Der Admin erzeugt die Schlüssel unter Admin → Einstellungen → Push.', 'يُنشئ المسؤول المفاتيح من Admin → الإعدادات → Push.', 'Msimamizi hutoa funguo katika Admin → Mipangilio → Push.', '管理员在 Admin → 设置 → 推送 中生成密钥。'],
 # ── relatórios de erro (admin) ──
 'er.nav': ['Erros', 'Errors', 'Errores', 'Erreurs', 'Fehler', 'الأخطاء', 'Makosa', '错误'],
 'er.title': ['Relatórios de erro', 'Error reports', 'Informes de errores', 'Rapports d’erreurs', 'Fehlerberichte', 'تقارير الأخطاء', 'Taarifa za makosa', '错误报告'],
 'er.hint': ['Erros de JavaScript reportados automaticamente pelos utilizadores.', 'JavaScript errors automatically reported by users.', 'Errores de JavaScript reportados automáticamente por los usuarios.', 'Erreurs JavaScript signalées automatiquement par les utilisateurs.', 'Von Nutzern automatisch gemeldete JavaScript-Fehler.', 'أخطاء JavaScript يُبلغ عنها المستخدمون تلقائياً.', 'Makosa ya JavaScript yaliyoripotiwa kiotomatiki na watumiaji.', '用户自动报告的 JavaScript 错误。'],
 'er.pending': ['por rever', 'to review', 'por revisar', 'à examiner', 'zu prüfen', 'بانتظار المراجعة', 'kusubiri kukaguliwa', '待处理'],
 'er.f_all': ['Todas', 'All', 'Todas', 'Toutes', 'Alle', 'الكل', 'Zote', '全部'],
 'er.f_new': ['Pendentes', 'Open', 'Pendientes', 'Ouverts', 'Offen', 'مفتوحة', 'Zilizopo', '未解决'],
 'er.f_fixed': ['Resolvidos', 'Fixed', 'Resueltos', 'Résolus', 'Behoben', 'محلولة', 'Imetatuliwa', '已解决'],
 'er.path': ['Rota', 'Route', 'Ruta', 'Route', 'Route', 'المسار', 'Njia', '路由'],
 'er.message': ['Mensagem', 'Message', 'Mensaje', 'Message', 'Nachricht', 'الرسالة', 'Ujumbe', '消息'],
 'er.empty': ['Sem relatórios de erro.', 'No error reports.', 'Sin informes de errores.', 'Aucun rapport d’erreur.', 'Keine Fehlerberichte.', 'لا توجد تقارير أخطاء.', 'Hakuna taarifa za makosa.', '暂无错误报告。'],
 'er.toggleStack': ['Clique para ver a pilha', 'Click to see the stack', 'Clic para ver la pila', 'Cliquez pour voir la pile', 'Klicken für den Stack', 'اضغط لعرض التتبع', 'Bonyeza kuona stack', '点击查看堆栈'],
 'er.noStack': ['(sem pilha)', '(no stack)', '(sin pila)', '(aucune pile)', '(kein Stack)', '(بدون تتبع)', '(hakuna stack)', '（无堆栈）'],
 'er.st_new': ['Nova', 'New', 'Nueva', 'Nouvelle', 'Neu', 'جديدة', 'Mpya', '新'],
 'er.st_reviewing': ['Em análise', 'Reviewing', 'En revisión', 'En examen', 'In Prüfung', 'قيد المراجعة', 'Inakaguliwa', '审查中'],
 'er.st_fixed': ['Resolvido', 'Fixed', 'Resuelto', 'Résolu', 'Behoben', 'محلولة', 'Imetatuliwa', '已解决'],
 'er.markFixed': ['Marcar como resolvido', 'Mark as fixed', 'Marcar como resuelto', 'Marquer comme résolu', 'Als behoben markieren', 'وضع علامة محلولة', 'Weka alama imetatuliwa', '标记为已解决'],
 # ── definições: taxa de trilha + push ──
 'set.pathCertFee': ['Taxa do certificado de trilha (MT)', 'Path certificate fee (MT)', 'Tasa del certificado de ruta (MT)', 'Frais du certificat de parcours (MT)', 'Gebühr für Pfad-Zertifikat (MT)', 'رسوم شهادة المسار (MT)', 'Ada ya cheti cha njia (MT)', '路径证书费用（MT）'],
 'set.pathCertFeeHint': ['Pedido ao concluir todos os cursos da trilha — 0 = grátis.', 'Charged when all path courses are completed — 0 = free.', 'Se cobra al completar todos los cursos de la ruta — 0 = gratis.', 'Facturé à la fin de tous les cours du parcours — 0 = gratuit.', 'Wird fällig, wenn alle Kurse des Pfads abgeschlossen sind — 0 = kostenlos.', 'تُحسب عند إكمال جميع دورات المسار — 0 = مجاني.', 'Inatozwa ukimaliza kozi zote za njia — 0 = bure.', '完成路径所有课程后收取 — 0 = 免费。'],
 'set.pushTitle': ['Notificações push (Web Push)', 'Push notifications (Web Push)', 'Notificaciones push (Web Push)', 'Notifications push (Web Push)', 'Push-Benachrichtigungen (Web Push)', 'الإشعارات الفورية (Web Push)', 'Arifa za push (Web Push)', '推送通知（Web Push）'],
 'set.pushHint': ['Chaves VAPID para o push real do navegador + chave de servidor FCM (apps).', 'VAPID keys for real browser push + FCM server key (apps).', 'Claves VAPID para el push real del navegador + clave servidor FCM (apps).', 'Clés VAPID pour le push réel du navigateur + clé serveur FCM (apps).', 'VAPID-Schlüssel für echten Browser-Push + FCM-Server-Schlüssel (Apps).', 'مفاتيح VAPID للإشعارات الحقيقية من المتصفح + مفتاح خادم FCM (التطبيقات).', 'Funguo za VAPID kwa push halisi wa kivinjari + funguo ya seva ya FCM (apps).', '用于浏览器真实推送的 VAPID 密钥 + FCM 服务器密钥（应用）。'],
 'set.pushVapidPublic': ['Chave pública VAPID', 'VAPID public key', 'Clave pública VAPID', 'Clé publique VAPID', 'VAPID Public Key', 'المفتاح العام VAPID', 'Funguo ya umma ya VAPID', 'VAPID 公钥'],
 'set.pushVapidPublicHint': ['Visível pelos utilizadores — usada para subscrever o push.', 'Visible to users — used to subscribe the push.', 'Visible para los usuarios — usada para suscribir el push.', 'Visible par les utilisateurs — sert à s’abonner au push.', 'Für Nutzer sichtbar — wird für die Push-Anmeldung verwendet.', 'مرئية للمستخدمين — تُستخدم للاشتراك في الإشعارات.', 'Inaonekana na watumiaji — hutumika kujiandikisha push.', '对用户可见 — 用于订阅推送。'],
 'set.pushVapidPrivate': ['Chave privada VAPID', 'VAPID private key', 'Clave privada VAPID', 'Clé privée VAPID', 'VAPID Private Key', 'المفتاح الخاص VAPID', 'Funguo ya faragha ya VAPID', 'VAPID 私钥'],
 'set.pushVapidPrivateHint': ['Segredo — nunca sai do servidor.', 'Secret — never leaves the server.', 'Secreto — nunca sale del servidor.', 'Secret — ne quitte jamais le serveur.', 'Geheim — verlässt den Server nie.', 'سر — لا يترك الخادم أبداً.', 'Siri — haiondoki seva kamwe.', '秘密 — 永不离开服务器。'],
 'set.pushFcmKey': ['Chave de servidor FCM', 'FCM server key', 'Clave de servidor FCM', 'Clé de serveur FCM', 'FCM-Server-Schlüssel', 'مفتاح خادم FCM', 'Funguo ya seva ya FCM', 'FCM 服务器密钥'],
 'set.pushFcmHint': ['Opcional — para tokens legados das apps nativas.', 'Optional — for legacy tokens of the native apps.', 'Opcional — para tokens legados de las apps nativas.', 'Optionnel — pour les jetons legacy des apps natives.', 'Optional — für Legacy-Tokens der nativen Apps.', 'اختياري — للرموز القديمة من التطبيقات الأصلية.', 'Sio lazima — kwa tokeni za zamani za apps asili.', '可选 — 用于原生应用的旧令牌。'],
 'set.pushGenerate': ['Gerar chaves VAPID', 'Generate VAPID keys', 'Generar claves VAPID', 'Générer les clés VAPID', 'VAPID-Schlüssel erzeugen', 'توليد مفاتيح VAPID', 'Tengeneza funguo za VAPID', '生成 VAPID 密钥'],
 'set.pushGenerated': ['Chaves VAPID geradas e gravadas!', 'VAPID keys generated and saved!', '¡Claves VAPID generadas y guardadas!', 'Clés VAPID générées et enregistrées !', 'VAPID-Schlüssel erzeugt und gespeichert!', 'تم توليد مفاتيح VAPID وحفظها!', 'Funguo za VAPID zimetengenezwa na kuhifadhiwa!', 'VAPID 密钥已生成并保存！'],
 # ── verificação por tipo ──
 'verify.kind': ['Tipo', 'Type', 'Tipo', 'Type', 'Typ', 'النوع', 'Aina', '类型'],
 'verify.kindCourse': ['Certificado de curso', 'Course certificate', 'Certificado de curso', 'Certificat de cours', 'Kurszertifikat', 'شهادة دورة', 'Cheti cha kozi', '课程证书'],
 'verify.kindPath': ['Certificado de trilha', 'Path certificate', 'Certificado de ruta', 'Certificat de parcours', 'Pfad-Zertifikat', 'شهادة مسار', 'Cheti cha njia', '路径证书'],
}

def esc(v: str) -> str:
    return v.replace('\\', '\\\\').replace("'", "\\'")

LANG_ORDER = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']
FILE_OBJECTS = {
    1: [('PT', 'pt'), ('EN', 'en'), ('ES', 'es')],
    2: [('FR', 'fr'), ('DE', 'de'), ('AR', 'ar')],
    3: [('SW', 'sw'), ('ZH', 'zh')],
}
FILES = {1: ROOT / 'src/lib/i18n/dicts-1.ts', 2: ROOT / 'src/lib/i18n/dicts-2.ts', 3: ROOT / 'src/lib/i18n/dicts-3.ts'}

added = {}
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
        new_entries = []
        for key, vals in K.items():
            if f"'{key}':" in seg:
                continue  # já existe
            new_entries.append(f"'{key}': '{esc(vals[li])}'")
        if new_entries:
            inject = '\n  // v2.35\n  ' + ',\n  '.join(new_entries) + ',\n'
            close = seg.rfind('}')
            seg = seg[:close] + inject + seg[close:]
            added[lang] = added.get(lang, [])
            added[lang].extend(new_entries)
        src = src[:start] + seg + src[seg_end:]
    path.write_text(src, encoding='utf-8')

expected = len(K)
print(f'chaves novas no conjunto: {expected}')
ok = True
for lang in LANGS:
    n = len(added.get(lang, []))
    if n != expected:
        ok = False
        print(f'  ⚠️ {lang}: {n} (esperado {expected})')
    else:
        print(f'  {lang}: {n} OK')
print('TUDO OK' if ok else 'INCOMPLETO — verificar acima')
