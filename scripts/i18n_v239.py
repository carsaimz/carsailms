#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.39 (lote O): chaves i18n novas para amizades, perfis públicos @username,
grupos de estudo com auditoria e campo de @username no perfil.
fr.* (amizades) · u.* (perfil público) · gr.* (grupos + auditoria) · pr.username*
n.friends / n.groups (navs)."""
import io, sys, pathlib
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

ROOT = pathlib.Path('/home/z/my-project')

# ── chaves NOVAS: [pt, en, es, fr, de, ar, sw, zh] ────────────────────────────
K = {
 # navegação
 'n.friends': ['Amigos', 'Friends', 'Amigos', 'Amis', 'Freunde', 'الأصدقاء', 'Marafiki', '好友'],
 'n.groups': ['Grupos', 'Groups', 'Grupos', 'Groupes', 'Gruppen', 'المجموعات', 'Vikundi', '群组'],
 # amizades
 'fr.title': ['Amizades', 'Friends', 'Amistades', 'Amitiés', 'Freundschaften', 'الصداقات', 'Urafiki', '好友关系'],
 'fr.addFriend': ['Adicionar amigo', 'Add friend', 'Añadir amigo', 'Ajouter un ami', 'Freund hinzufügen', 'إضافة صديق', 'Ongeza rafiki', '添加好友'],
 'fr.requestsIn': ['Pedidos recebidos', 'Received requests', 'Solicitudes recibidas', 'Demandes reçues', 'Erhaltene Anfragen', 'الطلبات الواردة', 'Maombi yaliyopokelewa', '收到的请求'],
 'fr.requestsOut': ['Pedidos enviados', 'Sent requests', 'Solicitudes enviadas', 'Demandes envoyées', 'Gesendete Anfragen', 'الطلبات المرسلة', 'Maombi yaliyotumwa', '已发出的请求'],
 'fr.pending': ['à espera…', 'pending…', 'en espera…', 'en attente…', 'ausstehend…', 'قيد الانتظار…', 'inasubiri…', '等待中…'],
 'fr.accept': ['Aceitar', 'Accept', 'Aceptar', 'Accepter', 'Annehmen', 'قبول', 'Kubali', '接受'],
 'fr.decline': ['Recusar', 'Decline', 'Rechazar', 'Refuser', 'Ablehnen', 'رفض', 'Kataa', '拒绝'],
 'fr.accepted': ['Pedido aceite', 'Request accepted', 'Solicitud aceptada', 'Demande acceptée', 'Anfrage angenommen', 'تم قبول الطلب', 'Ombi limekubaliwa', '请求已接受'],
 'fr.declined': ['Pedido recusado', 'Request declined', 'Solicitud rechazada', 'Demande refusée', 'Anfrage abgelehnt', 'تم رفض الطلب', 'Ombi limekataliwa', '请求已拒绝'],
 'fr.removed': ['Amizade removida', 'Friend removed', 'Amigo eliminado', 'Ami supprimé', 'Freund entfernt', 'تمت إزالة الصديق', 'Rafiki ameondolewa', '好友已移除'],
 'fr.message': ['Mensagem', 'Message', 'Mensaje', 'Message', 'Nachricht', 'رسالة', 'Ujumbe', '消息'],
 'fr.remove': ['Remover amigo', 'Remove friend', 'Eliminar amigo', 'Supprimer l’ami', 'Freund entfernen', 'إزالة الصديق', 'Ondoa rafiki', '移除好友'],
 'fr.empty': ['Ainda não tens amigos — adiciona pelo @username', 'No friends yet — add by @username', 'Aún no tienes amigos — añade por @username', 'Pas encore d’amis — ajoute par @username', 'Noch keine Freunde — füge per @username hinzu', 'لا أصدقاء بعد — أضف عبر @username', 'Hakuna marafiki bado — ongeza kwa @username', '还没有好友 — 通过 @username 添加'],
 'fr.addHint': ['Procura pelo @username ou nome e envia um pedido.', 'Search by @username or name and send a request.', 'Busca por @username o nombre y envía una solicitud.', 'Cherche par @username ou nom et envoie une demande.', 'Suche nach @username oder Name und sende eine Anfrage.', 'ابحث عن @username أو الاسم وأرسل طلباً.', 'Tafuta kwa @username au jina na utume ombi.', '通过 @username 或姓名搜索并发送请求。'],
 'fr.searchPh': ['@username ou nome…', '@username or name…', '@username o nombre…', '@username ou nom…', '@username oder Name…', '@username أو الاسم…', '@username au jina…', '@username 或姓名…'],
 'fr.noUsers': ['Nenhum utilizador encontrado', 'No user found', 'Ningún usuario encontrado', 'Aucun utilisateur trouvé', 'Kein Benutzer gefunden', 'لا يوجد مستخدم', 'Hakuna mtumiaji aliyepatikana', '未找到用户'],
 'fr.invite': ['Convidar', 'Invite', 'Invitar', 'Inviter', 'Einladen', 'دعوة', 'Kariri', '邀请'],
 'fr.sent': ['Pedido de amizade enviado', 'Friend request sent', 'Solicitud de amistad enviada', 'Demande d’amitié envoyée', 'Freundschaftsanfrage gesendet', 'تم إرسال طلب الصداقة', 'Ombi la urafiki limetumwa', '好友请求已发送'],
 'fr.respond': ['Responder', 'Respond', 'Responder', 'Répondre', 'Antworten', 'رد', 'Jibu', '回应'],
 'fr.friendsCount': ['amigos', 'friends', 'amigos', 'amis', 'Freunde', 'صديق', 'marafiki', '位好友'],
 # perfil público
 'u.notFound': ['Perfil não encontrado', 'Profile not found', 'Perfil no encontrado', 'Profil introuvable', 'Profil nicht gefunden', 'الملف الشخصي غير موجود', 'Wasifu haupatikani', '未找到个人资料'],
 'u.since': ['Membro desde', 'Member since', 'Miembro desde', 'Membre depuis', 'Mitglied seit', 'عضو منذ', 'Mwanachama tangu', '加入于'],
 'u.courses': ['Cursos inscritos', 'Enrolled courses', 'Cursos inscritos', 'Cours suivis', 'Belegte Kurse', 'الدورات المسجل فيها', 'Kozi zilizosajiliwa', '已报名课程'],
 'u.coursesPrivate': ['Os cursos desta pessoa só são visíveis para os amigos.', 'This person’s courses are only visible to friends.', 'Los cursos de esta persona solo son visibles para los amigos.', 'Les cours de cette personne ne sont visibles que pour ses amis.', 'Die Kurse dieser Person sind nur für Freunde sichtbar.', 'دورات هذا الشخص مرئية للأصدقاء فقط.', 'Kozi za mtu huyo zinaonekana kwa marafiki tu.', '该用户的课程仅对好友可见。'],
 'u.noCourses': ['Ainda sem cursos inscritos', 'No enrolled courses yet', 'Aún sin cursos inscritos', 'Aucun cours suivi pour le moment', 'Noch keine Kurse belegt', 'لا دورات مسجلة بعد', 'Hakuna kozi zilizosajiliwa bado', '尚未报名课程'],
 # grupos
 'gr.title': ['Grupos de estudo', 'Study groups', 'Grupos de estudio', 'Groupes d’étude', 'Lerngruppen', 'مجموعات الدراسة', 'Vikundi vya kujifunza', '学习小组'],
 'gr.create': ['Criar grupo', 'Create group', 'Crear grupo', 'Créer un groupe', 'Gruppe erstellen', 'إنشاء مجموعة', 'Unda kikundi', '创建群组'],
 'gr.namePh': ['Nome do grupo', 'Group name', 'Nombre del grupo', 'Nom du groupe', 'Gruppenname', 'اسم المجموعة', 'Jina la kikundi', '群组名称'],
 'gr.descPh': ['Descrição (opcional)', 'Description (optional)', 'Descripción (opcional)', 'Description (optionnelle)', 'Beschreibung (optional)', 'الوصف (اختياري)', 'Maelezo (hiari)', '描述（可选）'],
 'gr.vipNeeded': ['Só formadores, admins ou membros VIP podem criar grupos', 'Only instructors, admins or VIP members can create groups', 'Solo formadores, admins o miembros VIP pueden crear grupos', 'Seuls les formateurs, admins ou membres VIP peuvent créer des groupes', 'Nur Trainer, Admins oder VIP-Mitglieder können Gruppen erstellen', 'يمكن للمدرسين أو المشرفين أو أعضاء VIP فقط إنشاء مجموعات', 'Wakufunzi, wasimamizi au wanachama wa VIP tu wanaounda vikundi', '仅讲师、管理员或 VIP 会员可创建群组'],
 'gr.vipHint': ['Estudantes com VIP podem criar grupos e adicionar amigos; formadores adicionam os seus estudantes.', 'Students with VIP can create groups and add friends; instructors add their students.', 'Estudiantes con VIP pueden crear grupos y añadir amigos; los formadores añaden a sus estudiantes.', 'Les étudiants VIP peuvent créer des groupes et ajouter des amis ; les formateurs ajoutent leurs étudiants.', 'Studenten mit VIP können Gruppen erstellen und Freunde hinzufügen; Trainer fügen ihre Schüler hinzu.', 'الطلاب المشتركون في VIP يمكنهم إنشاء مجموعات وإضافة الأصدقاء؛ والمدرسون يضيفون طلابهم.', 'Wanafunzi wa VIP wanaunda vikundi na kuongeza marafiki; wakufunzi wanaongeza wanafunzi wao.', 'VIP 学生可创建群组并添加好友；讲师可添加自己的学生。'],
 'gr.empty': ['Ainda sem grupos', 'No groups yet', 'Aún sin grupos', 'Aucun groupe pour le moment', 'Noch keine Gruppen', 'لا مجموعات بعد', 'Hakuna vikundi bado', '还没有群组'],
 'gr.created': ['Grupo criado', 'Group created', 'Grupo creado', 'Groupe créé', 'Gruppe erstellt', 'تم إنشاء المجموعة', 'Kikundi kimewekwa', '群组已创建'],
 'gr.members': ['Membros', 'Members', 'Miembros', 'Membres', 'Mitglieder', 'الأعضاء', 'Wanachama', '成员'],
 'gr.membersCount': ['membros', 'members', 'miembros', 'membres', 'Mitglieder', 'عضو', 'wanachama', '位成员'],
 'gr.owner': ['Dono', 'Owner', 'Dueño', 'Propriétaire', 'Inhaber', 'المالك', 'Mmiliki', '群主'],
 'gr.you': ['Tu', 'You', 'Tú', 'Toi', 'Du', 'أنت', 'Wewe', '我'],
 'gr.chat': ['Conversa', 'Chat', 'Conversación', 'Discussion', 'Chat', 'المحادثة', 'Mazungumzo', '聊天'],
 'gr.audit': ['Auditoria', 'Audit', 'Auditoría', 'Audit', 'Audit', 'التدقيق', 'Ukaguzi', '审计'],
 'gr.noMessages': ['Sem mensagens ainda — começa a conversa!', 'No messages yet — start the conversation!', 'Sin mensajes aún — ¡empieza la conversación!', 'Pas encore de messages — lance la discussion !', 'Noch keine Nachrichten — starte den Chat!', 'لا رسائل بعد — ابدأ المحادثة!', 'Hakuna ujumbe bado — anza mazungumzo!', '还没有消息 — 开始聊天吧！'],
 'gr.placeholder': ['Mensagem para o grupo…', 'Message to the group…', 'Mensaje al grupo…', 'Message au groupe…', 'Nachricht an die Gruppe…', 'رسالة إلى المجموعة…', 'Ujumbe kwa kikundi…', '发送到群组…'],
 'gr.mentionHint': ['Usa @username para mencionar alguém (recebe uma notificação).', 'Use @username to mention someone (they get a notification).', 'Usa @username para mencionar a alguien (recibe una notificación).', 'Utilise @username pour mentionner quelqu’un (il reçoit une notification).', 'Benutze @username, um jemanden zu erwähnen (er erhält eine Benachrichtigung).', 'استخدم @username للإشارة إلى شخص (يتلقى إشعاراً).', 'Tumia @username kutaja mtu (anapata taarifa).', '使用 @username 提及某人（对方会收到通知）。'],
 'gr.addMembers': ['Adicionar membros', 'Add members', 'Añadir miembros', 'Ajouter des membres', 'Mitglieder hinzufügen', 'إضافة أعضاء', 'Ongeza wanachama', '添加成员'],
 'gr.candidatesHint': ['Formadores podem adicionar os seus estudantes; estudantes VIP, apenas amigos.', 'Instructors can add their students; VIP students, friends only.', 'Los formadores pueden añadir a sus estudiantes; los estudiantes VIP, solo amigos.', 'Les formateurs peuvent ajouter leurs étudiants ; les étudiants VIP, seulement leurs amis.', 'Trainer können ihre Schüler hinzufügen; VIP-Studenten nur Freunde.', 'يمكن للمدرسين إضافة طلابهم؛ طلاب VIP الأصدقاء فقط.', 'Wakufunzi wanaongeza wanafunzi wao; VIP wanarafiki tu.', '讲师可添加自己的学生；VIP 学生仅限好友。'],
 'gr.noCandidates': ['Ninguém disponível para adicionar', 'No one available to add', 'Nadie disponible para añadir', 'Personne à ajouter', 'Niemand zum Hinzufügen verfügbar', 'لا أحد متاح للإضافة', 'Hakuna mtu wa kuongeza', '没有可添加的人'],
 'gr.add': ['Adicionar', 'Add', 'Añadir', 'Ajouter', 'Hinzufügen', 'إضافة', 'Ongeza', '添加'],
 'gr.added': ['Membro adicionado', 'Member added', 'Miembro añadido', 'Membre ajouté', 'Mitglied hinzugefügt', 'تمت إضافة العضو', 'Mwanachama ameongezwa', '成员已添加'],
 'gr.alreadyMember': ['Já é membro', 'Already a member', 'Ya es miembro', 'Déjà membre', 'Bereits Mitglied', 'عضو بالفعل', 'Tayari ni mwanachama', '已是成员'],
 'gr.errNotStudent': ['Só podes adicionar alunos dos teus cursos', 'You can only add students of your courses', 'Solo puedes añadir alumnos de tus cursos', 'Tu ne peux ajouter que les élèves de tes cours', 'Du kannst nur Schüler deiner Kurse hinzufügen', 'يمكنك فقط إضافة طلاب دوراتك', 'Unaweza kuongeza wanafunzi wa kozi zako tu', '只能添加自己课程的学生'],
 'gr.errFriendsOnly': ['Só podes adicionar amigos', 'You can only add friends', 'Solo puedes añadir amigos', 'Tu ne peux ajouter que des amis', 'Du kannst nur Freunde hinzufügen', 'يمكنك فقط إضافة الأصدقاء', 'Unaweza kuongeza marafiki tu', '只能添加好友'],
 'gr.remove': ['Remover', 'Remove', 'Eliminar', 'Retirer', 'Entfernen', 'إزالة', 'Ondoa', '移除'],
 'gr.leave': ['Sair do grupo', 'Leave group', 'Salir del grupo', 'Quitter le groupe', 'Gruppe verlassen', 'مغادرة المجموعة', 'Ondoka kikundi', '退出群组'],
 'gr.ownerNoLeave': ['O dono não pode sair — elimina o grupo', 'The owner cannot leave — delete the group', 'El dueño no puede salir — elimina el grupo', 'Le propriétaire ne peut pas quitter — supprime le groupe', 'Der Inhaber kann nicht gehen — lösche die Gruppe', 'لا يمكن للمالك المغادرة — احذف المجموعة', 'Mmiliki hawezi kuondoka — futa kikundi', '群主无法退出 — 请删除群组'],
 'gr.delete': ['Eliminar grupo', 'Delete group', 'Eliminar grupo', 'Supprimer le groupe', 'Gruppe löschen', 'حذف المجموعة', 'Futa kikundi', '删除群组'],
 'gr.deleted': ['Grupo eliminado', 'Group deleted', 'Grupo eliminado', 'Groupe supprimé', 'Gruppe gelöscht', 'تم حذف المجموعة', 'Kikundi kimefutwa', '群组已删除'],
 'gr.notMember': ['Não és membro deste grupo', 'You are not a member of this group', 'No eres miembro de este grupo', 'Tu n’es pas membre de ce groupe', 'Du bist kein Mitglied dieser Gruppe', 'أنت لست عضواً في هذه المجموعة', 'Wewe si mwanachama wa kikundi hiki', '你不是该群组成员'],
 'gr.noAudit': ['Sem registos de auditoria', 'No audit entries', 'Sin registros de auditoría', 'Aucune entrée d’audit', 'Keine Audit-Einträge', 'لا سجلات تدقيق', 'Hakuna kumbukumbu za ukaguzi', '暂无审计记录'],
 'gr.actCreate': ['criou o grupo', 'created the group', 'creó el grupo', 'a créé le groupe', 'hat die Gruppe erstellt', 'أنشأ المجموعة', 'aliunda kikundi', '创建群组'],
 'gr.actUpdate': ['actualizou o grupo', 'updated the group', 'actualizó el grupo', 'a mis à jour le groupe', 'hat die Gruppe aktualisiert', 'حدّث المجموعة', 'alisasaisha kikundi', '更新群组'],
 'gr.actAdd': ['adicionou', 'added', 'añadió a', 'a ajouté', 'hat hinzugefügt', 'أضاف', 'aliongeza', '添加'],
 'gr.actRemove': ['removeu', 'removed', 'eliminó a', 'a retiré', 'hat entfernt', 'أزال', 'aliondoa', '移除'],
 'gr.actLeave': ['saiu do grupo', 'left the group', 'salió del grupo', 'a quitté le groupe', 'hat die Gruppe verlassen', 'غادر المجموعة', 'aliondoka kikundi', '退出群组'],
 'gr.actMsgDel': ['apagou uma mensagem', 'deleted a message', 'eliminó un mensaje', 'a supprimé un message', 'hat eine Nachricht gelöscht', 'حذف رسالة', 'alifuta ujumbe', '删除消息'],
 # @username no perfil
 'pr.username': ['@username', '@username', '@usuario', '@identifiant', '@Benutzername', '@اسم المستخدم', '@jina la mtumiaji', '@用户名'],
 'pr.usernamePh': ['ex.: joao_silva', 'e.g.: joao_silva', 'ej.: joao_silva', 'ex. : joao_silva', 'z. B.: joao_silva', 'مثال: joao_silva', 'mf.: joao_silva', '例：joao_silva'],
 'pr.usernameHint': ['3–24 caracteres (a-z, 0-9, -, _). Usado no teu perfil público (/u/…) e para te mencionarem com @.', '3–24 characters (a-z, 0-9, -, _). Used on your public profile (/u/…) and for @mentions.', '3–24 caracteres (a-z, 0-9, -, _). Se usa en tu perfil público (/u/…) y para mencionarte con @.', '3–24 caractères (a-z, 0-9, -, _). Utilisé sur ton profil public (/u/…) et pour les mentions @.', '3–24 Zeichen (a-z, 0-9, -, _). Wird für dein öffentliches Profil (/u/…) und @Erwähnungen verwendet.', 'من 3 إلى 24 حرفاً (a-z، 0-9، -، _). يُستخدم في ملفك العام (/u/…) وللإشارة إليك بـ @.', 'Herufi 3–24 (a-z, 0-9, -, _). Hutumika kwenye wasifu wako wa umma (/u/…) na kutajwa kwa @.', '3–24 个字符（a-z、0-9、-、_）。用于公开主页（/u/…）和 @ 提及。'],
 'pr.usernameTaken': ['Esse @username já está em uso', 'That @username is taken', 'Ese @usuario ya está en uso', 'Cet @identifiant est déjà pris', 'Dieser @Benutzername ist vergeben', 'اسم المستخدم مستخدم بالفعل', 'Jina hilo la mtumiaji limeshachukuliwa', '该用户名已被使用'],
 'pr.usernameInvalid': ['@username inválido (usa 3–24: a-z, 0-9, -, _)', 'Invalid @username (use 3–24: a-z, 0-9, -, _)', '@usuario inválido (usa 3–24: a-z, 0-9, -, _)', '@identifiant invalide (3–24 : a-z, 0-9, -, _)', 'Ungültiger @Benutzername (3–24: a-z, 0-9, -, _)', 'اسم مستخدم غير صالح (3–24: a-z، 0-9، -، _)', 'Jina la mtumiaji si sahihi (3–24: a-z, 0-9, -, _)', '用户名无效（3–24 位：a-z、0-9、-、_）'],
}

def esc(v: str) -> str:
    return v.replace('\\', '\\\\').replace("'", "\\'")

LANG_ORDER = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']
FILE_OBJECTS = {1: [('PT', 'pt'), ('EN', 'en'), ('ES', 'es')],
                2: [('FR', 'fr'), ('DE', 'de'), ('AR', 'ar')],
                3: [('SW', 'sw'), ('ZH', 'zh')]}
FILES = {1: ROOT / 'src/lib/i18n/dicts-1.ts', 2: ROOT / 'src/lib/i18n/dicts-2.ts', 3: ROOT / 'src/lib/i18n/dicts-3.ts'}

added_count = 0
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
            if f"'{key}':" not in seg:
                new_entries.append(f"'{key}': '{esc(vals[li])}'")
        if new_entries:
            inject = '\n  // v2.39\n  ' + ',\n  '.join(new_entries) + ',\n'
            close = seg.rfind('}')
            seg = seg[:close] + inject + seg[close:]
            added_count += len(new_entries)

        src = src[:start] + seg + src[seg_end:]
    path.write_text(src, encoding='utf-8')

print(f'chaves novas adicionadas: {added_count} (esperado {len(K) * 8})')
ok = added_count == len(K) * 8
print('OK' if ok else '⚠️ VERIFICAR')
sys.exit(0 if ok else 1)
