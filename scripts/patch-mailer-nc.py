#!/usr/bin/env python3
"""v2.159 DP: dentro do notifyDataEvent, os contactos passam por getNotifContact
(respeita preferences.email_off). Fora dele (transaccionais puros) nada muda."""
import re

PATH = '/home/z/my-project/src/lib/mailer.ts'
src = open(PATH, encoding='utf-8').read()

START = 'export async function notifyDataEvent'
END = '// ── v2.86: tecto de e-mails de mensagens'
i = src.index(START)
j = src.index(END, i)
head, body, tail = src[:i], src[i:j], src[j:]

# contactos dentro do notifyDataEvent passam a respeitar a preferência
n_before = body.count('getContactOfUser(')
body = body.replace('getContactOfUser(', 'getNotifContact(')
print(f'notifyDataEvent: {n_before} chamadas convertidas')

# getNotifContact: branca = transaccional de notificação; desligado → null
anchor = '/** Idioma a partir do endereço de e-mail (procura o perfil; fallback pt). */'
helper = '''/** v2.159 (DP): contacto para e-mails de NOTIFICAÇÃO — quem desligou
 *  «E-mail de notificações» (preferences.email_off) fica de fora; os
 *  transaccionais puros (recuperar palavra-passe, boas-vindas) não passam
 *  aqui e continuam sempre. (AE v2.136 aplicado também ao envio brandido.) */
async function getNotifContact(client: { from: (t: string) => any }, userId: string): Promise<UserContact | null> {
  try {
    const c = await getContactOfUser(client, userId)
    if (!c) return null
    const { data } = await client.from('profiles').select('preferences').eq('id', userId).maybeSingle()
    const prefs = ((data as Record<string, unknown> | null)?.preferences && typeof (data as Record<string, unknown>).preferences === 'object')
      ? (data as Record<string, unknown>).preferences as Record<string, unknown> : {}
    if (Boolean(prefs.email_off)) return null
    return c
  } catch { return null }
}

'''
assert anchor in head
head = head.replace(anchor, helper + anchor, 1)
open(PATH, 'w', encoding='utf-8').write(head + body + tail)
print('OK')
