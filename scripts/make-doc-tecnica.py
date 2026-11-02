# -*- coding: utf-8 -*-
# Carsai LMS — Documentação técnica completa (PDF, Report route/ReportLab)
# Capa: Template 07 Crystal Blue (HTML → html2poster.js) | Corpo: paleta fixa do Template 07
import os, sys, hashlib
ROOT = '/home/z/my-project'
sys.path.insert(0, os.path.join(ROOT, 'skills', 'pdf', 'scripts'))
PDF_SKILL = os.path.join(ROOT, 'skills', 'pdf')
OUT_BODY = os.path.join(ROOT, 'marketing', '_src', 'doc', 'corpo.pdf')

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import inch, mm
from reportlab.lib import colors
from reportlab.lib.enums import TA_JUSTIFY, TA_CENTER, TA_LEFT
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFontFamily, stringWidth
from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
                                PageBreak, KeepTogether, CondPageBreak, Image, HRFlowable)
from reportlab.platypus.tableofcontents import TableOfContents
from PIL import Image as PILImage

FONT_DIR = '/usr/share/fonts'
pdfmetrics.registerFont(TTFont('NotoSerifSC', f'{FONT_DIR}/truetype/noto-serif-sc/NotoSerifSC-Regular.ttf'))
pdfmetrics.registerFont(TTFont('NotoSerifSC-Bold', f'{FONT_DIR}/truetype/noto-serif-sc/NotoSerifSC-Bold.ttf'))
pdfmetrics.registerFont(TTFont('FreeSerif', f'{FONT_DIR}/truetype/freefont/FreeSerif.ttf'))
pdfmetrics.registerFont(TTFont('FreeSerif-Bold', f'{FONT_DIR}/truetype/freefont/FreeSerifBold.ttf'))
pdfmetrics.registerFont(TTFont('FreeSerif-Italic', f'{FONT_DIR}/truetype/freefont/FreeSerifItalic.ttf'))
pdfmetrics.registerFont(TTFont('FreeSerif-BoldItalic', f'{FONT_DIR}/truetype/freefont/FreeSerifBoldItalic.ttf'))
pdfmetrics.registerFont(TTFont('DejaVuSans', f'{FONT_DIR}/truetype/dejavu/DejaVuSansMono.ttf'))
registerFontFamily('NotoSerifSC', normal='NotoSerifSC', bold='NotoSerifSC-Bold')
registerFontFamily('FreeSerif', normal='FreeSerif', bold='FreeSerif-Bold', italic='FreeSerif-Italic', boldItalic='FreeSerif-BoldItalic')
registerFontFamily('DejaVuSans', normal='DejaVuSans', bold='DejaVuSans')
from pdf import install_font_fallback
install_font_fallback()

# ── Paleta fixa do Template 07 (corpo claro, família azul ~215°) ──
PAGE_BG      = colors.HexColor('#f5f8fc')
CARD_BG      = colors.HexColor('#e4ecf5')
TABLE_STRIPE = colors.HexColor('#eef3fa')
HEADER_FILL  = colors.HexColor('#1a4a7a')
BORDER       = colors.HexColor('#c0d0e2')
ACCENT       = colors.HexColor('#2d7ab3')
TEXT_PRIMARY = colors.HexColor('#142840')
TEXT_MUTED   = colors.HexColor('#5a7a96')

MARGIN = 58  # pt, simétrico
PAGE_W, PAGE_H = A4
AVAIL_W = PAGE_W - 2 * MARGIN
AVAIL_H = PAGE_H - 2 * MARGIN
H1_THRESHOLD = AVAIL_H * 0.25

S = {}
S['h1'] = ParagraphStyle('H1', fontName='FreeSerif', fontSize=19, leading=25, textColor=HEADER_FILL,
                         spaceBefore=18, spaceAfter=10)
S['h2'] = ParagraphStyle('H2', fontName='FreeSerif', fontSize=14, leading=19, textColor=TEXT_PRIMARY,
                         spaceBefore=14, spaceAfter=7)
S['body'] = ParagraphStyle('Body', fontName='FreeSerif', fontSize=10.5, leading=16.5,
                           textColor=TEXT_PRIMARY, alignment=TA_JUSTIFY, spaceAfter=9)
S['bullet'] = ParagraphStyle('Bullet', fontName='FreeSerif', fontSize=10.5, leading=16,
                             textColor=TEXT_PRIMARY, alignment=TA_LEFT, leftIndent=14, spaceAfter=5)
S['caption'] = ParagraphStyle('Caption', fontName='FreeSerif', fontSize=8.5, leading=12,
                              textColor=TEXT_MUTED, alignment=TA_CENTER, spaceBefore=3, spaceAfter=6)
S['th'] = ParagraphStyle('TH', fontName='FreeSerif', fontSize=9.5, leading=13, textColor=colors.white,
                         alignment=TA_LEFT)
S['td'] = ParagraphStyle('TD', fontName='FreeSerif', fontSize=9.5, leading=13, textColor=TEXT_PRIMARY,
                         alignment=TA_LEFT)
S['quote'] = ParagraphStyle('Quote', fontName='FreeSerif-Italic', fontSize=10.5, leading=16,
                            textColor=TEXT_MUTED, leftIndent=24, spaceBefore=6, spaceAfter=10)

story = []
_first_content = {'page': None}

def add_heading(text, level=0, first=False):
    key = 'h_' + hashlib.md5(text.encode()).hexdigest()[:8]
    st = S['h1'] if level == 0 else S['h2']
    p = Paragraph(f'<a name="{key}"/><b>{text}</b>', st)
    p.bookmark_name = key
    p.bookmark_level = level
    p.bookmark_text = text
    p.bookmark_key = key
    if first:
        p.is_first_content = True
    return p

def h1(num, title, first=False):
    story.append(CondPageBreak(H1_THRESHOLD))
    story.append(add_heading(f'{num}. {title}', 0, first))
    story.append(HRFlowable(width='100%', color=ACCENT, thickness=1.2, spaceBefore=0, spaceAfter=10))

def h2(text):
    story.append(add_heading(text, 1))

def body(txt):
    story.append(Paragraph(txt, S['body']))

def bullets(items):
    for it in items:
        story.append(Paragraph(f'•  {it}', S['bullet']))
    story.append(Spacer(1, 5))

def safe_keep(elements):
    total = 0
    for el in elements:
        w, hh = el.wrap(AVAIL_W, AVAIL_H)
        total += hh
    if total <= AVAIL_H * 0.4:
        story.append(KeepTogether(elements))
    else:
        story.append(KeepTogether(elements[:2]))
        story.extend(elements[2:])

def tbl(headers, rows, ratios, caption=None):
    col_w = [r * AVAIL_W for r in ratios]
    assert abs(sum(ratios) - 1.0) < 0.01
    data = [[Paragraph(f'<b>{h}</b>', S['th']) for h in headers]]
    for r in rows:
        data.append([Paragraph(c, S['td']) for c in r])
    t = Table(data, colWidths=col_w, hAlign='CENTER', repeatRows=1)
    st = [('BACKGROUND', (0, 0), (-1, 0), HEADER_FILL),
          ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
          ('GRID', (0, 0), (-1, -1), 0.5, BORDER),
          ('LEFTPADDING', (0, 0), (-1, -1), 7),
          ('RIGHTPADDING', (0, 0), (-1, -1), 7),
          ('TOPPADDING', (0, 0), (-1, -1), 5),
          ('BOTTOMPADDING', (0, 0), (-1, -1), 5)]
    for i in range(1, len(data)):
        st.append(('BACKGROUND', (0, i), (-1, i), colors.white if i % 2 == 1 else TABLE_STRIPE))
    t.setStyle(TableStyle(st))
    parts = [Spacer(1, 10), t]
    if caption:
        parts += [Spacer(1, 2), Paragraph(caption, S['caption'])]
    parts.append(Spacer(1, 8))
    if len(rows) <= 12:
        safe_keep(parts)
    else:
        story.extend(parts)

def diagram(path, caption, max_h=250):
    img = PILImage.open(path)
    ow, oh = img.size
    ratio = min(AVAIL_W / ow, max_h / oh, 1.0)
    el = Image(path, width=ow * ratio, height=oh * ratio)
    safe_keep([Spacer(1, 10), el, Spacer(1, 2), Paragraph(caption, S['caption'])])
    story.append(Spacer(1, 8))

def callout(big, label):
    t = Table([[Paragraph(f'<b>{big}</b>', ParagraphStyle('CB', fontName='FreeSerif', fontSize=20,
                                                          leading=24, textColor=ACCENT, alignment=TA_CENTER))],
               [Paragraph(label, ParagraphStyle('CL', fontName='FreeSerif', fontSize=9, leading=12,
                                                textColor=TEXT_MUTED, alignment=TA_CENTER))]],
              colWidths=[180], hAlign='CENTER')
    t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), CARD_BG),
                           ('BOX', (0, 0), (-1, -1), 1, ACCENT),
                           ('TOPPADDING', (0, 0), (-1, -1), 8),
                           ('BOTTOMPADDING', (0, 0), (-1, -1), 8)]))
    story.append(KeepTogether([Spacer(1, 6), t, Spacer(1, 8)]))

# ═════════ CONTEÚDO ═════════
DOC = 'Carsai LMS — Documentação Técnica'
VER = 'v2.140.0 · Outubro de 2026'

# ── Índice ──
toc = TableOfContents()
toc.levelStyles = [
    ParagraphStyle('TOC1', fontName='FreeSerif', fontSize=11.5, leading=20, leftIndent=6, textColor=TEXT_PRIMARY),
    ParagraphStyle('TOC2', fontName='FreeSerif', fontSize=10, leading=16, leftIndent=26, textColor=TEXT_MUTED),
]
story.append(Paragraph('<b>Índice</b>', ParagraphStyle('TOCT', fontName='FreeSerif', fontSize=20,
             leading=26, textColor=HEADER_FILL, spaceAfter=14)))
story.append(toc)
story.append(PageBreak())

# 1. Visão geral
h1('1', 'Visão geral da plataforma', first=True)
body('O Carsai LMS é a plataforma de ensino digital da Carsai Mozambique, construída de raiz para o contexto '
     'moçambicano: funciona em telemóveis de gama baixa, tolera ligações intermitentes (modo offline), fala oito '
     'idiomas e recebe pagamentos pelos métodos locais (M-Pesa, e-Mola e cartão). A plataforma cobre todo o ciclo '
     'de aprendizagem — catálogo público, matrícula, sala de aula com vídeo/texto/PDF/aulas ao vivo, testes com '
     'correcção automática, trabalhos com correcção manual e rubricas, certificados com verificação pública por QR, '
     'além de todo o ciclo de monetização: pagamentos, comissões, saques e relatórios para parceiros.')
body('O produto distribui-se em quatro superfícies que partilham a mesma base de dados: a aplicação web '
     '(Progressive Web App instalável), a aplicação Android (Capacitor/WebView, publicada no hub de releases com '
     'APK assinado), e as aplicações de secretária Windows e Linux (Electron). Em todas elas a experiência é '
     'idêntica e as actualizações são geridas por um mecanismo centralizado de versões, descrito no capítulo 12.')
body('Este documento descreve a arquitectura, as decisões técnicas e os processos operacionais da plataforma tal '
     'como ela existe na versão ' + VER.split(' · ')[0] + '. É um documento vivo: evolui com cada lote de melhorias '
     'e reflecte o estado real do código no repositório principal.')

# 2. Arquitectura
h1('2', 'Arquitectura do sistema')
body('A arquitectura segue um modelo de três camadas com serviços transversais. Os clientes (web, Android, '
     'desktop) falam exclusivamente com a aplicação Next.js alojada na Vercel; nenhuma superfície acede à base de '
     'dados directamente com credenciais privilegiadas. A aplicação serve simultaneamente o frontend (App Router '
     'com React 19) e a API (route handlers serverless), que aplicam sessão, controlo de acesso por papel e '
     'validação de colunas antes de tocar no PostgreSQL do Supabase.')
diagram('/home/z/my-project/marketing/_src/doc/diagram-arquitetura.png',
        'Figura 1 — Arquitectura em três camadas com serviços transversais', 300)
body('Três decisões de desenho merecem destaque. Primeira: toda a lógica de autorização vive no servidor — o '
     'cliente pode esconder botões, mas quem valida é a API, tabela a tabela e operação a operação. Segunda: os '
     'serviços externos (push, e-mail, IA, pagamentos) são opcionais e degradam com elegância — sem SMTP a '
     'plataforma continua a funcionar, apenas sem e-mails transaccionais. Terceira: o schema da base de dados é '
     'idempotente e aplicável por um botão («Reparar schema») no painel de administração, o que torna a plataforma '
     'auto-reparável sem acesso à linha de comandos.')

# 3. Pilha tecnológica
h1('3', 'Pilha tecnológica')
body('A escolha da pilha privilegia duas restrições do projecto: o dono não tem computador — tudo tem de ser '
     'accionável por GitHub Actions e pela interface de administração — e o custo de operação tem de ser próximo '
     'de zero até escala significativa. daí a combinação Vercel + Supabase + GitHub, todas com camadas gratuitas '
     'generosas e sem servidores para gerir.')
tbl(['Camada', 'Tecnologia', 'Notas'],
    [['Frontend', 'Next.js 16 (App Router) + React 19 + TypeScript', 'Tailwind CSS 4, shadcn/ui, lucide-react'],
     ['Backend', 'Route handlers Next.js (serverless na Vercel)', 'Sem servidor dedicado; middleware de segurança'],
     ['Base de dados', 'PostgreSQL (Supabase) + cliente admin server-side', 'RLS activa; schema idempotente versionado'],
     ['Autenticação', 'Supabase GoTrue', 'Sessões, OAuth, 2FA TOTP + códigos de recuperação'],
     ['App Android', 'Capacitor 7 (WebView)', 'Push FCM, downloads do sistema, deep links'],
     ['Desktop', 'Electron', 'Windows (NSIS) e Linux (AppImage/deb)'],
     ['CI/CD', 'GitHub Actions', 'CI, builds de binários, hub de releases privado'],
     ['Áudio/IA', 'Z-AI SDK (chat, STT, TTS) + provedor configurável', 'Moderação, geração de conteúdo, legendas'],
     ['PDF', 'Geradores artesanais sem dependências', 'Certificados, facturas e relatórios 100% em JS']],
    [0.16, 0.42, 0.42], 'Tabela 1 — Resumo da pilha por camada')
body('As dependências são mantidas pela faixa semver no Dependabot, com majors conhecidos ignorados de forma '
     'documentada. O repositório passa por uma suíte de validação obrigatória antes de cada publicação: TypeScript '
     'sem erros, ESLint sem erros, auditoria de i18n sem chaves em falta, testes dos geradores de PDF e build de '
     'produção.')

# 4. Base de dados
h1('4', 'Base de dados')
body('O PostgreSQL é a única fonte de verdade — não existe conteúdo simulado em produção. O schema vive num único '
     'ficheiro SQL idempotente (supabase/schema.sql), aplicável quantas vezes for necessário: cada migração usa '
     '«add column if not exists», restrições com captura de duplicados e índices «if not exists». O painel de '
     'administração tem um botão «Reparar schema» que aplica tudo o que falta e reporta o estado, incluindo a '
     'criação da função SQL exec_sql usada pelo editor de consultas.')
body('As tabelas principais cobrem identidade, catálogo, aprendizagem, avaliação, monetização e comunidade. As '
     'colunas sensíveis (hashes de códigos de recuperação 2FA, documentos de verificação) guardam-se em campos '
     'específicos e nunca saem nas exportações. O progresso do estudante inclui o tempo real de visualização por '
     'aula (heartbeat de 30 s limitado no servidor), que alimenta o boletim do formador e o mapa de calor do '
     'estudante.')
tbl(['Domínio', 'Tabelas representativas'],
    [['Identidade', 'profiles (papéis, preferências, VIP, cosméticos) · org_accounts · verifications'],
     ['Catálogo', 'courses · lessons (módulos, legendas, agendada) · categories · learning_paths'],
     ['Aprendizagem', 'enrollments · lesson_progress (conclusão + time_spent) · lesson_notes · lesson_qa'],
     ['Avaliação', 'quizzes (exercício/periódico/final) · quiz_questions · quiz_attempts · assignments · submissions'],
     ['Certificados', 'certificates (serial, motivo, nota ponderada, snapshot do título)'],
     ['Monetização', 'payments · purchases · earnings_ledger · withdrawals · coupons · ads + ad_stats'],
     ['Comunidade', 'posts · forum_threads/replies · comments · reviews · testimonials · notifications'],
     ['Operação', 'site_settings · activity_logs · chat_logs · user_prefs']],
    [0.22, 0.78], 'Tabela 2 — Mapa das tabelas por domínio')
body('As migrações recentes seguem o padrão de coluna com omissão segura: por exemplo, courses.drip_days '
     '(v2.140) nasce a 0 — desligado — e quizzes.kind (v2.117) nasce «exercise», para que cursos existentes nunca '
     'mudem de comportamento depois de uma actualização.')

# 5. API
h1('5', 'API e camada de dados')
body('A API concentra-se em três handlers principais com contratos explícitos. O /api/data é o canal CRUD: recebe '
     'operação (select/insert/update/upsert/delete), tabela e filtros; valida a tabela contra uma lista de colunas '
     'permitidas, aplica regras de propriedade por papel (o estudante só vê o seu; o formador só vê os seus cursos; '
     'o admin vê tudo) e neutraliza tentativas de escrita em colunas de sistema. O /api/views agrega leituras '
     'complexas (dashboards, boletins, feeds) com o mesmo controlo de escopo. Os restantes endpoints cobrem domínios '
     'específicos: pagamentos, certificados PDF, exportações, push, cron, geo, ICS e o canal de administração.')
tbl(['Endpoint', 'Função', 'Regras de acesso'],
    [['POST /api/data', 'CRUD genérico com whitelist de colunas e regras por operação', 'Sessão; escopo por papel aplicado no servidor'],
     ['POST /api/views', 'Leituras agregadas (dashboard, gradebook, feed, verificação)', 'Sessão; views de formador filtram pelo proprietário'],
     ['POST /api/auth', 'Login em dois passos, 2FA, mfa_status, logout com escopo', 'Público; second factor obrigatório quando activo'],
     ['GET /api/health', 'Saúde + versão (usada no deploy e no monitor)', 'Público'],
     ['GET /api/app-version', 'Versões dos 6 pacotes + metadados da última release', 'Público (lido pela app nativa)'],
     ['POST /api/export', 'Exportação JSON dos dados do próprio utilizador', 'Sessão; limite de 5/hora'],
     ['POST /api/admin-db', 'Operações de administração (schema, SQL, limpezas)', 'Só admin; auditadas em activity_logs']],
    [0.20, 0.47, 0.33], 'Tabela 3 — Principais endpoints e autorização')
body('O contrato de erro é consistente: respostas JSON com «error» legível e códigos estáveis (por exemplo '
     'WRONG_PASSWORD na alteração de palavra-passe) que o frontend traduz nos oito idiomas. As limites de cadência '
     '(exportações, chamadas de IA) são contados no servidor por janela de tempo.')

# 6. Segurança
h1('6', 'Autenticação e segurança')
body('A autenticação usa o GoTrue do Supabase com fluxo de dois passos opcional: palavra-passe, depois TOTP (ou um '
     'dos dez códigos de recuperação de uso único, guardados apenas como hash SHA-256). A sessão circula num cookie '
     'httpOnly e é revalidada em cada operação sensível; a app nativa guarda a sessão em armazenamento seguro do '
     'dispositivo. O termino de sessão pode ser local, «nos outros dispositivos» ou global (revoga todos os refresh '
     'tokens da conta).')
bullets([
    '<b>Controlo de acesso:</b> quatro papéis (estudante, formador, instituição, admin) verificados no servidor em cada operação; o RoleGuard do frontend é apenas cosmético.',
    '<b>Validação de escrita:</b> whitelist de colunas por tabela; payloads com user_id forasteiro são recusados; heartbeats e progresso têm limites físicos (ex.: 120 s por tick).',
    '<b>Headers de segurança:</b> nosniff, SAMEORIGIN, referrer estrito e Permissions-Policy em todas as rotas web — sem CSP de scripts, de propósito, para não partir a injecção de monetização.',
    '<b>Privacidade:</b> exportação completa dos próprios dados em JSON; segredos 2FA nunca saem; logs de actividade registam acções de administração.',
    '<b>Pagamentos:</b> preços e elegibilidade calculados SEMPRE no servidor (o cliente nunca manda valores); estados pending→approved com ledger de receitas imutável.'])

# 7. App nativa
h1('7', 'Aplicação nativa (Android e desktop)')
body('A aplicação Android é um wrapper Capacitor sobre a web app, com pontes nativas onde a web não chega: push '
     'por FCM, downloads pelo gestor do sistema (certificados guardados em Downloads/Carsai LMS/Certificados com '
     'progresso nas notificações), deep links e revalidação de sessão em mudanças de estado (resume). O botão voltar '
     'é gerido por um listener determinístico do @capacitor/app: sai na raiz, volta no histórico da sessão e devolve '
     'primeiro à home quando a app foi aberta por deep link a frio. O arranque a frio é sempre do zero — a última '
     'rota não sobrevive à morte do processo, como se espera de uma app nativa.')
body('As builds de Android correm no repositório hub com assinatura de release (keystore nos secrets do GitHub). '
     'Quando o keystore não está presente, o workflow publica apenas a via beta — a meta estável nunca aponta para '
     'um APK de debug, política introduzida depois de uma incidente de compatibilidade de assinatura. As aplicações '
     'desktop (Electron) partilham o mesmo web bundle e são publicadas na mesma release do hub (Setup NSIS para '
     'Windows; AppImage e .deb para Linux).')
body('O mecanismo de actualização é centralizado: a app consulta /api/app-version (versão, tamanho e data de cada '
     'pacote), mostra o cartão de actualização quando existe versão nova e descarrega do hub. O cron diário de '
     'anúncio (capítulo 11) avisa todos os utilizadores activos quando sai release.')

# 8. i18n
h1('8', 'Internacionalização — 8 idiomas')
body('Toda a interface existe em oito idiomas desde o primeiro dia: português, inglês, espanhol, francês, alemão, '
     'árabe (com suporte RTL completo), suaíli e chinês. As traduções vivem em três dicionários TypeScript '
     '(dicts-1/2/3) e um script de auditoria (i18n-audit.mjs) falha a publicação se qualquer chave usada no código '
     'faltar num só idioma — na versão actual são cerca de 2.800 chaves por idioma. As páginas públicas renderizam '
     'server-side no idioma do visitante (query ?lang= ou Accept-Language) e o sitemap expõe alternâncias hreflang '
     'para as oito línguas.')
body('Os documentos gerados (certificados, facturas, relatórios mensais) têm os seus próprios dicionários por '
     'idioma de documento, independentes da língua da interface. E-mails transaccionais e notificações seguem o '
     'idioma de cada conta. Conteúdos de aula criados por formadores não são traduzidos pela plataforma — o idioma '
     'do curso é declarado no editor e usado para segmentação de anúncios e catálogo.')

# 9. Notificações
h1('9', 'Notificações e e-mail')
body('O sistema de notificações é multicanal com preferências por utilizador: o sino in-app (sempre ligado), Web '
     'Push VAPID, FCM para a app Android e e-mail via SMTP configurável. Eventos de alta frequência (comentários, '
     'avaliações, resultados de testes, badges) ficam confinados a in-app + push para proteger as caixas de correio; '
     'eventos transaccionais (pagamentos, certificados, matrículas, trabalhos corrigidos) vão aos três canais em '
     'simultâneo. Cada fan-out respeita as preferências email_off/push_off no SERVIDOR.')
body('Três crons complementam o sistema: o resumo semanal de aprendizagem, os e-mails de reengajamento por '
     'inactividade (7/14/30/60/90 dias, um aviso por janela, contagem reiniciada ao voltar) e o anúncio de versão '
     'nova. Sem SMTP configurado, os envios degradam com um estado claro («smtp_not_configured») e nada rebenta.')

# 10. Monetização
h1('10', 'Monetização e anúncios')
body('A monetização tem três pernas. Primeira: venda de cursos e materiais com métodos locais (M-Pesa/e-Mola via '
     'confirmação administrativa ou cartão), cupões, preços para instituições e assinatura Premium. Segunda: '
     'repartição automática de receita no ledger — a comissão da plataforma (15-30% conforme verificação e '
     'instituição) fica retida e o formador recebe o remanescente (até 75% para formador verificado), com saques '
     'auditados. Terceira: anúncios de parceiros com rotação, segmentação (idioma/país/dispositivo/categoria), '
     'limites de frequência, testes A/B com significância estatística e relatórios diários/semanais/mensais.')
body('A regra de audiência é inviolável: anúncios nunca chegam a contas premium (VIP) nem a administradores, nem '
     'no site nem na app — partilhada pela injecção de redes externas (Monetag/AdSense), pelos slots internos em '
     'pontos específicos da página e pela caixa legada de integrações. Quando snippets de terceiros já correram '
     'numa visita anónima, abrir sessão recarrega a página para reavaliar a audiência do zero.')

# 11. Cron
h1('11', 'Automatização (cron)')
tbl(['Tarefa (UTC)', 'Horário', 'Função'],
    [['/api/cron/digest', 'Domingo 05:30', 'Resumo semanal de aprendizagem por utilizador (in-app + push + e-mail)'],
     ['/api/cron/inactivity', 'Diário 03:20', 'Reengajamento por inactividade nos limiares configurados (1× por janela)'],
     ['/api/cron/release-announce', 'Diário 04:40', 'Anuncia release nova a todas as contas activas (1× por versão)'],
     ['/api/cron/partner-ad-report', 'Diário 05:00 · Sem. 2.ª 06:00', 'Relatórios de anúncios aos parceiros com preferências'],
     ['vercel.json crons', 'n/d', 'Todos registados no vercel.json; sem chaves externas']],
    [0.30, 0.22, 0.48], 'Tabela 4 — Tarefas agendadas')
body('Todos os crons são idempotentes e guardam marcas de anti-repetição (por janela, por utilizador ou por '
     'versão) em preferências/estado, de modo que uma corrida repetida nunca duplique envios. Os crons sem '
     'pré-requisitos configurados (ex.: SMTP) devolvem estado descritivo em vez de falhar.')

# 12. CI/CD
h1('12', 'CI/CD e processo de release')
body('O pipeline tem duas metades ligadas por um dispatch. No repositório principal, cada push para main passa CI '
     '(lint, TypeScript, auditoria i18n, build) e a Vercel publica produção; a porta de entrada do deploy é a '
     'resposta do /api/health, que tem de devolver exactamente a versão publicada. No repositório hub '
     '(carsailms-app), um workflow disparado via API constrói os binários das três plataformas, anexa-os à release '
     'pública com o corpo do changelog e actualiza as metas de versão que a app nativa consulta.')
diagram('/home/z/my-project/marketing/_src/doc/diagram-release.png',
        'Figura 2 — Pipeline de release, da push ao anúncio', 260)
body('A versão é única em seis pontos (package.json, capacitor.config, desktop, rodapé, version.ts e health) '
     'sincronizados por um script (bump-version.mjs). O CHANGELOG existe em inglês e português, o ROADMAP em ambos '
     'os idiomas e o README documenta tudo o que existe. Esta disciplina é o que permite que uma pessoa — sem '
     'computador — governe uma plataforma multiplataforma apenas com o telemóvel e as interfaces de administração.')

# 13. Qualidade
h1('13', 'Qualidade e operação')
body('A suíte de validação obrigatória antes de qualquer publicação: TypeScript estrito sem erros; ESLint sem '
     'erros; auditoria i18n com zero chaves em falta nos oito idiomas; testes de paridade dos geradores de '
     'certificado e factura PDF; e build de produção. Em runtime, o monitor de uptime externo vigia o /api/health e '
     'o painel de administração expõe erros recentes, logs de actividade e estatísticas de uso.')
bullets([
    '<b>Reparação self-service:</b> «Reparar schema» aplica migrações pendentes; o assistente de instalação (/wizard) valida ligação e schema de raiz.',
    '<b>Backups:</b> exportações JSON por domínio no painel de administração; dump PostgreSQL recomendado via Supabase (retenção gerida).',
    '<b>Observabilidade:</b> activity_logs para acções admin, errors API para falhas, chat_logs para o bot — todos consultáveis e purgáveis por data.',
    '<b>Testes de fumo:</b> script de smoke para o fluxo de anúncios e verificação de saúde após cada deploy.'])

# ═════════ BUILD ═════════
class TocDocTemplate(SimpleDocTemplate):
    def afterFlowable(self, flowable):
        if hasattr(flowable, 'bookmark_name'):
            level = getattr(flowable, 'bookmark_level', 0)
            text = getattr(flowable, 'bookmark_text', '')
            key = getattr(flowable, 'bookmark_key', '')
            self.notify('TOCEntry', (level, text, self.page, key))
        if hasattr(flowable, 'is_first_content'):
            if _first_content['page'] is None or self.page < _first_content['page']:
                _first_content['page'] = self.page

ROMAN = {1: 'i', 2: 'ii', 3: 'iii', 4: 'iv', 5: 'v'}

def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(BORDER)
    canvas.setLineWidth(0.6)
    canvas.line(MARGIN, PAGE_H - MARGIN + 16, PAGE_W - MARGIN, PAGE_H - MARGIN + 16)
    canvas.setFont('FreeSerif', 7.5)
    canvas.setFillColor(TEXT_MUTED)
    canvas.drawString(MARGIN, PAGE_H - MARGIN + 22, DOC)
    canvas.drawRightString(PAGE_W - MARGIN, PAGE_H - MARGIN + 22, 'Carsai Mozambique')
    fc = _first_content['page']
    if fc is not None and doc.page >= fc:
        label = str(doc.page - fc + 1)
    else:
        label = ROMAN.get(doc.page, str(doc.page))
    canvas.setFont('FreeSerif', 9)
    canvas.drawCentredString(PAGE_W / 2, 0.45 * inch, label)
    canvas.restoreState()

doc = TocDocTemplate(OUT_BODY, pagesize=A4,
                     leftMargin=MARGIN, rightMargin=MARGIN, topMargin=MARGIN + 14, bottomMargin=MARGIN + 6,
                     title=DOC, author='Z.ai', creator='Z.ai',
                     subject='Documentação técnica da plataforma Carsai LMS')
doc.multiBuild(story, onFirstPage=footer, onLaterPages=footer)
print('BODY OK:', OUT_BODY)
