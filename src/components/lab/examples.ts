// Carsai Academy — v2.176 (ET): exemplos prontos do Laboratório (auto-contidos, sem
// dependências). Movidos para o próprio módulo para manter views/lab.tsx leve.

export interface WebExample {
  html: string
  css: string
  js: string
}

export const EX_WELCOME: WebExample = {
  html: `<div class="card">
  <h1>Olá, Moçambique!</h1>
  <p>Escreve o teu nome e clica em cumprimentar.</p>
  <input id="nome" placeholder="O teu nome" />
  <button id="btn">Cumprimentar</button>
  <p id="saida"></p>
</div>`,
  css: `.card { font-family: system-ui; max-width: 26rem; margin: 3rem auto;
  padding: 2rem; border-radius: 1rem; background: #fff;
  box-shadow: 0 10px 30px rgba(0,0,0,.12); }
h1 { color: #e11d48; margin: 0 0 .5rem; }
input, button { font-size: 1rem; padding: .55rem .9rem; border-radius: .6rem; }
input { border: 1px solid #ddd; width: 100%; box-sizing: border-box; }
button { margin-top: .75rem; background: #e11d48; color: #fff; border: 0; cursor: pointer; }
button:hover { filter: brightness(1.08); }`,
  js: `const btn = document.getElementById('btn')
btn.addEventListener('click', () => {
  const nome = document.getElementById('nome').value || 'aluno'
  document.getElementById('saida').textContent = 'Ax, ' + nome + '! Bem-vindo ao Laboratório.'
})`,
}

export const EX_COUNTER: WebExample = {
  html: `<div class="contador">
  <button id="menos">−</button>
  <span id="valor">0</span>
  <button id="mais">+</button>
</div>`,
  css: `.contador { display: flex; align-items: center; gap: 1.25rem;
  justify-content: center; margin-top: 4rem; font-family: system-ui; }
button { width: 3rem; height: 3rem; border-radius: 9999px; border: 0;
  background: #0f172a; color: #fff; font-size: 1.4rem; cursor: pointer; }
span { font-size: 2.6rem; font-weight: 800; min-width: 5rem; text-align: center; }`,
  js: `let n = 0
const pintar = () => document.getElementById('valor').textContent = n
document.getElementById('mais').onclick = () => { n++; pintar() }
document.getElementById('menos').onclick = () => { n--; pintar() }`,
}

export const EX_CLOCK: WebExample = {
  html: `<div class="relogio"><span id="h"></span><span id="m"></span><span id="s"></span></div>`,
  css: `.relogio { display: flex; gap: .5rem; justify-content: center;
  margin-top: 4rem; font-family: 'JetBrains Mono', monospace; }
.relogio span { background: #0f172a; color: #4ade80; font-size: 2.4rem;
  padding: .8rem 1rem; border-radius: .8rem; min-width: 4.2rem; text-align: center; }`,
  js: `const dois = (x) => String(x).padStart(2, '0')
setInterval(() => {
  const d = new Date()
  document.getElementById('h').textContent = dois(d.getHours())
  document.getElementById('m').textContent = dois(d.getMinutes())
  document.getElementById('s').textContent = dois(d.getSeconds())
}, 250)`,
}

export const EX_FLEX: WebExample = {
  html: `<div class="galeria">
  <div class="item">1</div>
  <div class="item">2</div>
  <div class="item">3</div>
  <div class="item">4</div>
  <div class="item">5</div>
  <div class="item">6</div>
</div>`,
  css: `.galeria { display: flex; flex-wrap: wrap; gap: 1rem;
  justify-content: center; padding: 2rem; font-family: system-ui; }
.item { flex: 1 1 8rem; max-width: 12rem; height: 5rem;
  display: grid; place-items: center; border-radius: .8rem;
  background: linear-gradient(135deg, #0ea5e9, #6366f1);
  color: #fff; font-weight: 700; font-size: 1.3rem; }`,
  js: `// Experimenta: muda o número de itens no HTML
// e encolhe a janela — a grelha adapta-se sozinha.
console.log('Galeria flexbox responsiva — encolhe a janela para testar!')`,
}

export const EX_FORM: WebExample = {
  html: `<form id="registo" class="ficha">
  <h2>Criar conta</h2>
  <label>Nome <input id="nome" /></label>
  <label>E-mail <input id="email" type="email" /></label>
  <label>Idade <input id="idade" type="number" /></label>
  <button>Enviar</button>
  <p id="erros" class="erros"></p>
</form>`,
  css: `.ficha { max-width: 22rem; margin: 2rem auto; padding: 1.5rem;
  border-radius: 1rem; background: #fff; box-shadow: 0 10px 30px rgba(0,0,0,.12);
  font-family: system-ui; display: grid; gap: .75rem; }
label { display: grid; gap: .3rem; font-size: .85rem; }
input { padding: .5rem .7rem; border: 1px solid #ddd; border-radius: .5rem; }
button { background: #e11d48; color: #fff; border: 0; padding: .6rem;
  border-radius: .5rem; cursor: pointer; }
.erros { color: #be123c; font-size: .8rem; min-height: 1em; }`,
  js: `document.getElementById('registo').addEventListener('submit', (ev) => {
  ev.preventDefault()
  const erros = []
  const nome = document.getElementById('nome').value.trim()
  const email = document.getElementById('email').value.trim()
  const idade = Number(document.getElementById('idade').value)
  if (nome.length < 3) erros.push('O nome precisa de 3 letras ou mais.')
  if (!email.includes('@')) erros.push('O e-mail não é válido.')
  if (!(idade >= 10 && idade <= 99)) erros.push('A idade deve ter dois dígitos.')
  const saida = document.getElementById('erros')
  if (erros.length) { saida.textContent = erros.join(' ') }
  else { saida.textContent = ''; alert('Bem-vindo, ' + nome + '!') }
})`,
}

export const WEB_EXAMPLES = [
  { id: 'welcome', t: 'ex.welcome', f: EX_WELCOME },
  { id: 'counter', t: 'ex.counter', f: EX_COUNTER },
  { id: 'clock', t: 'ex.clock', f: EX_CLOCK },
  { id: 'flex', t: 'ex.flex', f: EX_FLEX },
  { id: 'form', t: 'ex.form', f: EX_FORM },
]

// ── Programação (JavaScript puro, consola) ──
export const EX_FACT = {
  js: `// Recursão: o fatorial de um número
function fatorial(n) {
  if (n <= 1) return 1
  return n * fatorial(n - 1)
}

for (let i = 1; i <= 6; i++) {
  console.log(i + '! =', fatorial(i))
}

console.info('O fatorial cresce rápido: 10! já passa de 3,6 milhões.')`,
}
export const EX_ARRAYS = {
  js: `// Arrays: filter, map e reduce
const notas = [14, 8, 17, 10, 19, 12, 7, 15]

const positivas = notas.filter((n) => n >= 10)
console.log('Notas positivas:', positivas)

const comBonus = positivas.map((n) => Math.min(20, n + 1))
console.log('Com bónus (+1):', comBonus)

const media = notas.reduce((soma, n) => soma + n, 0) / notas.length
console.log('Média da turma:', media.toFixed(1))

console.info('Experimenta: acrescenta a tua nota ao array.')`,
}
export const EX_CLASSES = {
  js: `// Classes e objetos
class Estudante {
  constructor(nome, curso) {
    this.nome = nome
    this.curso = curso
    this.creditos = 0
  }
  completarAula() { this.creditos++ }
  perfil() {
    return this.nome + ' (' + this.curso + ') — ' + this.creditos + ' créditos'
  }
}

const turma = [
  new Estudante('Ana', 'Informática'),
  new Estudante('Chico', 'Electrónica'),
  new Estudante('Zita', 'Contabilidade'),
]
turma[0].completarAula()
turma[0].completarAula()
turma[1].completarAula()
turma.forEach((e) => console.log(e.perfil()))`,
}

export const PROG_EXAMPLES = [
  { id: 'fatorial', t: 'ex.fatorial', f: EX_FACT },
  { id: 'arrays', t: 'ex.arrays', f: EX_ARRAYS },
  { id: 'classes', t: 'ex.classes', f: EX_CLASSES },
]

// ── Python (a execução REAL acontece dentro da app — Alpine + apk add python3) ──
export const PY_EX_SOMA = `# Funções e listas
def media(notas):
    return sum(notas) / len(notas)

turma = [14, 8, 17, 10, 19, 12, 7, 15]
print('Notas:', turma)
print('Média da turma:', round(media(turma), 1))
print('Máxima:', max(turma), '· Mínima:', min(turma))`

export const PY_EX_LOOP = `# Ciclos e condições (o clássico FizzBuzz)
for n in range(1, 16):
    if n % 15 == 0:
        print('FizzBuzz')
    elif n % 3 == 0:
        print('Fizz')
    elif n % 5 == 0:
        print('Buzz')
    else:
        print(n)`

export const PY_EX_CLASS = `# Classes e objetos
class Estudante:
    def __init__(self, nome, curso):
        self.nome = nome
        self.curso = curso
        self.creditos = 0

    def completar_aula(self):
        self.creditos += 1

    def perfil(self):
        return f'{self.nome} ({self.curso}) — {self.creditos} créditos'

turma = [Estudante('Ana', 'Informática'), Estudante('Chico', 'Electrónica')]
turma[0].completar_aula()
turma[0].completar_aula()
for e in turma:
    print(e.perfil())`

export const PYTHON_EXAMPLES = [
  { id: 'soma', t: 'ex.py.soma', f: PY_EX_SOMA },
  { id: 'loop', t: 'ex.py.loop', f: PY_EX_LOOP },
  { id: 'class', t: 'ex.py.class', f: PY_EX_CLASS },
]

// ── Documento HTML completo (área Web) ──
export const buildDoc = (html: string, css: string, js: string) => `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${html}
<script>
window.onerror = function (m, s, l) {
  var e = document.createElement('pre'); e.style.cssText = 'color:#f43f5e;font:12px monospace;white-space:pre-wrap;margin:8px;padding:8px;background:#fff1f2;border-radius:8px';
  e.textContent = '⚠ ' + m + ' (linha ' + l + ')'; document.body.appendChild(e)
}
<\/script><script>try{${js}}catch(err){document.body.appendChild(Object.assign(document.createElement('pre'),{style:'color:#f43f5e;font:12px monospace;white-space:pre-wrap;margin:8px;padding:8px;background:#fff1f2;border-radius:8px',textContent:'⚠ '+err.message}))}<\/script></body></html>`

// Consola capturada (área Programação): console.log/warn/error/info pintam no iframe
export const buildConsoleDoc = (js: string) => `<!doctype html><html><head><meta charset="utf-8"><style>
  body { margin: 0; background: #0c0a09; color: #d6d3d1; font: 12.5px/1.6 ui-monospace, 'JetBrains Mono', monospace; padding: 14px 16px; }
  .ln { white-space: pre-wrap; word-break: break-word; padding: 2.5px 0; border-bottom: 1px solid rgba(255,255,255,.05); }
  .warn { color: #fbbf24; } .err { color: #fb7185; } .info { color: #7dd3fc; }
  .boom { color: #fb7185; background: rgba(159,18,57,.25); margin: 10px 0; padding: 8px 10px; border-radius: 8px; white-space: pre-wrap; }
</style></head><body>
<script>
(function () {
  function fmt(v) {
    if (typeof v === 'string') return v
    try { return JSON.stringify(v) } catch (e) { return String(v) }
  }
  function ln(cls, args) {
    var e = document.createElement('div')
    e.className = 'ln' + (cls ? ' ' + cls : '')
    e.textContent = Array.prototype.map.call(args, fmt).join(' ')
    document.body.appendChild(e)
  }
  var log = console.log, warn = console.warn, err = console.error, info = console.info
  console.log = function () { ln('', arguments); log.apply(console, arguments) }
  console.warn = function () { ln('warn', arguments) }
  console.error = function () { ln('err', arguments) }
  console.info = function () { ln('info', arguments) }
})()
<\/script><script>try{${js}}catch(err){var e=document.createElement('div');e.className='boom';e.textContent='⚠ '+err.message;document.body.appendChild(e)}<\/script></body></html>`
