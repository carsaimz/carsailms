#!/usr/bin/env python3
# Carsai LMS v2.26 — chaves i18n novas (limpar logs, reparar schema, premium por
# quota/cupão, cosméticos avançados, ranking público, verificar certificado, favoritos)
# + actualização de db.sqlMissingFn (v2.20 → v2.26) nos 8 idiomas
import re

NEW = {
"PT": """
  // v2.26 — Limpar logs
  'ad.clearLogs': 'Limpar', 'ad.clearLogsTitle': 'Limpar registos de actividade',
  'ad.clearLogsDesc': 'Apaga os registos de actividade do admin. A própria limpeza fica registada como único registo novo.',
  'ad.clearBefore': 'Apagar só anteriores a (opcional)', 'ad.clearBeforeHint': 'Sem data, apaga tudo.',
  'ad.logsCleared': '{n} registo(s) apagado(s)', 'ad.clearChat': 'Limpar conversas', 'ad.clearChatConfirm': 'Apagar TODAS as conversas do chatbot? Esta acção não pode ser revertida.',
  // v2.26 — Reparar schema
  'db.repairTitle': 'Reparar schema', 'db.repairDesc': 'Reaplica o supabase/schema.sql — resolve o erro “A função exec_sql ainda não existe” e cria tabelas novas, sem SQL Editor.',
  'db.repairBtn': 'Aplicar schema v2.26', 'db.repairBusy': 'A aplicar…', 'db.repairDone': 'Schema aplicado com sucesso — tudo actualizado para a v2.26.',
  'db.repairNeed': 'Sem fonte de ligação — define SUPABASE_DB_URL ou SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF nas variáveis da Vercel, ou cola a connection string abaixo.',
  'db.repairDbUrl': 'Connection string (opcional se já definida no servidor)', 'db.repairHint': 'Idempotente: pode correr quantas vezes quiser sem perder dados.', 'db.repairGo': '→ Reparar schema',
  // v2.26 — Premium por quota + cupão
  'prem.bQuota': '{n} cursos à escolha durante a assinatura', 'prem.bCoupon': 'Cupão gerado automaticamente com {n} usos (desconto 100%)',
  'prem.bVipBadge': 'Estado VIP com emblema exclusivo', 'prem.bCosmetics': 'Acesso antecipado a cosméticos novos na loja', 'prem.bSupport': 'Suporte prioritário',
  'prem.quotaTitle': 'Quota de cursos', 'prem.quotaLeft': 'cursos que ainda podes desbloquear', 'prem.chooseCourses': 'Escolher cursos',
  'prem.couponTitle': 'O teu cupão', 'prem.couponUses': '{n} uso(s) restante(s)', 'prem.copyCode': 'Copiar código', 'prem.copied': 'Copiado!',
  // v2.26 — Cosméticos avançados
  'shop.shape': 'Forma', 'shop.animation': 'Animação', 'shop.media': 'GIF / imagem', 'shop.mediaLoaded': 'Mídia carregada', 'shop.mediaTooBig': 'Ficheiro grande demais (máx. 600 KB)', 'shop.textColor': 'Cor do texto',
  'shop.shape_pill': 'Pílula', 'shop.shape_rounded': 'Arredondada', 'shop.shape_square': 'Quadrada', 'shop.shape_hexagon': 'Hexágono', 'shop.shape_shield': 'Escudo', 'shop.shape_ring': 'Anel',
  'shop.anim_none': 'Sem animação', 'shop.anim_shine': 'Brilho', 'shop.anim_pulse': 'Pulsar', 'shop.anim_rainbow': 'Arco-íris', 'shop.anim_bounce': 'Saltar', 'shop.anim_float': 'Flutuar', 'shop.anim_glow': 'Brilhar',
  // v2.26 — Favoritos
  'st.favorites': 'Favoritos', 'co.faved': 'Adicionado aos favoritos', 'co.unfaved': 'Removido dos favoritos', 'co.viewCourse': 'Ver curso',
  // v2.26 — Curso/quota
  'co.vipIncluded': 'Incluído no VIP', 'co.quotaCovered': 'Coberto pela quota Premium ({n} restantes)',
  'st.quotaIncluded': 'Quota Premium activa', 'st.quotaIncludedHint': 'Tens {n} curso(s) de quota — inscreve-te directamente, sem pagar.',
  // v2.26 — Ranking público
  'n.ranking': 'Ranking', 'rank.title': 'Ranking de alunos', 'rank.sub': 'Os 50 alunos com mais pontos da plataforma',
  'rank.empty': 'Ainda não há pontos registados — participa para aparecer aqui!', 'rank.hint': 'Ganha pontos concluindo aulas, testes e avaliando cursos.',
  // v2.26 — Verificar certificado
  'n.verify': 'Verificar certificado', 'verify.title': 'Verificar certificado', 'verify.sub': 'Confirma a autenticidade de um certificado pelo número de série.',
  'verify.placeholder': 'Número de série (ex.: CRS-XXXX-XXXX)', 'verify.btn': 'Verificar',
  'verify.valid': 'Certificado válido', 'verify.notFoundTitle': 'Certificado não encontrado', 'verify.notFound': 'Nenhum certificado corresponde a este número de série. Verifica se escreveu correctamente.',
  'verify.issuedTo': 'Emitido a', 'verify.course': 'Curso', 'verify.date': 'Data de emissão',
  // v2.26 — Configuração dos benefícios
  'set.premQuota': 'Cursos por assinatura (3-5)', 'set.premCouponUses': 'Usos do cupão gerado (3-5)',
  'set.premBenefitsHint': 'Cada assinatura aprovada cria um benefício com esta quota de cursos + um cupão automático com estes usos (em vez de desbloquear todos os cursos).',
""",
"EN": """
  // v2.26 — Clear logs
  'ad.clearLogs': 'Clear', 'ad.clearLogsTitle': 'Clear activity logs',
  'ad.clearLogsDesc': 'Deletes the admin activity records. The clearing itself is recorded as the only new entry.',
  'ad.clearBefore': 'Delete only entries before (optional)', 'ad.clearBeforeHint': 'No date = delete everything.',
  'ad.logsCleared': '{n} record(s) deleted', 'ad.clearChat': 'Clear chats', 'ad.clearChatConfirm': 'Delete ALL chatbot conversations? This action cannot be undone.',
  // v2.26 — Repair schema
  'db.repairTitle': 'Repair schema', 'db.repairDesc': 'Re-applies supabase/schema.sql — fixes the “exec_sql function does not exist” error and creates new tables, no SQL Editor needed.',
  'db.repairBtn': 'Apply schema v2.26', 'db.repairBusy': 'Applying…', 'db.repairDone': 'Schema applied successfully — everything is now on v2.26.',
  'db.repairNeed': 'No connection source — set SUPABASE_DB_URL or SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF in your Vercel env vars, or paste the connection string below.',
  'db.repairDbUrl': 'Connection string (optional if already set on the server)', 'db.repairHint': 'Idempotent: you can run it as many times as you like without losing data.', 'db.repairGo': '→ Repair schema',
  // v2.26 — Premium by quota + coupon
  'prem.bQuota': '{n} courses of your choice while subscribed', 'prem.bCoupon': 'Automatically generated coupon with {n} uses (100% off)',
  'prem.bVipBadge': 'VIP status with exclusive badge', 'prem.bCosmetics': 'Early access to new shop cosmetics', 'prem.bSupport': 'Priority support',
  'prem.quotaTitle': 'Course quota', 'prem.quotaLeft': 'courses you can still unlock', 'prem.chooseCourses': 'Choose courses',
  'prem.couponTitle': 'Your coupon', 'prem.couponUses': '{n} use(s) left', 'prem.copyCode': 'Copy code', 'prem.copied': 'Copied!',
  // v2.26 — Advanced cosmetics
  'shop.shape': 'Shape', 'shop.animation': 'Animation', 'shop.media': 'GIF / image', 'shop.mediaLoaded': 'Media loaded', 'shop.mediaTooBig': 'File too large (max 600 KB)', 'shop.textColor': 'Text colour',
  'shop.shape_pill': 'Pill', 'shop.shape_rounded': 'Rounded', 'shop.shape_square': 'Square', 'shop.shape_hexagon': 'Hexagon', 'shop.shape_shield': 'Shield', 'shop.shape_ring': 'Ring',
  'shop.anim_none': 'No animation', 'shop.anim_shine': 'Shine', 'shop.anim_pulse': 'Pulse', 'shop.anim_rainbow': 'Rainbow', 'shop.anim_bounce': 'Bounce', 'shop.anim_float': 'Float', 'shop.anim_glow': 'Glow',
  // v2.26 — Favourites
  'st.favorites': 'Favourites', 'co.faved': 'Added to favourites', 'co.unfaved': 'Removed from favourites', 'co.viewCourse': 'View course',
  // v2.26 — Course/quota
  'co.vipIncluded': 'Included with VIP', 'co.quotaCovered': 'Covered by your Premium quota ({n} left)',
  'st.quotaIncluded': 'Premium quota active', 'st.quotaIncludedHint': 'You have {n} quota course(s) — enrol directly, no payment.',
  // v2.26 — Public ranking
  'n.ranking': 'Ranking', 'rank.title': 'Student ranking', 'rank.sub': 'The 50 students with the most points on the platform',
  'rank.empty': 'No points recorded yet — participate to appear here!', 'rank.hint': 'Earn points by completing lessons, quizzes and reviewing courses.',
  // v2.26 — Verify certificate
  'n.verify': 'Verify certificate', 'verify.title': 'Verify certificate', 'verify.sub': 'Confirm the authenticity of a certificate by its serial number.',
  'verify.placeholder': 'Serial number (e.g. CRS-XXXX-XXXX)', 'verify.btn': 'Verify',
  'verify.valid': 'Valid certificate', 'verify.notFoundTitle': 'Certificate not found', 'verify.notFound': 'No certificate matches this serial number. Double-check the spelling.',
  'verify.issuedTo': 'Issued to', 'verify.course': 'Course', 'verify.date': 'Issue date',
  // v2.26 — Benefit settings
  'set.premQuota': 'Courses per subscription (3-5)', 'set.premCouponUses': 'Generated coupon uses (3-5)',
  'set.premBenefitsHint': 'Each approved subscription creates a benefit with this course quota + an automatic coupon with this many uses (instead of unlocking all courses).',
""",
"ES": """
  // v2.26 — Limpiar registros
  'ad.clearLogs': 'Limpiar', 'ad.clearLogsTitle': 'Limpiar registros de actividad',
  'ad.clearLogsDesc': 'Borra los registros de actividad del admin. La propia limpieza queda registrada como única entrada nueva.',
  'ad.clearBefore': 'Borrar solo anteriores a (opcional)', 'ad.clearBeforeHint': 'Sin fecha = borra todo.',
  'ad.logsCleared': '{n} registro(s) borrado(s)', 'ad.clearChat': 'Limpiar conversaciones', 'ad.clearChatConfirm': '¿Borrar TODAS las conversaciones del chatbot? Esta acción no se puede deshacer.',
  // v2.26 — Reparar schema
  'db.repairTitle': 'Reparar schema', 'db.repairDesc': 'Vuelve a aplicar supabase/schema.sql — corrige el error “la función exec_sql no existe” y crea tablas nuevas, sin SQL Editor.',
  'db.repairBtn': 'Aplicar schema v2.26', 'db.repairBusy': 'Aplicando…', 'db.repairDone': 'Schema aplicado con éxito — todo actualizado a la v2.26.',
  'db.repairNeed': 'Sin fuente de conexión — define SUPABASE_DB_URL o SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF en las variables de Vercel, o pega la connection string abajo.',
  'db.repairDbUrl': 'Connection string (opcional si ya está en el servidor)', 'db.repairHint': 'Idempotente: puedes ejecutarlo todas las veces que quieras sin perder datos.', 'db.repairGo': '→ Reparar schema',
  // v2.26 — Premium por cuota + cupón
  'prem.bQuota': '{n} cursos a tu elección durante la suscripción', 'prem.bCoupon': 'Cupón generado automáticamente con {n} usos (100% de descuento)',
  'prem.bVipBadge': 'Estado VIP con insignia exclusiva', 'prem.bCosmetics': 'Acceso anticipado a cosméticos nuevos de la tienda', 'prem.bSupport': 'Soporte prioritario',
  'prem.quotaTitle': 'Cuota de cursos', 'prem.quotaLeft': 'cursos que aún puedes desbloquear', 'prem.chooseCourses': 'Elegir cursos',
  'prem.couponTitle': 'Tu cupón', 'prem.couponUses': '{n} uso(s) restante(s)', 'prem.copyCode': 'Copiar código', 'prem.copied': '¡Copiado!',
  // v2.26 — Cosméticos avanzados
  'shop.shape': 'Forma', 'shop.animation': 'Animación', 'shop.media': 'GIF / imagen', 'shop.mediaLoaded': 'Multimedia cargada', 'shop.mediaTooBig': 'Archivo demasiado grande (máx. 600 KB)', 'shop.textColor': 'Color del texto',
  'shop.shape_pill': 'Píldora', 'shop.shape_rounded': 'Redondeada', 'shop.shape_square': 'Cuadrada', 'shop.shape_hexagon': 'Hexágono', 'shop.shape_shield': 'Escudo', 'shop.shape_ring': 'Anillo',
  'shop.anim_none': 'Sin animación', 'shop.anim_shine': 'Destello', 'shop.anim_pulse': 'Pulsar', 'shop.anim_rainbow': 'Arcoíris', 'shop.anim_bounce': 'Saltar', 'shop.anim_float': 'Flotar', 'shop.anim_glow': 'Resplandor',
  // v2.26 — Favoritos
  'st.favorites': 'Favoritos', 'co.faved': 'Añadido a favoritos', 'co.unfaved': 'Eliminado de favoritos', 'co.viewCourse': 'Ver curso',
  // v2.26 — Curso/cuota
  'co.vipIncluded': 'Incluido con VIP', 'co.quotaCovered': 'Cubierto por tu cuota Premium ({n} restantes)',
  'st.quotaIncluded': 'Cuota Premium activa', 'st.quotaIncludedHint': 'Tienes {n} curso(s) de cuota — inscríbete directamente, sin pagar.',
  // v2.26 — Ranking público
  'n.ranking': 'Ranking', 'rank.title': 'Ranking de estudiantes', 'rank.sub': 'Los 50 estudiantes con más puntos de la plataforma',
  'rank.empty': 'Todavía no hay puntos — ¡participa para aparecer aquí!', 'rank.hint': 'Gana puntos completando lecciones, tests y valorando cursos.',
  // v2.26 — Verificar certificado
  'n.verify': 'Verificar certificado', 'verify.title': 'Verificar certificado', 'verify.sub': 'Confirma la autenticidad de un certificado por su número de serie.',
  'verify.placeholder': 'Número de serie (ej.: CRS-XXXX-XXXX)', 'verify.btn': 'Verificar',
  'verify.valid': 'Certificado válido', 'verify.notFoundTitle': 'Certificado no encontrado', 'verify.notFound': 'Ningún certificado coincide con este número de serie. Revisa la escritura.',
  'verify.issuedTo': 'Emitido a', 'verify.course': 'Curso', 'verify.date': 'Fecha de emisión',
  // v2.26 — Configuración de beneficios
  'set.premQuota': 'Cursos por suscripción (3-5)', 'set.premCouponUses': 'Usos del cupón generado (3-5)',
  'set.premBenefitsHint': 'Cada suscripción aprobada crea un beneficio con esta cuota de cursos + un cupón automático con estos usos (en vez de desbloquear todos los cursos).',
""",
"FR": """
  // v2.26 — Vider les journaux
  'ad.clearLogs': 'Vider', 'ad.clearLogsTitle': 'Vider les journaux d’activité',
  'ad.clearLogsDesc': 'Supprime les entrées d’activité de l’admin. Le vidage lui-même est enregistré comme unique nouvelle entrée.',
  'ad.clearBefore': 'Supprimer seulement avant (optionnel)', 'ad.clearBeforeHint': 'Sans date = tout supprimer.',
  'ad.logsCleared': '{n} entrée(s) supprimée(s)', 'ad.clearChat': 'Vider les conversations', 'ad.clearChatConfirm': 'Supprimer TOUTES les conversations du chatbot ? Action irréversible.',
  // v2.26 — Réparer le schéma
  'db.repairTitle': 'Réparer le schéma', 'db.repairDesc': 'Réapplique supabase/schema.sql — corrige l’erreur « la fonction exec_sql n’existe pas » et crée les nouvelles tables, sans SQL Editor.',
  'db.repairBtn': 'Appliquer le schéma v2.26', 'db.repairBusy': 'Application…', 'db.repairDone': 'Schéma appliqué avec succès — tout est passé en v2.26.',
  'db.repairNeed': 'Aucune source de connexion — définis SUPABASE_DB_URL ou SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF dans les variables Vercel, ou colle la connection string ci-dessous.',
  'db.repairDbUrl': 'Connection string (optionnelle si déjà définie côté serveur)', 'db.repairHint': 'Idempotent : tu peux l’exécuter autant de fois que nécessaire sans perdre de données.', 'db.repairGo': '→ Réparer le schéma',
  // v2.26 — Premium par quota + coupon
  'prem.bQuota': '{n} cours au choix pendant l’abonnement', 'prem.bCoupon': 'Coupon généré automatiquement avec {n} utilisations (100 % de réduction)',
  'prem.bVipBadge': 'Statut VIP avec badge exclusif', 'prem.bCosmetics': 'Accès anticipé aux nouveaux cosmétiques de la boutique', 'prem.bSupport': 'Support prioritaire',
  'prem.quotaTitle': 'Quota de cours', 'prem.quotaLeft': 'cours que tu peux encore débloquer', 'prem.chooseCourses': 'Choisir des cours',
  'prem.couponTitle': 'Ton coupon', 'prem.couponUses': '{n} utilisation(s) restante(s)', 'prem.copyCode': 'Copier le code', 'prem.copied': 'Copié !',
  // v2.26 — Cosmétiques avancés
  'shop.shape': 'Forme', 'shop.animation': 'Animation', 'shop.media': 'GIF / image', 'shop.mediaLoaded': 'Média chargé', 'shop.mediaTooBig': 'Fichier trop volumineux (max 600 Ko)', 'shop.textColor': 'Couleur du texte',
  'shop.shape_pill': 'Pilule', 'shop.shape_rounded': 'Arrondie', 'shop.shape_square': 'Carrée', 'shop.shape_hexagon': 'Hexagone', 'shop.shape_shield': 'Bouclier', 'shop.shape_ring': 'Anneau',
  'shop.anim_none': 'Sans animation', 'shop.anim_shine': 'Éclat', 'shop.anim_pulse': 'Pulsation', 'shop.anim_rainbow': 'Arc-en-ciel', 'shop.anim_bounce': 'Rebond', 'shop.anim_float': 'Flotter', 'shop.anim_glow': 'Lueur',
  // v2.26 — Favoris
  'st.favorites': 'Favoris', 'co.faved': 'Ajouté aux favoris', 'co.unfaved': 'Retiré des favoris', 'co.viewCourse': 'Voir le cours',
  // v2.26 — Cours/quota
  'co.vipIncluded': 'Inclus avec le VIP', 'co.quotaCovered': 'Couvert par ton quota Premium ({n} restants)',
  'st.quotaIncluded': 'Quota Premium actif', 'st.quotaIncludedHint': 'Il te reste {n} cours de quota — inscris-toi directement, sans payer.',
  // v2.26 — Classement public
  'n.ranking': 'Classement', 'rank.title': 'Classement des étudiants', 'rank.sub': 'Les 50 étudiants avec le plus de points de la plateforme',
  'rank.empty': 'Aucun point enregistré — participe pour apparaître ici !', 'rank.hint': 'Gagne des points en terminant des leçons, des quiz et en évaluant des cours.',
  // v2.26 — Vérifier un certificat
  'n.verify': 'Vérifier un certificat', 'verify.title': 'Vérifier un certificat', 'verify.sub': 'Confirme l’authenticité d’un certificat via son numéro de série.',
  'verify.placeholder': 'Numéro de série (ex. : CRS-XXXX-XXXX)', 'verify.btn': 'Vérifier',
  'verify.valid': 'Certificat valide', 'verify.notFoundTitle': 'Certificat introuvable', 'verify.notFound': 'Aucun certificat ne correspond à ce numéro de série. Vérifie la saisie.',
  'verify.issuedTo': 'Délivré à', 'verify.course': 'Cours', 'verify.date': 'Date d’émission',
  // v2.26 — Réglages des avantages
  'set.premQuota': 'Cours par abonnement (3-5)', 'set.premCouponUses': 'Utilisations du coupon généré (3-5)',
  'set.premBenefitsHint': 'Chaque abonnement approuvé crée un avantage avec ce quota de cours + un coupon automatique avec ce nombre d’utilisations (au lieu de débloquer tous les cours).',
""",
"DE": """
  // v2.26 — Protokolle löschen
  'ad.clearLogs': 'Löschen', 'ad.clearLogsTitle': 'Aktivitätsprotokoll löschen',
  'ad.clearLogsDesc': 'Löscht die Aktivitätseinträge des Admins. Die Löschung selbst wird als einzige neue Notiz erfasst.',
  'ad.clearBefore': 'Nur Einträge vor diesem Datum löschen (optional)', 'ad.clearBeforeHint': 'Ohne Datum = alles löschen.',
  'ad.logsCleared': '{n} Eintrag/Einträge gelöscht', 'ad.clearChat': 'Chats löschen', 'ad.clearChatConfirm': 'Wirklich ALLE Chatbot-Gespräche löschen? Dies kann nicht rückgängig gemacht werden.',
  // v2.26 — Schema reparieren
  'db.repairTitle': 'Schema reparieren', 'db.repairDesc': 'Wendet supabase/schema.sql erneut an — behebt den Fehler „Funktion exec_sql existiert nicht“ und erstellt neue Tabellen, ganz ohne SQL Editor.',
  'db.repairBtn': 'Schema v2.26 anwenden', 'db.repairBusy': 'Wird angewendet…', 'db.repairDone': 'Schema erfolgreich angewendet — alles ist jetzt auf v2.26.',
  'db.repairNeed': 'Keine Verbindungsquelle — setze SUPABASE_DB_URL oder SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF in den Vercel-Variablen oder füge unten die Connection String ein.',
  'db.repairDbUrl': 'Connection String (optional, falls serverseitig gesetzt)', 'db.repairHint': 'Idempotent: kannst du beliebig oft ausführen, ohne Daten zu verlieren.', 'db.repairGo': '→ Schema reparieren',
  // v2.26 — Premium mit Kontingent + Gutschein
  'prem.bQuota': '{n} freely wählbare Kurse während des Abos', 'prem.bCoupon': 'Automatisch erzeugter Gutschein mit {n} Einlösungen (100 % Rabatt)',
  'prem.bVipBadge': 'VIP-Status mit exklusivem Abzeichen', 'prem.bCosmetics': 'Früher Zugang zu neuen Shop-Kosmetika', 'prem.bSupport': 'Prioritäts-Support',
  'prem.quotaTitle': 'Kurskontingent', 'prem.quotaLeft': 'Kurse, die du noch freischalten kannst', 'prem.chooseCourses': 'Kurse auswählen',
  'prem.couponTitle': 'Dein Gutschein', 'prem.couponUses': '{n} Einlösung(en) übrig', 'prem.copyCode': 'Code kopieren', 'prem.copied': 'Kopiert!',
  // v2.26 — Erweiterte Kosmetika
  'shop.shape': 'Form', 'shop.animation': 'Animation', 'shop.media': 'GIF / Bild', 'shop.mediaLoaded': 'Medium geladen', 'shop.mediaTooBig': 'Datei zu groß (max. 600 KB)', 'shop.textColor': 'Textfarbe',
  'shop.shape_pill': 'Pille', 'shop.shape_rounded': 'Gerundet', 'shop.shape_square': 'Quadratisch', 'shop.shape_hexagon': 'Sechseck', 'shop.shape_shield': 'Schild', 'shop.shape_ring': 'Ring',
  'shop.anim_none': 'Keine Animation', 'shop.anim_shine': 'Glanz', 'shop.anim_pulse': 'Pulsieren', 'shop.anim_rainbow': 'Regenbogen', 'shop.anim_bounce': 'Hüpfen', 'shop.anim_float': 'Schweben', 'shop.anim_glow': 'Leuchten',
  // v2.26 — Favoriten
  'st.favorites': 'Favoriten', 'co.faved': 'Zu Favoriten hinzugefügt', 'co.unfaved': 'Aus Favoriten entfernt', 'co.viewCourse': 'Kurs ansehen',
  // v2.26 — Kurs/Kontingent
  'co.vipIncluded': 'Im VIP enthalten', 'co.quotaCovered': 'Durch dein Premium-Kontingent abgedeckt ({n} übrig)',
  'st.quotaIncluded': 'Premium-Kontingent aktiv', 'st.quotaIncludedHint': 'Du hast {n} Kontingent-Kurs(e) — schreibe dich direkt ein, ohne zu zahlen.',
  // v2.26 — Öffentliches Ranking
  'n.ranking': 'Rangliste', 'rank.title': 'Studenten-Rangliste', 'rank.sub': 'Die 50 Studenten mit den meisten Punkten der Plattform',
  'rank.empty': 'Noch keine Punkte — mach mit, um hier zu erscheinen!', 'rank.hint': 'Sammle Punkte mit Lektionen, Quiz und Kursbewertungen.',
  // v2.26 — Zertifikat prüfen
  'n.verify': 'Zertifikat prüfen', 'verify.title': 'Zertifikat prüfen', 'verify.sub': 'Bestätige die Echtheit eines Zertifikats über die Seriennummer.',
  'verify.placeholder': 'Seriennummer (z. B. CRS-XXXX-XXXX)', 'verify.btn': 'Prüfen',
  'verify.valid': 'Gültiges Zertifikat', 'verify.notFoundTitle': 'Zertifikat nicht gefunden', 'verify.notFound': 'Kein Zertifikat passt zu dieser Seriennummer. Bitte Schreibweise prüfen.',
  'verify.issuedTo': 'Ausgestellt an', 'verify.course': 'Kurs', 'verify.date': 'Ausstellungsdatum',
  // v2.26 — Vorteils-Einstellungen
  'set.premQuota': 'Kurse pro Abo (3-5)', 'set.premCouponUses': 'Einlösungen des erzeugten Gutscheins (3-5)',
  'set.premBenefitsHint': 'Jedes genehmigte Abo erzeugt einen Vorteil mit diesem Kurskontingent + einen automatischen Gutschein mit diesen Einlösungen (statt alle Kurse freizuschalten).',
""",
"AR": """
  // v2.26 — مسح السجلات
  'ad.clearLogs': 'مسح', 'ad.clearLogsTitle': 'مسح سجلات النشاط',
  'ad.clearLogsDesc': 'يحذف سجلات نشاط المشرف. يُسجَّل مسح السجلات نفسه كمُدخل جديد وحيد.',
  'ad.clearBefore': 'حذف ما قبل تاريخ معين فقط (اختياري)', 'ad.clearBeforeHint': 'بدون تاريخ = حذف الكل.',
  'ad.logsCleared': 'تم حذف {n} سجل', 'ad.clearChat': 'مسح المحادثات', 'ad.clearChatConfirm': 'حذف كل محادثات روبوت الدردشة؟ لا يمكن التراجع عن هذا الإجراء.',
  // v2.26 — إصلاح المخطط
  'db.repairTitle': 'إصلاح المخطط', 'db.repairDesc': 'يعيد تطبيق supabase/schema.sql — يحل خطأ «دالة exec_sql غير موجودة» وينشئ الجداول الجديدة دون SQL Editor.',
  'db.repairBtn': 'تطبيق المخطط v2.26', 'db.repairBusy': 'جارٍ التطبيق…', 'db.repairDone': 'تم تطبيق المخطط بنجاح — كل شيء الآن على v2.26.',
  'db.repairNeed': 'لا يوجد مصدر اتصال — عيّن SUPABASE_DB_URL أو SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF في متغيرات Vercel، أو الصق سلسلة الاتصال أدناه.',
  'db.repairDbUrl': 'سلسلة الاتصال (اختيارية إذا كانت معرّفة على الخادم)', 'db.repairHint': 'آمن للتكرار: يمكنك تشغيله عدة مرات دون فقدان البيانات.', 'db.repairGo': '→ إصلاح المخطط',
  // v2.26 — Premium بالحصة والقسيمة
  'prem.bQuota': '{n} دورة من اختيارك خلال الاشتراك', 'prem.bCoupon': 'قسيمة تُنشأ تلقائياً بـ {n} استخدامات (خصم 100%)',
  'prem.bVipBadge': 'حالة VIP مع شارة حصرية', 'prem.bCosmetics': 'وصول مبكر إلى مستحضرات جديدة في المتجر', 'prem.bSupport': 'دعم ذو أولوية',
  'prem.quotaTitle': 'حصة الدورات', 'prem.quotaLeft': 'دورات يمكنك فتحها بعد', 'prem.chooseCourses': 'اختر الدورات',
  'prem.couponTitle': 'قسيمتك', 'prem.couponUses': 'بقيت {n} استخدامات', 'prem.copyCode': 'نسخ الكود', 'prem.copied': 'تم النسخ!',
  // v2.26 — مستحضرات متقدمة
  'shop.shape': 'الشكل', 'shop.animation': 'الحركة', 'shop.media': 'GIF / صورة', 'shop.mediaLoaded': 'تم تحميل الوسائط', 'shop.mediaTooBig': 'الملف كبير جداً (بحد أقصى 600 كيلوبايت)', 'shop.textColor': 'لون النص',
  'shop.shape_pill': 'حبوب', 'shop.shape_rounded': 'مستدير', 'shop.shape_square': 'مربع', 'shop.shape_hexagon': 'سداسي', 'shop.shape_shield': 'درع', 'shop.shape_ring': 'حلقة',
  'shop.anim_none': 'بدون حركة', 'shop.anim_shine': 'لمعان', 'shop.anim_pulse': 'نبض', 'shop.anim_rainbow': 'قوس قزح', 'shop.anim_bounce': 'قفز', 'shop.anim_float': 'طفو', 'shop.anim_glow': 'توهج',
  // v2.26 — المفضلة
  'st.favorites': 'المفضلة', 'co.faved': 'أُضيف إلى المفضلة', 'co.unfaved': 'أُزيل من المفضلة', 'co.viewCourse': 'عرض الدورة',
  // v2.26 — الدورة/الحصة
  'co.vipIncluded': 'مشمول مع VIP', 'co.quotaCovered': 'مشمول بحصتك المميزة (بقيت {n})',
  'st.quotaIncluded': 'الحصة المميزة نشطة', 'st.quotaIncludedHint': 'لديك {n} دورة من الحصة — سجّل مباشرة دون دفع.',
  // v2.26 — الترتيب العام
  'n.ranking': 'الترتيب', 'rank.title': 'ترتيب الطلاب', 'rank.sub': 'الطلاب الخمسون الأعلى نقاطاً على المنصة',
  'rank.empty': 'لا توجد نقاط بعد — شارك لتظهر هنا!', 'rank.hint': 'اكسب النقاط بإكمال الدروس والاختبارات وتقييم الدورات.',
  // v2.26 — التحقق من الشهادة
  'n.verify': 'التحقق من الشهادة', 'verify.title': 'التحقق من الشهادة', 'verify.sub': 'أكد صحة شهادة عبر رقمها التسلسلي.',
  'verify.placeholder': 'الرقم التسلسلي (مثال: CRS-XXXX-XXXX)', 'verify.btn': 'تحقق',
  'verify.valid': 'شهادة صحيحة', 'verify.notFoundTitle': 'الشهادة غير موجودة', 'verify.notFound': 'لا توجد شهادة مطابقة لهذا الرقم التسلسلي. تحقق من الكتابة.',
  'verify.issuedTo': 'صادرة إلى', 'verify.course': 'الدورة', 'verify.date': 'تاريخ الإصدار',
  // v2.26 — إعدادات المزايا
  'set.premQuota': 'الدورات لكل اشتراك (3-5)', 'set.premCouponUses': 'استخدامات القسيمة المُنشأة (3-5)',
  'set.premBenefitsHint': 'كل اشتراك معتمد ينشئ ميزة بحصة دورات هذه + قسيمة تلقائية بعدد استخداماتها (بدلاً من فتح كل الدورات).',
""",
"SW": """
  // v2.26 — Kufuta kumbukumbu
  'ad.clearLogs': 'Futa', 'ad.clearLogsTitle': 'Futa kumbukumbu za shughuli',
  'ad.clearLogsDesc': 'Hufuta kumbukumbu za shughuli za msimamizi. Ufutaji wenyewe hurekodiwa kama kipengele kipya pekee.',
  'ad.clearBefore': 'Futa zile kabla ya (hiari)', 'ad.clearBeforeHint': 'Bila tarehe = futa zote.',
  'ad.logsCleared': 'Kumbukumbu {n} zimefutwa', 'ad.clearChat': 'Futa mazungumzo', 'ad.clearChatConfirm': 'Ufute mazungumzo YOTE ya chatbot? Kitendo hiki hakiwezi kurejeshwa.',
  // v2.26 — Rekebisha schema
  'db.repairTitle': 'Rekebisha schema', 'db.repairDesc': 'Inatumia tena supabase/schema.sql — inatatua hitilafu ya “exec_sql haipo” na kuunda majedwali mapya, bila SQL Editor.',
  'db.repairBtn': 'Tumia schema v2.26', 'db.repairBusy': 'Inatuma…', 'db.repairDone': 'Schema imetumwa kwa mafanikio — kila kitu sasa ni v2.26.',
  'db.repairNeed': 'Hakuna chanzo cha muunganisho — weka SUPABASE_DB_URL au SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF kwenye vigezo vya Vercel, au weka connection string hapa chini.',
  'db.repairDbUrl': 'Connection string (hiari ikiwa imewekwa kwenye seva)', 'db.repairHint': 'Inaweza kurudiwarishwa: unaweza kuiendesha mara nyingi bila kupoteza data.', 'db.repairGo': '→ Rekebisha schema',
  // v2.26 — Premium kwa mgao + kuponi
  'prem.bQuota': 'Kozi {n} za kuchaguliwa wakati wa usajili', 'prem.bCoupon': 'Kuponi inayozalishwa kiotomatiki na matumizi {n} (punguzo 100%)',
  'prem.bVipBadge': 'Kiwango cha VIP chenye beji ya kipekee', 'prem.bCosmetics': 'Ufikiaji wa mapema wa kosmetiki mpya za duka', 'prem.bSupport': 'Msaada wa kipaumbele',
  'prem.quotaTitle': 'Mgao wa kozi', 'prem.quotaLeft': 'kozi unazoweza kufungua bado', 'prem.chooseCourses': 'Chagua kozi',
  'prem.couponTitle': 'Kuponi yako', 'prem.couponUses': 'matumizi {n} yamebaki', 'prem.copyCode': 'Nakili kodi', 'prem.copied': 'Imenakiliwa!',
  // v2.26 — Kosmetiki za hali ya juu
  'shop.shape': 'Umbo', 'shop.animation': 'Mwendo', 'shop.media': 'GIF / picha', 'shop.mediaLoaded': 'Media imepakiwa', 'shop.mediaTooBig': 'Faili likubwa mno (kikomo 600 KB)', 'shop.textColor': 'Rangi ya maandishi',
  'shop.shape_pill': 'Pilula', 'shop.shape_rounded': 'Yenye miringo', 'shop.shape_square': 'Mraba', 'shop.shape_hexagon': 'Mstatili sita', 'shop.shape_shield': 'Ngao', 'shop.shape_ring': 'Peti',
  'shop.anim_none': 'Bila mwendo', 'shop.anim_shine': 'Mng\'ao', 'shop.anim_pulse': 'Kupasua', 'shop.anim_rainbow': 'Upinde wa mvua', 'shop.anim_bounce': 'Kuruka', 'shop.anim_float': 'Kuelea', 'shop.anim_glow': 'Kung\'aa',
  // v2.26 — Vipendwa
  'st.favorites': 'Vipendwa', 'co.faved': 'Kimeongezwa kwenye vipendwa', 'co.unfaved': 'Kimeondolewa kwenye vipendwa', 'co.viewCourse': 'Ona kozi',
  // v2.26 — Kozi/mgao
  'co.vipIncluded': 'Imejumlishwa na VIP', 'co.quotaCovered': 'Imejumlishwa na mgao wako wa Premium ({n} zimebaki)',
  'st.quotaIncluded': 'Mgao wa Premium unatumika', 'st.quotaIncludedHint': 'Una kozi {n} za mgao — jiandikishe moja kwa moja bila kulipa.',
  // v2.26 — Daraja la umma
  'n.ranking': 'Daraja', 'rank.title': 'Daraja la wanafunzi', 'rank.sub': 'Wanafunzi 50 wenye pointi nyingi zaidi kwenye jukwaa',
  'rank.empty': 'Hakuna pointi bado — shiriki kuonekana hapa!', 'rank.hint': 'Pata pointi kwa kukamilisha masomo, majaribio na kukagua kozi.',
  // v2.26 — Thibitisha cheti
  'n.verify': 'Thibitisha cheti', 'verify.title': 'Thibitisha cheti', 'verify.sub': 'Thibitisha uhalali wa cheti kwa namba ya mfululizo.',
  'verify.placeholder': 'Namba ya mfululizo (mf.: CRS-XXXX-XXXX)', 'verify.btn': 'Thibitisha',
  'verify.valid': 'Cheti halali', 'verify.notFoundTitle': 'Cheti hakipatikani', 'verify.notFound': 'Hakuna cheti linalolingana na namba hii. Angalia uandishi.',
  'verify.issuedTo': 'Imetolewa kwa', 'verify.course': 'Kozi', 'verify.date': 'Tarehe ya kutoa',
  // v2.26 — Mipangilio ya manufaa
  'set.premQuota': 'Kozi kwa kila usajili (3-5)', 'set.premCouponUses': 'Matumizi ya kuponi iliyozalishwa (3-5)',
  'set.premBenefitsHint': 'Kila usajili unaoidhinishwa unaunda manufaa yenye mgao huu wa kozi + kuponi ya kiotomatiki yenye matumizi haya (badala ya kufungua kozi zote).',
""",
"ZH": """
  // v2.26 — 清除日志
  'ad.clearLogs': '清除', 'ad.clearLogsTitle': '清除活动日志',
  'ad.clearLogsDesc': '删除管理员活动记录。清除操作本身会作为唯一的新记录保留。',
  'ad.clearBefore': '仅删除此日期之前的记录（可选）', 'ad.clearBeforeHint': '不填日期 = 全部删除。',
  'ad.logsCleared': '已删除 {n} 条记录', 'ad.clearChat': '清除对话', 'ad.clearChatConfirm': '删除聊天机器人的全部对话？此操作无法撤销。',
  // v2.26 — 修复架构
  'db.repairTitle': '修复架构', 'db.repairDesc': '重新应用 supabase/schema.sql — 解决“exec_sql 函数不存在”的错误并创建新表，无需 SQL 编辑器。',
  'db.repairBtn': '应用 v2.26 架构', 'db.repairBusy': '正在应用…', 'db.repairDone': '架构应用成功 — 现已全部更新至 v2.26。',
  'db.repairNeed': '没有连接来源 — 请在 Vercel 环境变量中设置 SUPABASE_DB_URL 或 SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF，或在下方粘贴连接字符串。',
  'db.repairDbUrl': '连接字符串（若服务器已设置则可选）', 'db.repairHint': '可重复执行：随意运行多次都不会丢失数据。', 'db.repairGo': '→ 修复架构',
  // v2.26 — 按配额 + 优惠码的 Premium
  'prem.bQuota': '订阅期内任选 {n} 门课程', 'prem.bCoupon': '自动生成优惠码，可用 {n} 次（100% 折扣）',
  'prem.bVipBadge': 'VIP 身份与专属徽章', 'prem.bCosmetics': '优先体验商店新装扮', 'prem.bSupport': '优先客服支持',
  'prem.quotaTitle': '课程配额', 'prem.quotaLeft': '门课程仍可解锁', 'prem.chooseCourses': '选择课程',
  'prem.couponTitle': '你的优惠码', 'prem.couponUses': '剩余 {n} 次使用', 'prem.copyCode': '复制代码', 'prem.copied': '已复制！',
  // v2.26 — 高级装扮
  'shop.shape': '形状', 'shop.animation': '动画', 'shop.media': 'GIF / 图片', 'shop.mediaLoaded': '媒体已加载', 'shop.mediaTooBig': '文件过大（最多 600 KB）', 'shop.textColor': '文字颜色',
  'shop.shape_pill': '胶囊', 'shop.shape_rounded': '圆角', 'shop.shape_square': '方形', 'shop.shape_hexagon': '六边形', 'shop.shape_shield': '盾形', 'shop.shape_ring': '圆环',
  'shop.anim_none': '无动画', 'shop.anim_shine': '闪光', 'shop.anim_pulse': '脉动', 'shop.anim_rainbow': '彩虹', 'shop.anim_bounce': '弹跳', 'shop.anim_float': '漂浮', 'shop.anim_glow': '发光',
  // v2.26 — 收藏
  'st.favorites': '收藏', 'co.faved': '已加入收藏', 'co.unfaved': '已从收藏移除', 'co.viewCourse': '查看课程',
  // v2.26 — 课程/配额
  'co.vipIncluded': 'VIP 包含', 'co.quotaCovered': '由 Premium 配额覆盖（剩 {n} 门）',
  'st.quotaIncluded': 'Premium 配额生效中', 'st.quotaIncludedHint': '你还有 {n} 门配额课程 — 直接报名，无需付费。',
  // v2.26 — 公开排行榜
  'n.ranking': '排行榜', 'rank.title': '学员排行榜', 'rank.sub': '平台积分最高的 50 名学员',
  'rank.empty': '还没有积分记录 — 快来参与，登上榜单！', 'rank.hint': '完成课程、测验和评价课程即可获得积分。',
  // v2.26 — 验证证书
  'n.verify': '验证证书', 'verify.title': '验证证书', 'verify.sub': '通过序列号确认证书的真实性。',
  'verify.placeholder': '序列号（例如：CRS-XXXX-XXXX）', 'verify.btn': '验证',
  'verify.valid': '证书有效', 'verify.notFoundTitle': '未找到证书', 'verify.notFound': '没有证书与此序列号匹配。请检查输入是否正确。',
  'verify.issuedTo': '颁发给', 'verify.course': '课程', 'verify.date': '颁发日期',
  // v2.26 — 权益设置
  'set.premQuota': '每份订阅的课程数 (3-5)', 'set.premCouponUses': '生成的优惠码可用次数 (3-5)',
  'set.premBenefitsHint': '每笔获批订阅都会创建一份权益，包含此课程配额 + 相应使用次数的自动优惠码（而不是解锁全部课程）。',
""",
}

UPDATE_SQL_MISSING = {
  'PT': ('A função exec_sql ainda não existe na base de dados — re-importa o supabase/schema.sql actualizado (v2.20).',
         'A função exec_sql ainda não existe na base de dados — usa o botão “Reparar schema” abaixo ou re-importa o supabase/schema.sql (v2.26).'),
  'EN': ('The exec_sql function does not exist yet — re-import the updated supabase/schema.sql (v2.20).',
         'The exec_sql function does not exist yet — use the “Repair schema” button below or re-import supabase/schema.sql (v2.26).'),
  'ES': ('La función exec_sql aún no existe — reimporta el supabase/schema.sql actualizado (v2.20).',
         'La función exec_sql aún no existe — usa el botón “Reparar schema” de abajo o reimporta supabase/schema.sql (v2.26).'),
  'FR': ('La fonction exec_sql n’existe pas encore — réimporte le supabase/schema.sql mis à jour (v2.20).',
         'La fonction exec_sql n’existe pas encore — utilise le bouton « Réparer le schéma » ci-dessous ou réimporte supabase/schema.sql (v2.26).'),
  'DE': ('Die Funktion exec_sql existiert noch nicht — importiere die aktualisierte supabase/schema.sql erneut (v2.20).',
         'Die Funktion exec_sql existiert noch nicht — nutze die Schaltfläche „Schema reparieren“ unten oder importiere supabase/schema.sql erneut (v2.26).'),
  'AR': ('دالة exec_sql غير موجودة بعد — أعد استيراد supabase/schema.sql المحدث (v2.20).',
         'دالة exec_sql غير موجودة بعد — استخدم زر «إصلاح المخطط» أدناه أو أعد استيراد supabase/schema.sql (v2.26).'),
  'SW': ('Chakata cha exec_sql hakipo bado — ingiza tena supabase/schema.sql iliyosasishwa (v2.20).',
         'Chakata cha exec_sql hakipo bado — tumia kitufe cha “Rekebisha schema” hapo chini au ingiza tena supabase/schema.sql (v2.26).'),
  'ZH': ('exec_sql 函数尚不存在 — 请重新导入更新后的 supabase/schema.sql（v2.20）。',
         'exec_sql 函数尚不存在 — 请使用下方“修复架构”按钮，或重新导入 supabase/schema.sql（v2.26）。'),
}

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
for lang, block in NEW.items():
    for m in re.finditer(r"'([a-z]+\.[A-Za-z0-9]+)':", block):
        if m.group(1) not in NEW_KEYS:
            NEW_KEYS.append(m.group(1))
print(f'{len(NEW_KEYS)} chaves novas')

for path, const, lang in TARGETS:
    src = open(path).read()
    marker = f'export const {const}: Dict = {{\n'
    assert marker in src, f'{path}: marker {const} em falta'
    start = src.index(marker)
    nxt = src.find('export const', start + len(marker))
    end = nxt if nxt > 0 else len(src)
    seg = src[start:end]

    changed = False
    # 1) actualizar db.sqlMissingFn (v2.20 → v2.26) dentro deste bloco de idioma
    old_t, new_t = UPDATE_SQL_MISSING[lang]
    old_line = f"'db.sqlMissingFn': '{old_t}'"
    if old_line in seg:
        seg = seg.replace(old_line, f"'db.sqlMissingFn': '{new_t}'")
        changed = True

    # 2) inserir o bloco novo logo a seguir ao marker (idempotente)
    if "'db.repairTitle'" not in seg:
        seg = marker + NEW[lang] + seg[len(marker):]
        changed = True

    if changed:
        src = src[:start] + seg + src[end:]
        open(path, 'w').write(src)
        print(f'{path} [{const}]: actualizado')
    else:
        print(f'{path} [{const}]: nada a fazer')

print('Concluído.')
