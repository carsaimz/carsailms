#!/usr/bin/env python3
# v2.111.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib
ROOT = pathlib.Path('/home/z/my-project')
CHANGELOG = """## [v2.111.0] — 2026-10-09

### Novidades & melhorias do dono
- **MODO MANUTENÇÃO COMPLETO** (dono: «página de manutenção com duração, configuração de duração de manutenção, login apenas para admin») — novo interruptor nas Configurações do admin: página de manutenção em ecrã inteiro para TODOS os visitantes (bolhas a subir + chave inglesa a mexer + CONTAGEM DECRESSENTE em tempo real até à hora de fim), duração configurável (botões rápidos 30 min/1 h/2 h/4 h/8 h/24 h + data/hora personalizada), mensagem personalizada opcional, **login bloqueado para não-admin** durante a manutenção (login e 2.ª etapa 2FA); o admin navega normalmente e vê uma barra discreta com «Terminar agora»; ao expirar, o site volta sozinho (sem redeploy). Chaves i18n mt.* ×8.
- **+3 FERRAMENTAS** (dono: «adicione mais ferramentas») — Gerador de palavras-passe (tamanho 6-40, maiúsculas/números/símbolos, medidor de força, copiar), Contador de texto (palavras, caracteres, frases, parágrafos, tempo de leitura em tempo real) e Conversor de unidades (comprimento/peso/volume/temperatura, conversão instantânea ×8 idiomas). 10 ferramentas no catálogo.
- **CHARTS COM SELECTOR DE TIPO** (dono: «melhore charts (se possível poder mudar entre tipos: linha, cake, barras)») — nas Analíticas do admin: Actividade (área/linha/barras), Receita (barras/linha/área/pizza) e Utilizadores por perfil (pizza/barras) com selector visual de ícones; mesma paleta, ChartGuard mantido.
- **ANIMAÇÕES + ÍCONES + FLOATING + ONDA** (dono: «melhore animações e ícones + floating no fundo + wave no footer e mais») — bolhas a subir no fundo do herói (carsai-rise) e na página de manutenção; ONDA no topo do rodapé (recorte do fundo + camada laranja a ondular devagar); RESPIRAR (carsai-breathe) nos ícones de secção/títulos de ferramenta; MEXER (carsai-wiggle) nos ícones das ferramentas ao passar e na chave inglesa; botão flutuante «voltar ao topo» nas páginas públicas. Tudo só transform/opacity (GPU), SEM cortes reduced-motion.
- **ÍCONE EM CIMA DO TÍTULO** (dono: «onde tem ícone e título, ícone deve ficar em cima do título e não ao lado») — SectionTitle (todas as páginas públicas), cabeçalho das ferramentas e estados vazios agora empilham ícone sobre o título, centrado.
- **RESPONSIVIDADE DOS CARTÕES** (dono: «corrige responsividade nos cards (inputs, selectors, badges)») — CourseCard com categorias/badges truncados e meta em linha flex-wrap; selectores e inputs dos cartões a w-full com min-w-0 (nada de overflow em ecrãs pequenos).

### Verificação
- tsc 0 erros; eslint 0 erros; build OK; auditoria i18n 2.717 usadas / 0 em falta (varredura completa ×8 — 51 chaves novas: mt.*, set.maint*, an.chart_*, tl.pw*/tl.word*/tl.units*); testes cert + invoice verdes. Sem schema novo. Android + desktop builds disparam em TODO push.

"""
ROADMAP = """### v2.111.0 — 2026-10-09
- **Feito** — modo manutenção completo (página com contagem decrescente, duração rápida/personalizada, mensagem própria, login só para admin, retorno automático ao expirar); +3 ferramentas (palavras-passe, contador de texto, conversor de unidades — 10 no total); gráficos com selector de tipo (área/linha/barras/pizza) nas analíticas; bolhas flutuantes no fundo + onda no rodapé + respirar/mexer nos ícones + voltar ao topo; ícone SEMPRE em cima do título (SectionTitle/ferramentas/vazios); cartões mais responsivos (badges truncados, flex-wrap, min-w-0).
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
    if '## [v2.111.0]' in t: print(f'SKIP {n}')
    else: p.write_text(top(t, CHANGELOG), encoding='utf-8'); print(f'OK {n}'); ch += 1
for n in ('ROADMAP.md', 'ROADMAP.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '### v2.111.0' in t: print(f'SKIP {n}')
    else: p.write_text(before(t, '### v2.110.1 — 2026-10-09', ROADMAP), encoding='utf-8'); print(f'OK {n}'); ch += 1
print(f'{ch}/4')
