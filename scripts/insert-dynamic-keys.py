# -*- coding: utf-8 -*-
# v3 — insere chaves dinâmicas ×8 línguas, idempotência POR BLOCO, blocos processados EM ORDEM INVERSA
import sys
FILES = {
    'src/lib/i18n/dicts-1.ts': ['PT', 'EN', 'ES'],
    'src/lib/i18n/dicts-2.ts': ['FR', 'DE', 'AR'],
    'src/lib/i18n/dicts-3.ts': ['SW', 'ZH'],
}
VALS = {
    'nf.type.friend_request': {'PT': 'Pedido de amizade', 'EN': 'Friend request', 'ES': 'Solicitud de amistad',
        'FR': "Demande d\\'amitié", 'DE': 'Freundschaftsanfrage', 'AR': 'طلب صداقة', 'SW': 'Ombi la urafiki', 'ZH': '好友请求'},
    'nf.type.friend_accepted': {'PT': 'Amizade aceite', 'EN': 'Friend accepted', 'ES': 'Solicitud aceptada',
        'FR': 'Demande acceptée', 'DE': 'Freundschaft angenommen', 'AR': 'طلب صداقة مقبول', 'SW': 'Urafiki umekubaliwa', 'ZH': '好友请求已接受'},
    'nf.type.group': {'PT': 'Grupo', 'EN': 'Group', 'ES': 'Grupo',
        'FR': 'Groupe', 'DE': 'Gruppe', 'AR': 'مجموعة', 'SW': 'Kikundi', 'ZH': '群组'},
    'r.partner': {'PT': 'Parceiro', 'EN': 'Partner', 'ES': 'Socio',
        'FR': 'Partenaire', 'DE': 'Partner', 'AR': 'شريك', 'SW': 'Mshirika', 'ZH': '合作伙伴'},
    's.confirmed': {'PT': 'Confirmado', 'EN': 'Confirmed', 'ES': 'Confirmado',
        'FR': 'Confirmé', 'DE': 'Bestätigt', 'AR': 'مؤكد', 'SW': 'Imethibitishwa', 'ZH': '已确认'},
    'nf.onlyUnread': {'PT': 'Só não lidas', 'EN': 'Unread only', 'ES': 'Solo no leídas',
        'FR': 'Non lues seulement', 'DE': 'Nur ungelesen', 'AR': 'غير المقروءة فقط', 'SW': 'Zisizosomwa tu', 'ZH': '只看未读'},
    'nf.emptyUnread': {'PT': 'Tudo lido — sem notificações por ler.', 'EN': 'All caught up — no unread notifications.', 'ES': 'Todo leído — sin notificaciones sin leer.',
        'FR': 'Tout est lu — aucune notification non lue.', 'DE': 'Alles gelesen — keine ungelesenen Benachrichtigungen.', 'AR': 'كل شيء مقروء — لا إشعارات غير مقروءة.', 'SW': 'Yote imesomwa — hakuna zisizosomwa.', 'ZH': '全部已读 — 没有未读通知。'},
}
ANCHORS = {
    'nf.type.': {'PT': "'nf.type.calendar': 'Calendário',", 'EN': "'nf.type.calendar': 'Calendar',",
        'ES': "'nf.type.calendar': 'Calendario',", 'FR': "'nf.type.calendar': 'Calendrier',",
        'DE': "'nf.type.calendar': 'Kalender',", 'AR': "'nf.type.calendar': 'التقويم',",
        'SW': "'nf.type.calendar': 'Kalenda',", 'ZH': "'nf.type.calendar': '日历',"},
    'r.': {'PT': "'r.admin': 'Administrador',", 'EN': "'r.admin': 'Administrator',",
        'ES': "'r.admin': 'Administrador',", 'FR': "'r.admin': 'Administrateur',",
        'DE': "'r.admin': 'Administrator',", 'AR': "'r.admin': 'مدير',",
        'SW': "'r.admin': 'Msimamizi',", 'ZH': "'r.admin': '管理员',"},
    's.': {'PT': "'s.pending': 'Pendente',", 'EN': "'s.pending': 'Pending',",
        'ES': "'s.pending': 'Pendiente',", 'FR': "'s.pending': 'En attente',",
        'DE': "'s.pending': 'Ausstehend',", 'AR': "'s.pending': 'قيد الانتظار',",
        'SW': "'s.pending': 'Inasubiri',", 'ZH': "'s.pending': '待处理',"},
}
def fam_of(key):
    return 'nf.type.' if key.startswith('nf.') else key.split('.')[0] + '.'
for path, langs in FILES.items():
    with open(path, encoding='utf-8') as fh:
        src = fh.read()
    marks = []
    for lang in langs:
        m = src.find(f'export const {lang}: Dict')
        if m < 0:
            print(f"!! bloco {lang} não encontrado em {path}"); sys.exit(1)
        marks.append(m)
    bounds = list(zip(langs, marks, marks[1:] + [len(src)]))
    added_total = 0
    for lang, start, end in reversed(bounds):  # inverso: mutações tardias não deslocam precoces
        block = src[start:end]
        newblock = block
        for key in VALS:
            if f"'{key}':" in newblock:
                continue  # idempotente POR BLOCO
            fam = fam_of(key)
            anchor = ANCHORS[fam][lang]
            idx = newblock.find(anchor)
            if idx < 0:
                print(f"!! âncora {lang} {fam} não achada: {anchor[:40]}"); sys.exit(1)
            nl = newblock.find('\n', idx)
            newline = f"  '{key}': '{VALS[key][lang]}',"
            newblock = newblock[:nl + 1] + newline + '\n' + newblock[nl + 1:]
            added_total += 1
        if newblock != block:
            src = src[:start] + newblock + src[end:]
    if added_total:
        with open(path, 'w', encoding='utf-8') as fh:
            fh.write(src)
        print(f"OK {path}: +{added_total} chaves")
    else:
        print(f"SKIP {path} (completo)")
