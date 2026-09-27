#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.58 (Lote M): student.tsx deixa de ter a MessagesPage "universal" —
# passa a exportar StudentMessages (wrapper do núcleo partilhado chat-core).
# instructor.tsx ganha InstructorMessages; admin.tsx ganha AdminMessages.

S = 'src/components/views/student.tsx'
I = 'src/components/views/instructor.tsx'
A = 'src/components/views/admin.tsx'

IMPORT_LINE = "import { MessagesChat } from '@/components/messages/chat-core'"

def read(p): return open(p, encoding='utf-8').read()
def write(p, s): open(p, 'w', encoding='utf-8').write(s)

def add_import(src, after_marker):
    if IMPORT_LINE in src:
        return src
    idx = src.index(after_marker)
    line_end = src.index('\n', idx)
    return src[:line_end + 1] + IMPORT_LINE + '\n' + src[line_end + 1:]

# ── 1) student.tsx: substituir linhas 2039..2186 (MessagesPage + linha em branco) ──
src = read(S)
lines = src.split('\n')
assert lines[2038].startswith('export function MessagesPage()'), lines[2038]
assert lines[2186].startswith('// ─── Suporte'), lines[2186]
wrapper = (
    "// ─── Mensagens (v2.58: núcleo partilhado com sabor de estudante) ──\n"
    "export function StudentMessages() {\n"
    "  return <MessagesChat area=\"student\" testid=\"student-messages\" />\n"
    "}\n"
)
lines = lines[:2038] + wrapper.split('\n') + lines[2185:]
src = '\n'.join(lines)
src = add_import(src, "import { MentionText } from '@/components/views/social'")
write(S, src)
print('student.tsx OK')

# ── 2) instructor.tsx: import + wrapper no fim ──
src = read(I)
assert 'MessagesChat' not in src
if "import { MentionText } from '@/components/views/social'" in src:
    src = add_import(src, "import { MentionText } from '@/components/views/social'")
else:
    src = add_import(src, "import { useI18n } from '@/lib/i18n'")
if not src.endswith('\n'):
    src += '\n'
src += (
    "\n// ─── Mensagens (v2.58: núcleo partilhado com sabor de formador) ──\n"
    "export function InstructorMessages() {\n"
    "  return <MessagesChat area=\"instructor\" testid=\"instructor-messages\" />\n"
    "}\n"
)
write(I, src)
print('instructor.tsx OK')

# ── 3) admin.tsx: import + wrapper no fim (AdminMessages = núcleo + separador moderação) ──
src = read(A)
assert 'MessagesChat' not in src
anchor = "import { MentionText } from '@/components/views/social'"
if anchor in src:
    src = add_import(src, anchor)
else:
    # admin.tsx pode não importar MentionText — insere a seguir ao import do social/types
    src = add_import(src, "import { useI18n } from '@/lib/i18n'")
if not src.endswith('\n'):
    src += '\n'
src += (
    "\n// ─── Mensagens (v2.58: núcleo partilhado + separador de MODERAÇÃO) ──\n"
    "export function AdminMessages() {\n"
    "  return <MessagesChat area=\"admin\" testid=\"admin-messages\" />\n"
    "}\n"
)
write(A, src)
print('admin.tsx OK')
