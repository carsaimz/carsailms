#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.58 (Lote M): 20 chaves novas ×8 línguas — chat estilo WhatsApp por área
# (separadores Conversas/Grupos/Moderação, estados vazios, novo grupo, etiquetas
# de dia Hoje/Ontem) + detalhes da notificação enviada (admin).
# Mapeamento (ficheiro, ocorrência) → língua (como no v250…v257):
#   dicts-1: 1=pt 2=en 3=es · dicts-2: 1=fr 2=de 3=ar · dicts-3: 1=sw 2=zh
# Âncoras (cada uma com contagem esperada [3,3,2]):
#   chat.readOnly → msg.* (chat-core: separadores + estados + grupos)
#   nf.noMessage  → nf.det* (admin: detalhes da notificação enviada)

D1 = 'src/lib/i18n/dicts-1.ts'
D2 = 'src/lib/i18n/dicts-2.ts'
D3 = 'src/lib/i18n/dicts-3.ts'
FILES = [D1, D2, D3]
LANG_OF = {
    D1: {1: 'pt', 2: 'en', 3: 'es'},
    D2: {1: 'fr', 2: 'de', 3: 'ar'},
    D3: {1: 'sw', 2: 'zh'},
}

def q(s):
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"

NEW = {
    'chat.readOnly': [
        # Lote M: separadores do chat por área
        ('msg.tabChats', {'pt': 'Conversas', 'en': 'Chats', 'es': 'Conversaciones', 'fr': 'Discussions', 'de': 'Chats', 'ar': 'المحادثات', 'sw': 'Mazungumzo', 'zh': '聊天'}),
        ('msg.tabGroups', {'pt': 'Grupos', 'en': 'Groups', 'es': 'Grupos', 'fr': 'Groupes', 'de': 'Gruppen', 'ar': 'المجموعات', 'sw': 'Makundi', 'zh': '群组'}),
        ('msg.tabModeration', {'pt': 'Moderação', 'en': 'Moderation', 'es': 'Moderación', 'fr': 'Modération', 'de': 'Moderation', 'ar': 'الإشراف', 'sw': 'Urasimu', 'zh': '审核'}),
        # estados vazios e selecção
        ('msg.emptyChats', {'pt': 'Ainda sem conversas — toca em “Nova conversa” para começar.', 'en': 'No chats yet — tap “New chat” to start.', 'es': 'Aún sin conversas — toca “Nueva conversa” para empezar.', 'fr': 'Aucune discussion — touchez « Nouvelle conversation » pour commencer.', 'de': 'Noch keine Chats — tippe auf „Neue Unterhaltung“, um zu starten.', 'ar': 'لا توجد محادثات بعد — اضغط “محادثة جديدة” للبدء.', 'sw': 'Hakuna mazungumzo bado — gusa “Mazungumzo mapya” kuanza.', 'zh': '还没有聊天——点“新对话”开始。'}),
        ('msg.emptyGroups', {'pt': 'Ainda sem grupos — cria um ou junta-te a um no Social.', 'en': 'No groups yet — create one or join one in the Social area.', 'es': 'Aún sin grupos — crea uno o únete a uno en el Social.', 'fr': 'Aucun groupe — créez-en un ou rejoignez-en un dans l\u2019espace Social.', 'de': 'Noch keine Gruppen — erstelle eine oder tritt im Sozialbereich einer bei.', 'ar': 'لا توجد مجموعات بعد — أنشئ واحدة أو انضم إلى واحدة في المنطقة الاجتماعية.', 'sw': 'Hakuna makundi bado — unda moja au jiunge na moja kwenye Kijamii.', 'zh': '还没有群组——创建一个或在社交区加入一个。'}),
        ('msg.selectChat', {'pt': 'Escolhe uma conversa à esquerda para começar a conversar.', 'en': 'Select a chat on the left to start messaging.', 'es': 'Elige una conversa a la izquierda para empezar a conversar.', 'fr': 'Sélectionnez une discussion à gauche pour commencer.', 'de': 'Wähle links eine Unterhaltung, um zu schreiben.', 'ar': 'اختر محادثة على اليسار لبدء المحادثة.', 'sw': 'Chagua mazungumzo kushoto kuanza kuongea.', 'zh': '在左侧选择一个聊天开始对话。'}),
        ('msg.selectGroup', {'pt': 'Escolhe um grupo à esquerda para ver as mensagens.', 'en': 'Select a group on the left to see messages.', 'es': 'Elige un grupo a la izquierda para ver los mensajes.', 'fr': 'Sélectionnez un groupe à gauche pour voir les messages.', 'de': 'Wähle links eine Gruppe, um Nachrichten zu sehen.', 'ar': 'اختر مجموعة على اليسار لعرض الرسائل.', 'sw': 'Chagua kundi kushoto kuona jumbe.', 'zh': '在左侧选择一个群组查看消息。'}),
        # novo grupo
        ('msg.newGroup', {'pt': 'Novo grupo', 'en': 'New group', 'es': 'Nuevo grupo', 'fr': 'Nouveau groupe', 'de': 'Neue Gruppe', 'ar': 'مجموعة جديدة', 'sw': 'Kundi jipya', 'zh': '新建群组'}),
        ('msg.groupName', {'pt': 'Nome do grupo', 'en': 'Group name', 'es': 'Nombre del grupo', 'fr': 'Nom du groupe', 'de': 'Gruppenname', 'ar': 'اسم المجموعة', 'sw': 'Jina la kundi', 'zh': '群组名称'}),
        ('msg.groupDesc', {'pt': 'Descrição (opcional)', 'en': 'Description (optional)', 'es': 'Descripción (opcional)', 'fr': 'Description (facultatif)', 'de': 'Beschreibung (optional)', 'ar': 'الوصف (اختياري)', 'sw': 'Maelezo (si lazima)', 'zh': '描述（可选）'}),
        ('msg.groupCreated', {'pt': 'Grupo criado', 'en': 'Group created', 'es': 'Grupo creado', 'fr': 'Groupe créé', 'de': 'Gruppe erstellt', 'ar': 'تم إنشاء المجموعة', 'sw': 'Kundi limeliundwa', 'zh': '群组已创建'}),
        ('msg.viewMembers', {'pt': 'Ver membros', 'en': 'View members', 'es': 'Ver miembros', 'fr': 'Voir les membres', 'de': 'Mitglieder ansehen', 'ar': 'عرض الأعضاء', 'sw': 'Ona wanachama', 'zh': '查看成员'}),
        # etiquetas de dia
        ('msg.today', {'pt': 'Hoje', 'en': 'Today', 'es': 'Hoy', 'fr': 'Aujourd\u2019hui', 'de': 'Heute', 'ar': 'اليوم', 'sw': 'Leo', 'zh': '今天'}),
        ('msg.yesterday', {'pt': 'Ontem', 'en': 'Yesterday', 'es': 'Ayer', 'fr': 'Hier', 'de': 'Gestern', 'ar': 'أمس', 'sw': 'Jana', 'zh': '昨天'}),
    ],
    'nf.noMessage': [
        # Lote M: detalhes da notificação enviada (admin)
        ('nf.detMessage', {'pt': 'Mensagem', 'en': 'Message', 'es': 'Mensaje', 'fr': 'Message', 'de': 'Nachricht', 'ar': 'الرسالة', 'sw': 'Ujumbe', 'zh': '消息'}),
        ('nf.detSentBy', {'pt': 'Enviada por', 'en': 'Sent by', 'es': 'Enviada por', 'fr': 'Envoyée par', 'de': 'Gesendet von', 'ar': 'أرسلها', 'sw': 'Imetumwa na', 'zh': '发送者'}),
        ('nf.detChannels', {'pt': 'Canais', 'en': 'Channels', 'es': 'Canales', 'fr': 'Canaux', 'de': 'Kanäle', 'ar': 'القنوات', 'sw': 'Njia', 'zh': '渠道'}),
        ('nf.detApp', {'pt': 'Na aplicação', 'en': 'In-app', 'es': 'En la aplicación', 'fr': 'Dans l\u2019application', 'de': 'In der App', 'ar': 'داخل التطبيق', 'sw': 'Ndani ya programu', 'zh': '应用内'}),
        ('nf.detNotSent', {'pt': 'não enviada', 'en': 'not sent', 'es': 'no enviada', 'fr': 'non envoyé', 'de': 'nicht gesendet', 'ar': 'لم تُرسل', 'sw': 'haijatumwa', 'zh': '未发送'}),
        ('nf.detSentAt', {'pt': 'Enviada em', 'en': 'Sent at', 'es': 'Enviada el', 'fr': 'Envoyée le', 'de': 'Gesendet am', 'ar': 'أُرسلت في', 'sw': 'Imetumwa tarehe', 'zh': '发送时间'}),
    ],
}

def insert_after(path, anchor_key, pairs):
    src = open(path, encoding='utf-8').read()
    anchor = f"'{anchor_key}'"
    occ = 0
    out = src
    idx = 0
    while True:
        pos = out.find(anchor, idx)
        if pos == -1:
            break
        occ += 1
        line_end = out.find('\n', pos)
        if line_end == -1:
            line_end = len(out)
        lang = LANG_OF[path].get(occ)
        if lang:
            chunk = ', '.join(f"{q(k)}: {q(tr[lang])}" for k, tr in pairs)
            ins = '\n  ' + chunk + ','
            out = out[:line_end] + ins + out[line_end:]
            idx = line_end + len(ins)
        else:
            idx = line_end
    open(path, 'w', encoding='utf-8').write(out)
    return occ

print('=== v2.58: inserção das chaves do Lote M ×8 línguas ===')
for anchor, pairs in NEW.items():
    counts = []
    for f in FILES:
        n = insert_after(f, anchor, pairs)
        counts.append(n)
    print(f"âncora {anchor}: inserções {counts} (esperado [3,3,2])")

# verificação: cada chave nova deve ter 8 ocorrências NO TOTAL
import re
all_keys = [k for pairs in NEW.values() for k, _ in pairs]
ok = True
for k in all_keys:
    total = sum(len(re.findall(re.escape(q(k)) + ':', open(f, encoding='utf-8').read())) for f in FILES)
    if total != 8:
        ok = False
        print(f"ERRO: {k} tem {total} ocorrências (esperado 8)")
print('verificação:', 'OK — 20 chaves ×8' if ok else 'FALHOU')
if not ok:
    raise SystemExit(1)
