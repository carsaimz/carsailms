#!/usr/bin/env python3
# v2.116.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib
ROOT = pathlib.Path('/home/z/my-project')
CHANGELOG = """## [v2.116.0] — 2026-10-13

### Novidades
- **VARIAÇÕES DE MOTIVO POR SUB-CATEGORIA NO CERTIFICADO** (roadmap — «Próximo») — além dos motivos largos por categoria (v2.104), o TÍTULO do curso agora afina o ícone do fundo para 11 desenhos vectoriais NOVOS (mesmo traço claro BG_ICON, nunca atrapalha a leitura):
  - Excel/planilha/base de dados → **planilha** (grelha 3×3) · Word/processador/texto → **documento** (página + dobra) · PowerPoint/apresentação → **apresentação** (quadro + suporte) · Fotografia/câmera → **câmera** (corpo + objectiva + flash) · Vídeo/cinema → **play** (ecrã + triângulo) · Áudio/podcast/rádio → **microfone** (cabeça + garra + base) · Sites/HTML/CSS/SEO → **globo** (meridiano + equador) · Mobile/aplicativos/Android/iOS → **telemóvel** · IA/ChatGPT/robôs/automação → **robô** · Redes/servidor/nuvem/segurança → **nós ligados** · Finanças/contabilidade/impostos → **nota** (nota + moeda central).
  - Ordem de resolução: sub-categoria (categoria + título do curso) PRIMEIRO; sem sinal, mantém os motivos largos da v2.104 (código/megafone/maleta/paleta/monitor/louros; trilha continua sempre ROTA). Falsos positivos tratados: «negócios» não casa «ios», «Programação Web» mantém o código (o «web» solto saiu do globo), «contexto» não casa «texto».
  - **Paridade total PDF ↔ fallback HTML**: `certMotifFor(category, kind, course?)` com 3.º parâmetro; `CertCategoryBackground` aceita `course` e os 11 ícones têm equivalente lucide (Table, FileText, Presentation, Camera, Clapperboard, Mic, Globe, Smartphone, Bot, Network, Banknote) — cartão de impressão do estudante e da trilha passam o título.
- **TESTES**: test-cert-pdf.mjs +11 asserts de mapeamento (sub-categorias e casos-largo) + um 2.º PDF de regressão (Informática + «Excel do Zero ao Avançado» → grelha da planilha nos medalhões).

### Verificação
- tsc 0 erros; eslint (ficheiros tocados) 0 erros; build OK; test-cert-pdf 100/100 verdes · 0 falhas; test-invoice-pdf verde; auditoria i18n 2.724 usadas / 0 em falta (motivo é visual — sem chaves novas). Sem schema novo.

"""
ROADMAP = """### v2.116.0 — 2026-10-13
- **Feito** — variações de motivo por sub-categoria no certificado: 11 desenhos vectoriais novos (planilha, documento, apresentação, câmera, vídeo, microfone, globo, telemóvel, robô, redes, finanças) escolhidos pela categoria + TÍTULO do curso; paridade PDF ↔ HTML; testes 100/100.
- **Próximo** — escolha manual do motivo do certificado pelo admin (override por curso).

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
    if '## [v2.116.0]' in t: print(f'SKIP {n}')
    else: p.write_text(top(t, CHANGELOG), encoding='utf-8'); print(f'OK {n}'); ch += 1
for n in ('ROADMAP.md', 'ROADMAP.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '### v2.116.0' in t: print(f'SKIP {n}')
    else: p.write_text(before(t, '### v2.115.1 — 2026-10-13', ROADMAP), encoding='utf-8'); print(f'OK {n}'); ch += 1
print(f'{ch}/4')
