// Teste do miniSQL (node scripts/test-mini-sql.mjs)
import { MiniSql, SQL_SEED, SQL_EX_BASICS, SQL_EX_WHERE, SQL_EX_CRUD } from '../src/lib/mini-sql.ts'

let fails = 0
const expect = (cond, label) => {
  if (cond) console.log('  ok —', label)
  else { fails++; console.error('  FAIL —', label) }
}

const seed = () => { const db = new MiniSql(); const r = db.run(SQL_SEED); expect(r.every((x) => x.ok), 'seed corre sem erros'); return db }

console.log('· seed')
const db = seed()
expect(db.schema().length === 2, '2 tabelas criadas')
expect(db.schema().find((t) => t.name === 'estudantes').rows === 8, 'estudantes: 8 linhas')

console.log('· SELECT básico + ORDER + LIMIT')
{
  const db2 = seed()
  const r = db2.run(SQL_EX_BASICS)
  expect(r.length === 3 && r.every((x) => x.ok), '3 comandos ok')
  const sel = r[1]
  expect(sel.ok && sel.kind === 'select' && sel.columns.join() === 'nome,nota', 'colunas projectadas')
  expect(sel.ok && sel.kind === 'select' && sel.rows.length === 3, 'nota>=15 → 3 linhas (16.5, 18, 17)')
  expect(sel.ok && sel.kind === 'select' && sel.rows[0][0] === 'Zita', 'ORDER BY nota DESC → Zita primeiro')
  const lim = r[2]
  expect(lim.ok && lim.kind === 'select' && lim.rows.length === 3, 'LIMIT 3')
}

console.log('· WHERE: AND / LIKE / OR / <>')
{
  const db2 = seed()
  const r = db2.run(SQL_EX_WHERE)
  expect(r.every((x) => x.ok), '3 comandos ok')
  const maputo = r[0]
  expect(maputo.ok && maputo.kind === 'select' && maputo.rows.length === 2, 'Maputo AND nota>10 → 2')
  const likeA = r[1]
  expect(likeA.ok && likeA.kind === 'select' && likeA.rows.length === 3, "LIKE 'A%' → Amina, Abel, Alzira")
  const orArea = r[2]
  expect(orArea.ok && orArea.kind === 'select' && orArea.rows.length === 3, "area<>'Web' OR horas<=16 → 3")
}

console.log('· CRUD (INSERT/UPDATE/DELETE)')
{
  const db2 = seed()
  const r = db2.run(SQL_EX_CRUD)
  expect(r.every((x) => x.ok), '5 comandos ok')
  expect(r[0].kind === 'message' && r[0].message.includes('1 row'), 'insert → 1 row')
  expect(r[2].kind === 'select' && r[2].rows.length === 1 && r[2].rows[0][1] === 18, 'SELECT id=9 mostra nota 18 (UPDATE aplicado)')
  expect(r[4].kind === 'select' && r[4].rows.length === 8, 'após delete → 8 linhas')
}

console.log('· CREATE própria tabela + erros')
{
  const db2 = seed()
  const r1 = db2.run("CREATE TABLE livros (titulo TEXT, ano INT); INSERT INTO livros VALUES ('Ualalapi', 1987), ('Nós Matamos o Rei Dode', 2000); SELECT titulo FROM livros WHERE ano > 1990;")
  expect(r1.every((x) => x.ok), 'CREATE+INSERT+SELECT ok')
  expect(r1[2].kind === 'select' && r1[2].rows.length === 1, 'ano>1990 → 1')
  const r2 = db2.run('SELECT inexistente FROM estudantes;')
  expect(!r2[0].ok && r2[0].error.includes('unknown column'), 'erro: coluna desconhecida')
  const r3 = db2.run('SELECT * FROM naoexiste;')
  expect(!r3[0].ok && r3[0].error.includes('no such table'), 'erro: tabela inexistente')
  const r4 = db2.run("SELECT nome FROM estudantes WHERE nota = 'x';")
  expect(r4[0].kind === 'select', "comparação com string não numérica não rebenta")
  const r5 = db2.run('DROP TABLE IF EXISTS fantasma;')
  expect(r5[0].ok, 'DROP TABLE IF EXISTS tolerante')
}

console.log('· NULL + IS NULL / NOT')
{
  const db2 = seed()
  const r = db2.run("INSERT INTO estudantes VALUES (10, 'Nuno', 'Xai-Xai', NULL); SELECT nome FROM estudantes WHERE nota IS NULL; SELECT nome FROM estudantes WHERE NOT (cidade = 'Maputo') LIMIT 2;")
  expect(r.every((x) => x.ok), 'NULL/NOT ok')
  expect(r[1].kind === 'select' && r[1].rows[0][0] === 'Nuno', 'IS NULL encontra Nuno')
  expect(r[2].kind === 'select' && r[2].rows.length === 2, 'NOT Maputo → 2')
}

console.log(fails === 0 ? '\nTODOS OS TESTES PASSARAM' : `\n${fails} FALHAS`)
process.exit(fails ? 1 : 0)
