// Carsai LMS — reintegração do redesign (etapa 1): fundação CSS + i18n
// Extrai o bloco «Novo design único» das dict-pt/dict-en do branch redesign-wip,
// acrescenta as 2 chaves que faltavam (landing.apiError / landing.noCourses) e
// insere o bloco no fim das dict do main, antes do «}» final.
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const CWD = '/home/z/my-project';
const show = (path) => execSync(`git show redesign-wip:${path}`, { cwd: CWD, encoding: 'utf8' });

function extractBlock(dictText) {
  const marker = 'Novo design único';
  const i = dictText.indexOf(marker);
  if (i < 0) throw new Error('bloco não encontrado no dict do redesign-wip');
  const start = dictText.lastIndexOf('// ──', i);
  let seg = dictText.slice(start).replace(/\s*}\s*$/, '').trimEnd();
  if (seg.endsWith(',')) seg = seg.slice(0, -1).trimEnd(); // normaliza a vírgula final
  return seg;
}

const EXTRA = {
  pt: [
    `  'landing.apiError': 'Erro ao carregar dados da API',`,
    `  'landing.noCourses': 'Ainda não há cursos em destaque — volta em breve.',`,
  ],
  en: [
    `  'landing.apiError': 'Error loading API data',`,
    `  'landing.noCourses': 'No featured courses yet — come back soon.',`,
  ],
};

function mergeDict(file, block, extraLines) {
  const src = readFileSync(file, 'utf8');
  if (src.includes("nav.home")) throw new Error(`${file}: chaves do novo design já presentes — abortar para evitar duplicação`);
  const trimmed = src.replace(/\s*}\s*$/, '').replace(/,+\s*$/, ''); // nota: também corta a vírgula pendente antes do «}»
  const out = `${trimmed},\n\n${block},\n\n  // ── chaves que faltavam no esboço do redesign ──\n${extraLines.join('\n')},\n}\n`;
  writeFileSync(file, out);
  console.log(`${file}: bloco inserido (+${block.split('\n').length} linhas de bloco, +2 chaves)`);
}

mergeDict(
  `${CWD}/src/lib/i18n/dict-pt.ts`,
  extractBlock(show('src/lib/i18n/dict-pt.ts')),
  EXTRA.pt,
);
mergeDict(
  `${CWD}/src/lib/i18n/dict-en.ts`,
  extractBlock(show('src/lib/i18n/dict-en.ts')),
  EXTRA.en,
);

// Sanity: todas as chaves usadas pelos componentes do redesign existem agora na dict-pt?
const used = readFileSync('/tmp/used-keys.txt', 'utf8').split('\n').filter(Boolean);
const pt = readFileSync(`${CWD}/src/lib/i18n/dict-pt.ts`, 'utf8');
const missing = used.filter((k) => !pt.includes(`'${k}'`));
console.log(missing.length === 0 ? 'TODAS as chaves dos componentes existem na dict-pt' : `AINDA EM FALTA: ${missing.join(', ')}`);
