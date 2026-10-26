// v2.138 (AG–AK): insere as novas chaves i18n nos 3 ficheiros de dicionário
// (8 idiomas) junto às âncoras existentes (au.mfaTitle / mfa.unavailable / st.account).
// Idempotente: se 'au.mfaRecLabel' já existir no bloco, salta.
import { readFileSync, writeFileSync } from 'fs'

const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
const line = (pairs) => '  ' + pairs.map(([k, v]) => `${q(k)}: ${q(v)}`).join(', ') + ','

// ── traduções por idioma ──────────────────────────────────────────
const T = {
  pt: {
    au: [['au.mfaRecLabel', 'Código de recuperação'], ['au.mfaRecUse', 'Não tens o telefone? Usar um código de recuperação'], ['au.mfaRecBack', '← Voltar ao código da aplicação']],
    mfa: [['mfa.recT', 'Códigos de recuperação'], ['mfa.recHint', 'Cada código serve UMA vez — usa-o se não puderes receber o código da aplicação autenticadora. Guarda-os num lugar seguro: quem tiver um código válido entra na tua conta.'], ['mfa.recGen', 'Gerar códigos'], ['mfa.regenerate', 'Regerar códigos'], ['mfa.recLeft', '{n} de 10 códigos ainda disponíveis.'], ['mfa.recOnce', 'Estes códigos só são mostrados UMA vez. Copia-os e guarda-os agora.'], ['mfa.recCopyAll', 'Copiar todos']],
    st: [['st.pwdT', 'Alterar palavra-passe'], ['st.pwdHint', 'Confirma a palavra-passe actual e define uma nova — a sessão actual continua e as restantes são terminadas.'], ['st.pwdCurrent', 'Palavra-passe actual'], ['st.pwdNew', 'Nova palavra-passe'], ['st.pwdNew2', 'Repetir a nova palavra-passe'], ['st.pwdOk', 'Palavra-passe alterada — as outras sessões foram terminadas.'], ['st.pwdShort', 'A nova palavra-passe deve ter pelo menos 6 caracteres.'], ['st.pwdMismatch', 'As novas palavras-passe não coincidem.'], ['st.pwdWrong', 'A palavra-passe actual está incorrecta.'], ['st.logoutAll', 'Terminar sessão em todos os dispositivos'], ['st.logoutAllHint', 'Revoga as sessões no telefone, computador e app — a própria sessão também sai.'], ['st.logoutAllConfirm', 'Terminar a sessão em TODOS os dispositivos (incluindo este)?'], ['st.logoutAllOk', 'Sessões terminadas em todos os dispositivos.'], ['st.exportData', 'Exportar os meus dados'], ['st.exportDataHint', 'Descarrega um ficheiro JSON com tudo: perfil, cursos, progresso, certificados, pagamentos e contribuições.'], ['st.exportOk', 'Ficheiro gerado — verifica a pasta de descargas.'], ['st.whatsNew', 'Novidades'], ['st.whatsNewHint', 'O que mudou nas últimas versões da plataforma.'], ['st.whatsNewEmpty', 'Sem novidades publicadas por agora.']],
  },
  en: {
    au: [['au.mfaRecLabel', 'Recovery code'], ['au.mfaRecUse', 'No phone? Use a recovery code'], ['au.mfaRecBack', '← Back to the app code']],
    mfa: [['mfa.recT', 'Recovery codes'], ['mfa.recHint', 'Each code works ONCE — use one when you cannot get the code from your authenticator app. Store them somewhere safe: anyone with a valid code can sign in to your account.'], ['mfa.recGen', 'Generate codes'], ['mfa.regenerate', 'Regenerate codes'], ['mfa.recLeft', '{n} of 10 codes still available.'], ['mfa.recOnce', 'These codes are shown only ONCE. Copy and store them now.'], ['mfa.recCopyAll', 'Copy all']],
    st: [['st.pwdT', 'Change password'], ['st.pwdHint', 'Confirm your current password and set a new one — this session stays and the other sessions are signed out.'], ['st.pwdCurrent', 'Current password'], ['st.pwdNew', 'New password'], ['st.pwdNew2', 'Repeat the new password'], ['st.pwdOk', 'Password changed — the other sessions were signed out.'], ['st.pwdShort', 'The new password must be at least 6 characters.'], ['st.pwdMismatch', 'The new passwords do not match.'], ['st.pwdWrong', 'The current password is incorrect.'], ['st.logoutAll', 'Log out on all devices'], ['st.logoutAllHint', 'Signs out the phone, computer and app sessions — including this one.'], ['st.logoutAllConfirm', 'Sign out on ALL devices (including this one)?'], ['st.logoutAllOk', 'Signed out on all devices.'], ['st.exportData', 'Export my data'], ['st.exportDataHint', 'Download a JSON file with everything: profile, courses, progress, certificates, payments and contributions.'], ['st.exportOk', 'File generated — check your downloads.'], ['st.whatsNew', "What's new"], ['st.whatsNewHint', 'What changed in the latest platform versions.'], ['st.whatsNewEmpty', 'No announcements published yet.']],
  },
  es: {
    au: [['au.mfaRecLabel', 'Código de recuperación'], ['au.mfaRecUse', '¿Sin teléfono? Usar un código de recuperación'], ['au.mfaRecBack', '← Volver al código de la aplicación']],
    mfa: [['mfa.recT', 'Códigos de recuperación'], ['mfa.recHint', 'Cada código funciona UNA vez — úsalo cuando no puedas recibir el código de tu aplicación autenticadora. Guárdalos en un lugar seguro: quien tenga un código válido puede entrar en tu cuenta.'], ['mfa.recGen', 'Generar códigos'], ['mfa.regenerate', 'Regenerar códigos'], ['mfa.recLeft', '{n} de 10 códigos aún disponibles.'], ['mfa.recOnce', 'Estos códigos se muestran una sola vez. Cópialos y guárdalos ahora.'], ['mfa.recCopyAll', 'Copiar todos']],
    st: [['st.pwdT', 'Cambiar contraseña'], ['st.pwdHint', 'Confirma tu contraseña actual y define una nueva — esta sesión sigue activa y las demás se cierran.'], ['st.pwdCurrent', 'Contraseña actual'], ['st.pwdNew', 'Nueva contraseña'], ['st.pwdNew2', 'Repetir la nueva contraseña'], ['st.pwdOk', 'Contraseña cambiada — las demás sesiones se cerraron.'], ['st.pwdShort', 'La nueva contraseña debe tener al menos 6 caracteres.'], ['st.pwdMismatch', 'Las nuevas contraseñas no coinciden.'], ['st.pwdWrong', 'La contraseña actual es incorrecta.'], ['st.logoutAll', 'Cerrar sesión en todos los dispositivos'], ['st.logoutAllHint', 'Cierra las sesiones del teléfono, ordenador y app — incluida esta.'], ['st.logoutAllConfirm', '¿Cerrar la sesión en TODOS los dispositivos (incluido este)?'], ['st.logoutAllOk', 'Sesiones cerradas en todos los dispositivos.'], ['st.exportData', 'Exportar mis datos'], ['st.exportDataHint', 'Descarga un archivo JSON con todo: perfil, cursos, progreso, certificados, pagos y contribuciones.'], ['st.exportOk', 'Archivo generado — revisa tus descargas.'], ['st.whatsNew', 'Novedades'], ['st.whatsNewHint', 'Qué cambió en las últimas versiones de la plataforma.'], ['st.whatsNewEmpty', 'Sin novedades publicadas por ahora.']],
  },
  fr: {
    au: [['au.mfaRecLabel', 'Code de récupération'], ['au.mfaRecUse', 'Pas de téléphone ? Utiliser un code de récupération'], ['au.mfaRecBack', "← Revenir au code de l'application"]],
    mfa: [['mfa.recT', 'Codes de récupération'], ['mfa.recHint', "Chaque code fonctionne UNE seule fois — utilisez-en un quand vous ne pouvez pas obtenir le code de votre application d'authentification. Conservez-les en lieu sûr : toute personne disposant d'un code valide peut se connecter à votre compte."], ['mfa.recGen', 'Générer les codes'], ['mfa.regenerate', 'Régénérer les codes'], ['mfa.recLeft', '{n} codes sur 10 encore disponibles.'], ['mfa.recOnce', "Ces codes ne sont affichés qu'UNE seule fois. Copiez-les et conservez-les maintenant."], ['mfa.recCopyAll', 'Tout copier']],
    st: [['st.pwdT', 'Changer le mot de passe'], ['st.pwdHint', 'Confirmez votre mot de passe actuel et définissez-en un nouveau — cette session reste active et les autres sont déconnectées.'], ['st.pwdCurrent', 'Mot de passe actuel'], ['st.pwdNew', 'Nouveau mot de passe'], ['st.pwdNew2', 'Répéter le nouveau mot de passe'], ['st.pwdOk', 'Mot de passe changé — les autres sessions ont été déconnectées.'], ['st.pwdShort', 'Le nouveau mot de passe doit contenir au moins 6 caractères.'], ['st.pwdMismatch', 'Les nouveaux mots de passe ne correspondent pas.'], ['st.pwdWrong', 'Le mot de passe actuel est incorrect.'], ['st.logoutAll', 'Se déconnecter sur tous les appareils'], ['st.logoutAllHint', "Déconnecte les sessions du téléphone, de l'ordinateur et de l'app — celle-ci aussi."], ['st.logoutAllConfirm', 'Se déconnecter sur TOUS les appareils (y compris celui-ci) ?'], ['st.logoutAllOk', 'Sessions fermées sur tous les appareils.'], ['st.exportData', 'Exporter mes données'], ['st.exportDataHint', 'Télécharge un fichier JSON avec tout : profil, cours, progression, certificats, paiements et contributions.'], ['st.exportOk', 'Fichier généré — vérifiez vos téléchargements.'], ['st.whatsNew', 'Nouveautés'], ['st.whatsNewHint', 'Ce qui a changé dans les dernières versions de la plateforme.'], ['st.whatsNewEmpty', 'Aucune nouveauté publiée pour le moment.']],
  },
  de: {
    au: [['au.mfaRecLabel', 'Wiederherstellungscode'], ['au.mfaRecUse', 'Kein Telefon? Wiederherstellungscode verwenden'], ['au.mfaRecBack', '← Zurück zum App-Code']],
    mfa: [['mfa.recT', 'Wiederherstellungscodes'], ['mfa.recHint', 'Jeder Code gilt EINMAL — verwenden Sie einen, wenn Sie keinen Code aus Ihrer Authentifizierungs-App ablesen können. Bewahren Sie die Codes sicher auf: Wer einen gültigen Code hat, kann sich in Ihrem Konto anmelden.'], ['mfa.recGen', 'Codes generieren'], ['mfa.regenerate', 'Codes neu generieren'], ['mfa.recLeft', '{n} von 10 Codes noch verfügbar.'], ['mfa.recOnce', 'Diese Codes werden nur EINMAL angezeigt. Kopieren und speichern Sie sie jetzt.'], ['mfa.recCopyAll', 'Alle kopieren']],
    st: [['st.pwdT', 'Passwort ändern'], ['st.pwdHint', 'Bestätigen Sie Ihr aktuelles Passwort und legen Sie ein neues fest — diese Sitzung bleibt bestehen, alle anderen werden abgemeldet.'], ['st.pwdCurrent', 'Aktuelles Passwort'], ['st.pwdNew', 'Neues Passwort'], ['st.pwdNew2', 'Neues Passwort wiederholen'], ['st.pwdOk', 'Passwort geändert — die anderen Sitzungen wurden abgemeldet.'], ['st.pwdShort', 'Das neue Passwort muss mindestens 6 Zeichen haben.'], ['st.pwdMismatch', 'Die neuen Passwörter stimmen nicht überein.'], ['st.pwdWrong', 'Das aktuelle Passwort ist falsch.'], ['st.logoutAll', 'Auf allen Geräten abmelden'], ['st.logoutAllHint', 'Meldet die Sitzungen auf Telefon, Computer und App ab — auch diese hier.'], ['st.logoutAllConfirm', 'Auf ALLEN Geräten abmelden (auch auf diesem)?'], ['st.logoutAllOk', 'Auf allen Geräten abgemeldet.'], ['st.exportData', 'Meine Daten exportieren'], ['st.exportDataHint', 'Lädt eine JSON-Datei mit allem herunter: Profil, Kurse, Fortschritt, Zertifikate, Zahlungen und Beiträge.'], ['st.exportOk', 'Datei erstellt — prüfen Sie Ihre Downloads.'], ['st.whatsNew', 'Neuigkeiten'], ['st.whatsNewHint', 'Was sich in den letzten Versionen der Plattform geändert hat.'], ['st.whatsNewEmpty', 'Noch keine Neuigkeiten veröffentlicht.']],
  },
  ar: {
    au: [['au.mfaRecLabel', 'رمز الاسترداد'], ['au.mfaRecUse', 'لا يوجد هاتف؟ استخدم رمز الاسترداد'], ['au.mfaRecBack', '← العودة إلى رمز التطبيق']],
    mfa: [['mfa.recT', 'رموز الاسترداد'], ['mfa.recHint', 'كل رمز يعمل مرة واحدة فقط — استخدمه عندما لا تتمكن من الحصول على الرمز من تطبيق المصادقة. احفظها في مكان آمن: من يملك رمزاً صالحاً يمكنه الدخول إلى حسابك.'], ['mfa.recGen', 'توليد الرموز'], ['mfa.regenerate', 'إعادة توليد الرموز'], ['mfa.recLeft', '{n} من أصل 10 رموز متاحة.'], ['mfa.recOnce', 'تظهر هذه الرموز مرة واحدة فقط. انسخها واحفظها الآن.'], ['mfa.recCopyAll', 'نسخ الكل']],
    st: [['st.pwdT', 'تغيير كلمة المرور'], ['st.pwdHint', 'أكّد كلمة المرور الحالية وحدّد كلمة جديدة — تبقى هذه الجلسة وتُسجَّل الخروج من الجلسات الأخرى.'], ['st.pwdCurrent', 'كلمة المرور الحالية'], ['st.pwdNew', 'كلمة المرور الجديدة'], ['st.pwdNew2', 'تكرار كلمة المرور الجديدة'], ['st.pwdOk', 'تم تغيير كلمة المرور — تم تسجيل الخروج من الجلسات الأخرى.'], ['st.pwdShort', 'يجب أن تتكون كلمة المرور الجديدة من 6 أحرف على الأقل.'], ['st.pwdMismatch', 'كلمتا المرور الجديدتان غير متطابقتين.'], ['st.pwdWrong', 'كلمة المرور الحالية غير صحيحة.'], ['st.logoutAll', 'تسجيل الخروج من جميع الأجهزة'], ['st.logoutAllHint', 'يُنهي الجلسات على الهاتف والحواسيب والتطبيق — بما فيها هذه الجلسة.'], ['st.logoutAllConfirm', 'تسجيل الخروج من جميع الأجهزة (بما فيها هذا الجهاز)؟'], ['st.logoutAllOk', 'تم تسجيل الخروج من جميع الأجهزة.'], ['st.exportData', 'تصدير بياناتي'], ['st.exportDataHint', 'نزّل ملف JSON بكل شيء: الملف الشخصي، الدورات، التقدم، الشهادات، المدفوعات والمساهمات.'], ['st.exportOk', 'تم إنشاء الملف — تحقق من مجلد التنزيلات.'], ['st.whatsNew', 'الجديد'], ['st.whatsNewHint', 'ما تغيّر في أحدث إصدارات المنصة.'], ['st.whatsNewEmpty', 'لا توجد إعلانات منشورة حتى الآن.']],
  },
  sw: {
    au: [['au.mfaRecLabel', 'Msimbo wa kupona'], ['au.mfaRecUse', 'Huna simu? Tumia msimbo wa kupona'], ['au.mfaRecBack', '← Rudi kwenye msimbo wa app']],
    mfa: [['mfa.recT', 'Misimbo ya kupona'], ['mfa.recHint', 'Kila msimbo unafanya kazi MARA moja — tumia usipoweza kupata msimbo kutoka kwenye app yako ya uthibitisho. Hifadhi vizuri: mtu yeyote mwenye msimbo halali anaweza kuingia kwenye akaunti yako.'], ['mfa.recGen', 'Tengeneza misimbo'], ['mfa.regenerate', 'Tengeneza upya misimbo'], ['mfa.recLeft', '{n} kati ya 10 zimebaki.'], ['mfa.recOnce', 'Misimbo hii inaonyeshwa mara MOJA tu. Inakili na ihifadhi sasa.'], ['mfa.recCopyAll', 'Nakili zote']],
    st: [['st.pwdT', 'Badilisha neno la siri'], ['st.pwdHint', 'Thibitisha neno lako la siri la sasa na weka jipya — kipindi hiki kitaendelea na mengine yatafungwa.'], ['st.pwdCurrent', 'Neno la siri la sasa'], ['st.pwdNew', 'Neno jipya la siri'], ['st.pwdNew2', 'Rudia neno jipya la siri'], ['st.pwdOk', 'Neno la siri limebadilishwa — vipindi vingine vimefungwa.'], ['st.pwdShort', 'Neno jipya la siri linahitaji herufi 6 au zaidi.'], ['st.pwdMismatch', 'Maneno mapya ya siri hayafanani.'], ['st.pwdWrong', 'Neno la siri la sasa si sahihi.'], ['st.logoutAll', 'Toka kwenye vifaa vyote'], ['st.logoutAllHint', 'Inafunga vipindi kwenye simu, kompyuta na app — ikiwemo hii.'], ['st.logoutAllConfirm', 'Kufunga kipindi kwenye VIFAA VYOTE (ikiwemo hii)?'], ['st.logoutAllOk', 'Vipindi vyote vimefungwa.'], ['st.exportData', 'Hamisha data yangu'], ['st.exportDataHint', 'Pakua faili la JSON yenye kila kitu: wasifu, kozi, maendeleo, cheti, malipo na michango.'], ['st.exportOk', 'Faili limetengenezwa — angalia folda ya vipakuliwa.'], ['st.whatsNew', 'Mpya'], ['st.whatsNewHint', 'Kilichobadilika katika toleo za hivi karibuni za jukwaa.'], ['st.whatsNewEmpty', 'Hakuna taarifa mpya iliyochapishwa kwa sasa.']],
  },
  zh: {
    au: [['au.mfaRecLabel', '恢复代码'], ['au.mfaRecUse', '没有手机？使用恢复代码'], ['au.mfaRecBack', '← 返回应用代码']],
    mfa: [['mfa.recT', '恢复代码'], ['mfa.recHint', '每个代码只能使用一次——当您无法从身份验证器应用获取代码时使用。请妥善保存：任何拥有有效代码的人都可以登录您的账户。'], ['mfa.recGen', '生成代码'], ['mfa.regenerate', '重新生成代码'], ['mfa.recLeft', '10 个代码中还剩 {n} 个可用。'], ['mfa.recOnce', '这些代码只显示一次。请立即复制并保存。'], ['mfa.recCopyAll', '全部复制']],
    st: [['st.pwdT', '修改密码'], ['st.pwdHint', '确认当前密码并设置新密码——当前会话保持登录，其他会话将被退出。'], ['st.pwdCurrent', '当前密码'], ['st.pwdNew', '新密码'], ['st.pwdNew2', '重复新密码'], ['st.pwdOk', '密码已修改——其他会话已退出。'], ['st.pwdShort', '新密码至少需要 6 个字符。'], ['st.pwdMismatch', '两次输入的新密码不一致。'], ['st.pwdWrong', '当前密码不正确。'], ['st.logoutAll', '在所有设备上退出登录'], ['st.logoutAllHint', '退出手机、电脑和应用上的所有会话——包括当前会话。'], ['st.logoutAllConfirm', '在所有设备上退出登录（包括本设备）？'], ['st.logoutAllOk', '已在所有设备上退出登录。'], ['st.exportData', '导出我的数据'], ['st.exportDataHint', '下载包含所有内容的 JSON 文件：个人资料、课程、进度、证书、付款和贡献。'], ['st.exportOk', '文件已生成——请查看下载文件夹。'], ['st.whatsNew', '新功能'], ['st.whatsNewHint', '平台最近版本的变化。'], ['st.whatsNewEmpty', '暂无发布的公告。']],
  },
}

// âncora por idioma (texto distinto dentro do mesmo ficheiro)
const LANG_MARK = {
  pt: 'Verificação em dois passos', en: 'Two-step verification', es: 'Verificación en dos pasos',
  fr: 'Vérification en deux étapes', de: 'Zwei-Faktor-Authentifizierung', ar: 'التحقق بخطوتين',
  sw: 'Thibitisho wa hatua mbili', zh: '两步验证',
}
// marcador próprio da linha mfa.unavailable (o texto do au.mfaTitle não está nessa linha)
const MFA_MARK = {
  pt: '2FA indisponível neste projecto', en: '2FA unavailable on this', es: '2FA no disponible en este',
  fr: '2FA indisponible sur ce projet', de: '2FA in diesem Supabase-Projekt nicht verfügbar',
  ar: 'المصادقة الثنائية غير متاحة', sw: '2FA haipatikani kwenye mradi huu', zh: '该 Supabase 项目无法使用双因素认证',
}

const FILES = [
  ['src/lib/i18n/dicts-1.ts', ['pt', 'en', 'es']],
  ['src/lib/i18n/dicts-2.ts', ['fr', 'de', 'ar']],
  ['src/lib/i18n/dicts-3.ts', ['sw', 'zh']],
]

let total = 0
for (const [file, langs] of FILES) {
  const src = readFileSync(file, 'utf8')
  const lines = src.split('\n')
  const inserted = { done: new Set() }
  for (let i = lines.length - 1; i >= 0; i--) {
    const L = lines[i]
    for (const lang of langs) {
      if (inserted.done.has(lang)) continue
      if (L.includes('au.mfaTitle') && L.includes(LANG_MARK[lang])) {
        if ((lines[i + 1] || '').includes("'au.mfaRecLabel':")) { inserted.done.add(lang); continue } // idempotente
        lines.splice(i + 1, 0, line(T[lang].au)); inserted.done.add(lang); total += T[lang].au.length
        continue
      }
      if (L.includes('mfa.unavailable') && MFA_MARK[lang] && L.includes(MFA_MARK[lang])) {
        if ((lines[i + 1] || '').includes("'mfa.recT':")) { continue } // idempotente
        lines.splice(i + 1, 0, line(T[lang].mfa)); total += T[lang].mfa.length
        continue
      }
      if (/^\s*'st\.account':/.test(L) && L.includes(':') ) {
        // distinguir idioma pelo valor na mesma linha
        const m = { pt: "'Conta'", en: "'Account'", es: "'Cuenta'", fr: "'Compte'", de: "'Konto'", ar: "'الحساب'", sw: "'Akaunti'", zh: "'账户'" }[lang]
        if (L.includes(m)) {
          if ((lines[i + 1] || '').includes("'st.pwdT':")) { continue } // idempotente
          lines.splice(i + 1, 0, line(T[lang].st)); total += T[lang].st.length
          inserted.done.add(lang + ':st')
        }
      }
    }
  }
  writeFileSync(file, lines.join('\n'))
  console.log(`${file}: inserido (blocos ${[...inserted.done].join(', ')})`)
}
console.log(`TOTAL chaves inseridas: ${total}`)
