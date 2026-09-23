#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.42: substitui confirm()/prompt() nativos por askConfirm()/askPrompt()
(modais estilizados da plataforma — src/components/lms/confirm.tsx).
Transformações:
  if (!confirm(EXPR)) return                     → if (!(await askConfirm({ message: EXPR }))) return
  EXPR = prompt(M) || null (via casos especiais) → tratado à parte (trust.tsx)
Import de askConfirm/askPrompt acrescentado se usado e ainda não importado.
Idempotente: corrências já convertidas são ignoradas.
"""
import io, re, sys, pathlib
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

ROOT = pathlib.Path('/home/z/my-project/src/components')

# (ficheiro, transformações) — confirm simples, linha inteira
CONFIRM_RE = re.compile(r'if \(!confirm\((.+?)\)\) return')
PROMPT_RE = re.compile(r'(\w+) = prompt\((.+?)\) \|\| null')

changed = {}
for path in sorted(ROOT.rglob('*.tsx')):
    src = path.read_text(encoding='utf-8')
    orig = src

    # if (!confirm(X)) return  — X sem parênteses não balanceados (casos reais do projecto)
    src = CONFIRM_RE.sub(r'if (!(await askConfirm({ message: \1 }))) return', src)

    if src != orig:
        # import
        if 'askConfirm' in src and "from '@/components/lms/confirm'" not in src:
            # inserir após o último import existente de '@/components/...' na 1ª linha possível
            lines = src.split('\n')
            last_import = max(i for i, l in enumerate(lines) if l.startswith('import '))
            lines.insert(last_import + 1, "import { askConfirm" + (", askPrompt" if 'askPrompt' in src else "") + " } from '@/components/lms/confirm'")
            src = '\n'.join(lines)
        path.write_text(src, encoding='utf-8')
        changed[str(path.relative_to(ROOT.parent))] = sum(1 for _ in CONFIRM_RE.finditer(orig))

for k, v in changed.items():
    print(f'{k}: confirms convertidos (aprox) = {v}')
print('TOTAL ficheiros:', len(changed))
