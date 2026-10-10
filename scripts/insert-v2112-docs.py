#!/usr/bin/env python3
# v2.112.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib
ROOT = pathlib.Path('/home/z/my-project')
CHANGELOG = """## [v2.112.0] — 2026-10-10

### Novidades & melhorias do dono
- **HERÓI: FRASES COMPLETAS A RODAR** (dono: «as palavras que ficam alterando no hero não fazem sentido — há vezes que fica "Learn skills that online" — seria melhor se mudasse toda a frase em vez das últimas palavras») — a máquina de escrever agora apaga e reescreve a FRASE INTEIRA: nova chave `h.phrases` ×8 idiomas com frases autónomas (pt «Estuda online ao teu ritmo», «Aprende de qualquer lugar», «Ensino de qualidade para todos»…), a 1.ª é o título; a dança de fontes a ⅓ s mantém-se durante a pausa.
- **HERÓI EM ECRÃ INTEIRO + LOGÓTIPO GRANDE** (dono: «hero deve ser do tipo página inteira, cobrindo a tela inteira, em todos dispositivos» e «no desktop deixa espaço sem nada onde o texto nem alcança — ou o texto preenche tudo ou fica o logótipo») — o herói cobre agora 100 svh/vh em TODOS os dispositivos com conteúdo centrado na vertical; no desktop (lg+) o espaço vazio à direita passa a ter o LOGÓTIPO da marca GRANDE (w-52/w-60) com brilho e flutuação suave (carsai-float); limpeza: bloco de bolhas duplicado removido.
- **AULAS TEXTO/HTML 100% RESPONSIVAS** (dono: «nas aulas, para aulas do tipo texto/HTML, não têm responsividade») — novo endurecimento CSS do .rich-html: larguras fixas INLINE de conteúdo colado vencidas por max-width, embeds de vídeo com aspect-ratio 16:9 (width 100%, altura proporcional em qualquer ecrã), código `pre` passa a QUEBRAR linhas (nada de scroll horizontal), listas com recuo adaptável, margem p-4 no telemóvel.

### Verificação
- tsc 0 erros; eslint 0 erros (fix: PasswordTool deixou de aceder a ref em render — lazy init do useState); build OK; auditoria i18n 2.717 usadas / 0 em falta (varredura completa ×8 — h.hlWords substituída por h.phrases, contagem líquida igual); testes cert + invoice verdes. Sem schema novo. Android + desktop builds disparam em TODO push.

"""
ROADMAP = """### v2.112.0 — 2026-10-10
- **Feito** — herói com frases COMPLETAS a rodar (h.phrases ×8, fim do «Learn skills that online»); herói em ecrã inteiro (100svh/vh) centrado, com logótipo grande a flutuar à direita no desktop; aulas texto/HTML responsivas (larguras inline vencidas, embeds 16:9, código que quebra linhas, listas adaptáveis, margem mobile); fix PasswordTool (sem ref em render).
- **Próximo** — variações de motivo por sub-categoria no certificado.

"""
def top(t, b): return b + t if b not in t else t
def before(t, a, b):
    if b in t: return t
    i = t.find(a)
    if i < 0: raise SystemExit(f'âncora: {a!r}')
    return t[:i] + b + t[i:]
ch = 0
for n in ('CHANGELOG.md', 'CHANGELOG.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '## [v2.112.0]' in t: print(f'SKIP {n}')
    else: p.write_text(top(t, CHANGELOG), encoding='utf-8'); print(f'OK {n}'); ch += 1
for n in ('ROADMAP.md', 'ROADMAP.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '### v2.112.0' in t: print(f'SKIP {n}')
    else: p.write_text(before(t, '### v2.111.0 — 2026-10-09', ROADMAP), encoding='utf-8'); print(f'OK {n}'); ch += 1
print(f'{ch}/4')
