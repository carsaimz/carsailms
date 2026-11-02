// v2.162 (Lote EA–ED): testes do motor do CarsaiBot — leitura de páginas reais
// (EA), regra de links clicáveis (EC) e deteção de escalação (ED).
// Corre com: node scripts/test-chatbot-engine.mjs
import { execSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const dir = mkdtempSync(join(tmpdir(), 'carsai-cb-'))
// só as funções puras + pageKnowledge: substitui os imports de BD/provedor por stubs
const raw = readFileSync('src/lib/chatbot-engine.ts', 'utf8')
const src = join(dir, 'chatbot-engine.ts')
const SETTINGS = [
  { key: 'site_name', value: 'Carsai LMS' },
  { key: 'terms_content', value: '<h2>Reembolsos</h2><p>Prazo de reembolso: 7 dias.</p><p>Cancelamento livre.</p>' },
  { key: 'privacy_content', value: '<p>Não vendemos dados pessoais.</p>' },
  { key: 'support_email', value: 'suporte@carsai.co.mz' },
  { key: 'contact_email', value: 'geral@carsai.co.mz' },
]
const stubbed = raw
  .replace("import { db } from './server-db'", `const db: any = () => ({ from: (t: string) => ({ select: async () => ({ data: t === 'site_settings' ? ${JSON.stringify(SETTINGS)} : [] }) }) })`)
  .replace("import { getChatbotConfig, callProviderDetailed, getEmbedding, cosineSim, type ChatMsg } from './ai-provider'", `const getChatbotConfig: any = async () => ({}); const callProviderDetailed: any = async () => ({ text: null }); const getEmbedding: any = async () => null; const cosineSim: any = () => 0; interface ChatMsg { role: 'user' | 'assistant' | 'system'; content: string }`)
  .replace("import type { Profile, Course } from './types'", 'type Profile = any; type Course = any')
  .replace("const { notifyBotEscalation } = await import('./mailer')", 'const notifyBotEscalation: any = async () => {}')
writeFileSync(src, stubbed)
execSync(`npx tsc "${src}" --outDir "${dir}" --module esnext --target es2020 --moduleResolution node --skipLibCheck --lib es2020,dom`, { cwd: process.cwd(), stdio: 'pipe' })

const eng = await import(`file://${join(dir, 'chatbot-engine.js')}`)

let pass = 0, fail = 0
const ok = (label, cond) => { if (cond) { pass++ } else { fail++; console.error(`FAIL: ${label}`) } }

// ── ED: deteção de pedido de ajuda humana ──
ok('pt falar com suporte', eng.detectEscalation('Quero falar com o suporte, já não aguento'))
ok('pt falar com humano', eng.detectEscalation('posso falar com uma pessoa?'))
ok('pt frustração', eng.detectEscalation('Ninguém me responde, já tentei tudo!'))
ok('pt sem acentos', eng.detectEscalation('ninguem resolve isto, nao funciona nada'))
ok('en talk to human', eng.detectEscalation('I want to talk to a human agent'))
ok('en frustrated', eng.detectEscalation('nothing works, I tried everything'))
ok('es hablar con soporte', eng.detectEscalation('Necesito hablar con soporte'))
ok('zh 转人工', eng.detectEscalation('请帮我转人工客服'))
ok('sw ongea na mtu', eng.detectEscalation('Nataka kuongea na mtu'))
ok('ar التحدث', eng.detectEscalation('أريد التحدث مع الدعم'))
ok('NÃO escala: inscrição', !eng.detectEscalation('Como me inscrevo no curso de informática?'))
ok('NÃO escala: falar com instrutor', !eng.detectEscalation('quero falar com o instrutor do curso'))
ok('NÃO escala: preço', !eng.detectEscalation('quanto custa o certificado?'))

// ── ED: resposta que admite derrota ──
ok('pt não posso ajudar', eng.replyNeedsHandoff('Desculpe, não consigo ajudar com reembolsos.'))
ok('pt não tenho informação', eng.replyNeedsHandoff('Não tenho essa informação neste momento.'))
ok('en cannot help', eng.replyNeedsHandoff("Sorry, I can't help you with account unlocking."))
ok('NÃO handoff: instrução normal', !eng.replyNeedsHandoff('Para abrir um ticket, vai ao menu Suporte e clica em Novo ticket.'))
ok('NÃO handoff: resposta normal', !eng.replyNeedsHandoff('O curso de Programação Web custa 500 MZN e tem 12 aulas.'))

// ── EC: regra de links ──
const lg = eng.linksGuidance('https://carsailms.vercel.app')
ok('link exemplo markdown', lg.includes('[Clique aqui](https://carsailms.vercel.app/rota)'))
ok('link termos', lg.includes('/terms'))
ok('link suporte', lg.includes('/student/support'))
ok('proíbe localhost', lg.includes('nunca localhost'))
const hg = eng.handoffGuidance('https://carsailms.vercel.app', 'suporte@carsai.co.mz')
ok('handoff com e-mail', hg.includes('suporte@carsai.co.mz') && hg.includes('/student/support'))
const hg2 = eng.handoffGuidance('https://carsailms.vercel.app', '')
ok('handoff sem e-mail omite (2)', !hg2.includes('(2)'))
ok('handoff ticket', hg2.includes('[Clique aqui](https://carsailms.vercel.app/student/support)'))

// ── EA: o bot lê o conteúdo REAL das páginas ──
const terms = await eng.pageKnowledge('Como funcionam os termos e condições?')
ok('EA termos detectado', terms.includes('Termos e Condições'))
ok('EA texto real da página', terms.includes('Prazo de reembolso: 7 dias'))
ok('EA link clicável terms', terms.includes('[Clique aqui](https://carsailms.vercel.app/terms)'))
ok('EA instruções onde clicar', terms.includes('ONDE clicar'))
const priv = await eng.pageKnowledge('e a privacidade, vocês vendem os meus dados?')
ok('EA privacidade detectado', priv.includes('Política de Privacidade') && priv.includes('Não vendemos dados pessoais'))
const supp = await eng.pageKnowledge('quero abrir um ticket de suporte')
ok('EA suporte descreve tickets', supp.includes('Novo ticket') && supp.includes('suporte@carsai.co.mz'))
const about = await eng.pageKnowledge('quem são vocês? sobre a plataforma e contactos')
ok('EA sobre/contactos', about.includes('Contacto') && about.includes('geral@carsai.co.mz'))
const none1 = await eng.pageKnowledge('quanto custa o curso de informática?')
ok('EA sem intenção → vazio', none1 === '')
const none2 = await eng.pageKnowledge('apple e laranjas sao frutas')
ok('EA "apple" não é a app da plataforma (app\b)', none2 === '')
const none3 = await eng.pageKnowledge('onde falo sobre o meu curso?')
ok('EA "sobre" solto não dispara about', none3 === '')
const cached = await eng.pageKnowledge('os termos de novo, por favor')
ok('EA cache 10 min devolve igual', cached === terms)

// ── prompt builder inclui as novas secções ──
const sp = eng.buildSystemPrompt({}, { dbContext: 'x', ragText: '', toolsText: '', extra: [] })
ok('prompt inclui regra de links', sp.includes('Regra de LINKS'))
ok('prompt inclui handoff', sp.includes('Quando NÃO souberes'))

console.log(`\n${pass} pass / ${fail} fail`)
process.exit(fail ? 1 : 0)
