// Teste rápido do CarsaiBrain (multilingue + intents + matemática)
import { localBrainReply, detectLanguage } from '../src/lib/carsai-brain'

const DB = `## Catálogo de cursos (2 publicados):
- Introdução à Informática | Nível: beginner | Preço: GRATUITO | Alunos: 12 | Categoria: Tecnologia | noções básicas
- Contabilidade Básica | Nível: beginner | Preço: 1500 MZN | Alunos: 7 | Categoria: Negócios | fundamentos
## Categorias: Tecnologia, Negócios
## Plataforma: 10 utilizadores registados, 15 inscrições totais.
## Dados do utilizador actual (Ana Silva, role: student):
- Inscrições: Introdução à Informática (40% concluído)
- Gamificação: 120 pontos (posição ~#3 no ranking), sequência de estudo: 4 dia(s), medalhas conquistadas: Primeira lição, Estudante dedicado
- Próximo marco de pontos: 500 (faltam 380) — pode mencionar isto para motivar o utilizador quando relevante`

const cases: [string, string, string?][] = [
  ['olá', 'pt'],
  ['Hello, what courses do you have?', 'en'],
  ['¿Cuánto cuesta el curso de contabilidad?', 'es'],
  ['Bonjour, quels cours sont disponibles ?', 'fr'],
  ['Wie viel kostet der Kurs?', 'de'],
  ['مرحبا، كم يبلغ سعر الدورة؟', 'ar'],
  ['Habari, kozi zipi zipo?', 'sw'],
  ['你好，有哪些课程？', 'zh'],
  ['quanto é 12*8 + 10?', 'pt'],
  ['20% de 1500', 'pt'],
  ['quntos pontos eu tenho?', 'pt'],
  ['how many points do I have', 'en'],
  ['meu streak', 'pt'],
  ['quero me inscrever num curso', 'pt'],
  ['certificado', 'pt'],
  ['esqueci a minha senha', 'pt'],
  ['mpesa funciona?', 'pt'],
  ['responde em inglês por favor', 'pt'],
  ['não entendi nada disso aí zzz', 'pt'],
]

for (const [q] of cases) {
  const r = localBrainReply({ question: q, dbContext: DB, uiLang: 'pt', history: [] })
  console.log(`\n[${detectLanguage(q, 'pt')}] Q: ${q}\n→ ${r.slice(0, 220).replace(/\n/g, ' | ')}`)
}
// follow-up: "e o preço?" após pergunta de cursos
const hist = [{ role: 'user', content: 'que cursos existem?' }, { role: 'assistant', content: '...' }]
console.log('\n[follow-up] Q: e o preço?\n→', localBrainReply({ question: 'e o preço?', dbContext: DB, uiLang: 'pt', history: hist }).slice(0, 220).replace(/\n/g, ' | '))
