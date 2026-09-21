#!/usr/bin/env python3
# v2.25 — CourseEditorPage: substituir dialogs inline pelos componentes partilhados
import re, sys

P = 'src/components/views/instructor.tsx'
src = open(P).read()
orig_len = len(src)

# 1) Substituir o bloco "{/* dialog aula */} ... </Dialog>\n\n      {/* dialog quiz */}"
start = src.index('      {/* dialog aula */}')
end_marker = '      {/* dialog quiz */}'
end = src.index(end_marker)
new_lesson_dialog = '''      {/* v2.25: dialog de aula partilhado */}
      <LessonDialogShared
        state={lessonDialog}
        setState={setLessonDialog}
        quizzes={quizzes}
        subsList={subsList}
        setSubsList={setSubsList}
        dueFallback={(asgRows.find((a) => a.lesson_id === lessonDialog?.id) || {}).due_date}
        onSave={saveLesson}
        t={t}
      />

'''
src = src[:start] + new_lesson_dialog + src[end:]

# 2) Substituir o bloco "{/* v2.21: dialog de correcção de entregas */} ... </Dialog>\n\n      {/* dialog IA"
start = src.index('      {/* v2.21: dialog de correcção de entregas */}')
end_marker = '      {/* dialog IA'
end = src.index(end_marker)
new_grading = '''      {/* v2.25: dialog de correcção partilhado */}
      <GradingDialogShared state={gradeDlg} setState={setGradeDlg} t={t} onSaved={loadAsg} />

'''
src = src[:start] + new_grading + src[end:]

open(P, 'w').write(src)
print(f'OK: {orig_len} -> {len(src)} chars')

# Verificações
chk = open(P).read()
assert 'LessonDialogShared' in chk and chk.count('<LessonDialogShared') == 1, 'LessonDialogShared usage'
assert chk.count('<GradingDialogShared') == 1, 'GradingDialogShared usage'
assert '{/* dialog aula */}' not in chk, 'old lesson dialog still present'
assert 'setGradeSel' not in chk.split('export function InstructorLessons')[0].split('export function CourseEditorPage')[1], 'gradeSel leftovers in editor'
print('Verificações OK')
