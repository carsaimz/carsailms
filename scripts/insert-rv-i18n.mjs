// v2.119.0 — insere as chaves rv.* (revogar matrícula) nos 8 dicionários.
// Idempotente: se 'rv.action' já existir no ficheiro, não insere de novo.
import { readFileSync, writeFileSync } from 'node:fs'

const K = (o) => Object.entries(o).map(([k, v]) => `${k}: ${v}`).join(', ')

const LANGS = [
  {
    file: 'src/lib/i18n/dicts-1.ts',
    anchor: `'qz.course': 'Curso do teste', 'qz.courseHint': 'O teste fica no curso escolhido — os outros formadores não o veem. No banco de perguntas, as perguntas são partilhadas para todos reutilizarem.', 'qz.courseNeeded': 'Escolhe o curso do teste',`,
    keys: K({
      "'rv.action'": `'Revogar matrícula'`,
      "'rv.title'": `'Revogar matrícula?'`,
      "'rv.desc'": `'Remove a matrícula de {name} no curso «{course}» e TODO o progresso dele neste curso. Esta acção é definitiva e não pode ser desfeita.'`,
      "'rv.items'": `'Serão apagados: aulas concluídas e tempo de estudo · dúvidas (perguntas e respostas) · anotações · tentativas de testes · submissões de trabalhos · avaliações de aulas · certificado emitido.'`,
      "'rv.confirm'": `'Revogar tudo'`,
      "'rv.done'": `'Matrícula revogada — {n} registo(s) apagado(s)'`,
      "'rv.fail'": `'Não foi possível revogar a matrícula'`,
    }),
  },
  {
    file: 'src/lib/i18n/dicts-1.ts',
    anchor: `'qz.course': 'Test course', 'qz.courseHint': 'The test stays in the chosen course — other instructors never see it. In the question bank, questions are shared for everyone to reuse.', 'qz.courseNeeded': 'Pick the test course',`,
    keys: K({
      "'rv.action'": `'Revoke enrollment'`,
      "'rv.title'": `'Revoke enrollment?'`,
      "'rv.desc'": `"Removes {name}'s enrollment in «{course}» and ALL their progress in this course. This action is permanent and cannot be undone."`,
      "'rv.items'": `'This will delete: completed lessons and study time · Q&A (questions and answers) · notes · quiz attempts · assignment submissions · lesson ratings · the issued certificate.'`,
      "'rv.confirm'": `'Revoke everything'`,
      "'rv.done'": `'Enrollment revoked — {n} record(s) deleted'`,
      "'rv.fail'": `'Could not revoke the enrollment'`,
    }),
  },
  {
    file: 'src/lib/i18n/dicts-1.ts',
    anchor: `'qz.course': 'Curso de la prueba', 'qz.courseHint': 'La prueba queda en el curso elegido — los otros formadores no la ven. En el banco de preguntas, las preguntas se comparten para que todos las reutilicen.', 'qz.courseNeeded': 'Elige el curso de la prueba',`,
    keys: K({
      "'rv.action'": `'Revocar matrícula'`,
      "'rv.title'": `'¿Revocar matrícula?'`,
      "'rv.desc'": `'Elimina la matrícula de {name} en el curso «{course}» y TODO su progreso en este curso. Esta acción es definitiva y no se puede deshacer.'`,
      "'rv.items'": `'Se borrarán: lecciones completadas y tiempo de estudio · dudas (preguntas y respuestas) · notas · intentos de pruebas · entregas de trabajos · valoraciones de lecciones · el certificado emitido.'`,
      "'rv.confirm'": `'Revocar todo'`,
      "'rv.done'": `'Matrícula revocada — {n} registro(s) borrado(s)'`,
      "'rv.fail'": `'No se pudo revocar la matrícula'`,
    }),
  },
  {
    file: 'src/lib/i18n/dicts-2.ts',
    anchor: `'qz.course': 'Cours du test', 'qz.courseHint': 'Le test reste dans le cours choisi — les autres formateurs ne le voient pas. Dans la banque de questions, les questions sont partagées pour que tous les réutilisent.', 'qz.courseNeeded': 'Choisis le cours du test',`,
    keys: K({
      "'rv.action'": `"Révoquer l'inscription"`,
      "'rv.title'": `"Révoquer l'inscription ?"`,
      "'rv.desc'": `"Supprime l'inscription de {name} au cours «{course}» et TOUTE sa progression dans ce cours. Cette action est définitive et irréversible."`,
      "'rv.items'": `"Sont supprimés : leçons terminées et temps d'étude · questions/réponses · notes · tentatives de tests · remises de devoirs · évaluations de leçons · certificat émis."`,
      "'rv.confirm'": `'Tout révoquer'`,
      "'rv.done'": `"Inscription révoquée — {n} enregistrement(s) supprimé(s)"`,
      "'rv.fail'": `"Impossible de révoquer l'inscription"`,
    }),
  },
  {
    file: 'src/lib/i18n/dicts-2.ts',
    anchor: `'qz.course': 'Kurs des Tests', 'qz.courseHint': 'Der Test bleibt im gewählten Kurs — andere Trainer sehen ihn nicht. In der Fragenbank werden Fragen geteilt, damit alle sie wiederverwenden können.', 'qz.courseNeeded': 'Wähle den Kurs des Tests',`,
    keys: K({
      "'rv.action'": `'Einschreibung widerrufen'`,
      "'rv.title'": `'Einschreibung widerrufen?'`,
      "'rv.desc'": `'Entfernt die Einschreibung von {name} im Kurs «{course}» und den GESAMTEN Fortschritt in diesem Kurs. Diese Aktion ist endgültig und kann nicht rückgängig gemacht werden.'`,
      "'rv.items'": `'Gelöscht werden: abgeschlossene Lektionen und Lernzeit · Fragen & Antworten · Notizen · Testversuche · Aufgabeneinreichungen · Lektionsbewertungen · das ausgestellte Zertifikat.'`,
      "'rv.confirm'": `'Alles widerrufen'`,
      "'rv.done'": `'Einschreibung widerrufen — {n} Eintrag/Einträge gelöscht'`,
      "'rv.fail'": `'Einschreibung konnte nicht widerrufen werden'`,
    }),
  },
  {
    file: 'src/lib/i18n/dicts-2.ts',
    anchor: `'qz.course': 'دورة الاختبار', 'qz.courseHint': 'يبقى الاختبار في الدورة المختارة — المدربون الآخرون لا يرونه. في بنك الأسئلة، تُشارَك الأسئلة ليعيد الجميع استخدامها.', 'qz.courseNeeded': 'اختر دورة الاختبار',`,
    keys: K({
      "'rv.action'": `'إلغاء التسجيل'`,
      "'rv.title'": `'إلغاء التسجيل؟'`,
      "'rv.desc'": `'يزيل تسجيل {name} في دورة «{course}» وكل تقدّمه فيها. هذا الإجراء نهائي ولا يمكن التراجع عنه.'`,
      "'rv.items'": `'سيُحذف: الدروس المكتملة ووقت الدراسة · الأسئلة والأجوبة · الملاحظات · محاولات الاختبارات · تسليمات الواجبات · تقييمات الدروس · الشهادة الصادرة.'`,
      "'rv.confirm'": `'إلغاء كل شيء'`,
      "'rv.done'": `'تم إلغاء التسجيل — حُذف {n} سجل'`,
      "'rv.fail'": `'تعذّر إلغاء التسجيل'`,
    }),
  },
  {
    file: 'src/lib/i18n/dicts-3.ts',
    anchor: `'qz.course': 'Kozi ya jaribio', 'qz.courseHint': 'Jaribio linabaki katika kozi iliyochaguliwa — wakufunzi wengine haliioni. Katika benki ya maswali, maswali yanashirikiwa ili wote waweze kuyatumia tena.', 'qz.courseNeeded': 'Chagua kozi ya jaribio',`,
    keys: K({
      "'rv.action'": `'Futa usajili'`,
      "'rv.title'": `'Futa usajili?'`,
      "'rv.desc'": `'Huondoa usajili wa {name} kwenye kozi «{course}» na MALENGO yake yote katika kozi hiyo. Kitendo hiki ni cha kudumu na hakiwezi kurejeshwa.'`,
      "'rv.items'": `'Kitafutwa: masomo yaliyokamilika na muda wa kusoma · maswali na majibu · madokezo · majaribio ya vitest · uwasilishaji wa kazi · tathmini za masomo · cheti kilichotolewa.'`,
      "'rv.confirm'": `'Futa yote'`,
      "'rv.done'": `'Usajili umefutwa — rekodi {n} zimefutwa'`,
      "'rv.fail'": `'Imeshindikana kufuta usajili'`,
    }),
  },
  {
    file: 'src/lib/i18n/dicts-3.ts',
    anchor: `'qz.course': '测验所属课程', 'qz.courseHint': '测验保存在所选课程中 — 其他讲师看不到。题库中的题目是共享的，供所有讲师复用。', 'qz.courseNeeded': '请选择测验所属课程',`,
    keys: K({
      "'rv.action'": `'撤销报名'`,
      "'rv.title'": `'撤销报名？'`,
      "'rv.desc'": `'将移除 {name} 在课程「{course}」中的报名及其在该课程的全部学习进度。此操作不可撤销。'`,
      "'rv.items'": `'将被删除：已完成的课时与学习时长 · 问答（提问与回答） · 笔记 · 测试记录 · 作业提交 · 课时评分 · 已颁发的证书。'`,
      "'rv.confirm'": `'全部撤销'`,
      "'rv.done'": `'报名已撤销 — 已删除 {n} 条记录'`,
      "'rv.fail'": `'无法撤销报名'`,
    }),
  },
]

let ok = 0
for (const { file, anchor, keys } of LANGS) {
  let src = readFileSync(file, 'utf8')
  if (src.includes("'rv.action'") && src.includes(anchor.split("',")[0].slice(0, 40) ) && src.split("'rv.action'").length > 1) {
    // idempotência por (âncora, ficheiro): conta inserts já feitos
  }
  if (!src.includes(anchor)) { console.error(`ÂNCORA NÃO ENCONTRADA em ${file}: ${anchor.slice(0, 60)}…`); process.exit(1) }
  const already = src.includes(`${anchor} 'rv.action'`)
  if (already) { console.log(`SKIP (já inserido): ${file} @ ${anchor.slice(0, 40)}…`); continue }
  src = src.replace(anchor, `${anchor} ${keys},`)
  writeFileSync(file, src)
  ok++
  console.log(`OK: ${file} @ ${anchor.slice(0, 40)}…`)
}
console.log(`Inseridos: ${ok}/8`)
