# -*- coding: utf-8 -*-
# Carsai LMS v2.9 — insere chaves i18n (qb.*, cp.askBot, gm.streak*, ad.gamStreaks) nos 8 idiomas
# Padrão: insere após a última chave 'gm.antiCheat' de cada bloco de idioma.
import io

KEYS = [
    'qb.import', 'qb.title', 'qb.saveToBank', 'qb.saved', 'qb.needText', 'qb.added',
    'qb.search', 'qb.allLevels', 'qb.easy', 'qb.medium', 'qb.hard', 'qb.empty', 'qb.addSelected',
    'cp.askBot', 'gm.myStreak', 'gm.streakTitle', 'gm.streakSub', 'gm.streakCurrent',
    'gm.streakLongest', 'gm.actStreak', 'ad.gamStreaks',
]

T = {
    'pt': {
        'qb.import': 'Importar do banco de perguntas', 'qb.title': 'Banco de perguntas',
        'qb.saveToBank': 'Guardar no banco', 'qb.saved': 'Pergunta guardada no banco',
        'qb.needText': 'Escreva o texto da pergunta antes de guardar no banco',
        'qb.added': 'Perguntas adicionadas ao quiz', 'qb.search': 'Procurar pergunta…',
        'qb.allLevels': 'Todas as dificuldades', 'qb.easy': 'Fácil', 'qb.medium': 'Média', 'qb.hard': 'Difícil',
        'qb.empty': 'Banco vazio — guarde perguntas no editor para reutilizar depois',
        'qb.addSelected': 'Adicionar seleccionadas', 'cp.askBot': 'Perguntar ao CarsaiBot',
        'gm.myStreak': 'Streak (dias seguidos)', 'gm.streakTitle': 'Sequência de estudo',
        'gm.streakSub': 'Complete lições e quizzes todos os dias — bónus nos marcos de 3, 7, 14 e 30 dias.',
        'gm.streakCurrent': 'actual', 'gm.streakLongest': 'recorde', 'gm.actStreak': 'Bónus de constância',
        'ad.gamStreaks': 'Streaks activos · melhor',
    },
    'en': {
        'qb.import': 'Import from question bank', 'qb.title': 'Question bank',
        'qb.saveToBank': 'Save to bank', 'qb.saved': 'Question saved to the bank',
        'qb.needText': 'Write the question text before saving to the bank',
        'qb.added': 'Questions added to the quiz', 'qb.search': 'Search question…',
        'qb.allLevels': 'All difficulties', 'qb.easy': 'Easy', 'qb.medium': 'Medium', 'qb.hard': 'Hard',
        'qb.empty': 'Bank is empty — save questions in the editor to reuse them later',
        'qb.addSelected': 'Add selected', 'cp.askBot': 'Ask CarsaiBot',
        'gm.myStreak': 'Streak (days in a row)', 'gm.streakTitle': 'Study streak',
        'gm.streakSub': 'Complete lessons and quizzes every day — bonuses at the 3, 7, 14 and 30-day milestones.',
        'gm.streakCurrent': 'current', 'gm.streakLongest': 'best', 'gm.actStreak': 'Streak bonus',
        'ad.gamStreaks': 'Active streaks · best',
    },
    'es': {
        'qb.import': 'Importar del banco de preguntas', 'qb.title': 'Banco de preguntas',
        'qb.saveToBank': 'Guardar en el banco', 'qb.saved': 'Pregunta guardada en el banco',
        'qb.needText': 'Escribe el texto de la pregunta antes de guardarla',
        'qb.added': 'Preguntas añadidas al quiz', 'qb.search': 'Buscar pregunta…',
        'qb.allLevels': 'Todas las dificultades', 'qb.easy': 'Fácil', 'qb.medium': 'Media', 'qb.hard': 'Difícil',
        'qb.empty': 'Banco vacío — guarda preguntas en el editor para reutilizarlas',
        'qb.addSelected': 'Añadir seleccionadas', 'cp.askBot': 'Preguntar a CarsaiBot',
        'gm.myStreak': 'Racha (días seguidos)', 'gm.streakTitle': 'Racha de estudio',
        'gm.streakSub': 'Completa lecciones y quizzes cada día — bonos en los hitos de 3, 7, 14 y 30 días.',
        'gm.streakCurrent': 'actual', 'gm.streakLongest': 'récord', 'gm.actStreak': 'Bono de constancia',
        'ad.gamStreaks': 'Rachas activas · mejor',
    },
    'fr': {
        'qb.import': 'Importer depuis la banque de questions', 'qb.title': 'Banque de questions',
        'qb.saveToBank': 'Enregistrer dans la banque', 'qb.saved': 'Question enregistrée dans la banque',
        'qb.needText': 'Rédigez le texte de la question avant de l’enregistrer',
        'qb.added': 'Questions ajoutées au quiz', 'qb.search': 'Rechercher une question…',
        'qb.allLevels': 'Toutes les difficultés', 'qb.easy': 'Facile', 'qb.medium': 'Moyen', 'qb.hard': 'Difficile',
        'qb.empty': 'Banque vide — enregistrez des questions dans l’éditeur pour les réutiliser',
        'qb.addSelected': 'Ajouter la sélection', 'cp.askBot': 'Demander à CarsaiBot',
        'gm.myStreak': 'Série (jours consécutifs)', 'gm.streakTitle': 'Série d’apprentissage',
        'gm.streakSub': 'Terminez des leçons et des quiz chaque jour — bonus aux paliers de 3, 7, 14 et 30 jours.',
        'gm.streakCurrent': 'actuelle', 'gm.streakLongest': 'record', 'gm.actStreak': 'Bonus de série',
        'ad.gamStreaks': 'Séries actives · record',
    },
    'de': {
        'qb.import': 'Aus Fragenpool importieren', 'qb.title': 'Fragenpool',
        'qb.saveToBank': 'Im Pool speichern', 'qb.saved': 'Frage im Pool gespeichert',
        'qb.needText': 'Bitte Fragetext eingeben, bevor im Pool gespeichert wird',
        'qb.added': 'Fragen zum Quiz hinzugefügt', 'qb.search': 'Frage suchen…',
        'qb.allLevels': 'Alle Schwierigkeiten', 'qb.easy': 'Leicht', 'qb.medium': 'Mittel', 'qb.hard': 'Schwer',
        'qb.empty': 'Pool ist leer — speichere Fragen im Editor, um sie wiederzuverwenden',
        'qb.addSelected': 'Auswahl hinzufügen', 'cp.askBot': 'CarsaiBot fragen',
        'gm.myStreak': 'Serie (Tage in Folge)', 'gm.streakTitle': 'Lernserie',
        'gm.streakSub': 'Schließe täglich Lektionen und Quiz ab — Boni bei 3, 7, 14 und 30 Tagen.',
        'gm.streakCurrent': 'aktuell', 'gm.streakLongest': 'Rekord', 'gm.actStreak': 'Serien-Bonus',
        'ad.gamStreaks': 'Aktive Serien · Rekord',
    },
    'ar': {
        'qb.import': 'استيراد من بنك الأسئلة', 'qb.title': 'بنك الأسئلة',
        'qb.saveToBank': 'حفظ في البنك', 'qb.saved': 'تم حفظ السؤال في البنك',
        'qb.needText': 'اكتب نص السؤال قبل الحفظ في البنك',
        'qb.added': 'تمت إضافة الأسئلة إلى الاختبار', 'qb.search': 'البحث عن سؤال…',
        'qb.allLevels': 'كل المستويات', 'qb.easy': 'سهل', 'qb.medium': 'متوسط', 'qb.hard': 'صعب',
        'qb.empty': 'البنك فارغ — احفظ الأسئلة في المحرر لإعادة استخدامها',
        'qb.addSelected': 'إضافة المحدد', 'cp.askBot': 'اسأل CarsaiBot',
        'gm.myStreak': 'سلسلة (أيام متتالية)', 'gm.streakTitle': 'سلسلة الدراسة',
        'gm.streakSub': 'أكمل الدروس والاختبارات كل يوم — مكافآت عند 3 و7 و14 و30 يوماً.',
        'gm.streakCurrent': 'الحالية', 'gm.streakLongest': 'الأفضل', 'gm.actStreak': 'مكافأة الثبات',
        'ad.gamStreaks': 'السلاسل النشطة · الأفضل',
    },
    'sw': {
        'qb.import': 'Ingiza kutoka benki ya maswali', 'qb.title': 'Benki ya maswali',
        'qb.saveToBank': 'Hifadhi kwenye benki', 'qb.saved': 'Swali limehifadhiwa kwenye benki',
        'qb.needText': 'Andika swali kabla ya kuhifadhi kwenye benki',
        'qb.added': 'Maswali yameongezwa kwenye jaribio', 'qb.search': 'Tafuta swali…',
        'qb.allLevels': 'Viweli vyote', 'qb.easy': 'Rahisi', 'qb.medium': 'Wastani', 'qb.hard': 'Gumu',
        'qb.empty': 'Benki ni tupu — hifadhi maswali kwenye kihariri ili kuyatumia tena',
        'qb.addSelected': 'Ongeza vilivyochaguliwa', 'cp.askBot': 'Uliza CarsaiBot',
        'gm.myStreak': 'Mfululizo (siku mfululizo)', 'gm.streakTitle': 'Mfululizo wa kusoma',
        'gm.streakSub': 'Kamilisha somo na jaribio kila siku — zawadi kwa siku 3, 7, 14 na 30.',
        'gm.streakCurrent': 'sasa', 'gm.streakLongest': 'rekodi', 'gm.actStreak': 'Zawadi ya uthabiti',
        'ad.gamStreaks': 'Mfululizo hai · rekodi',
    },
    'zh': {
        'qb.import': '从题库导入', 'qb.title': '题库',
        'qb.saveToBank': '保存到题库', 'qb.saved': '题目已保存到题库',
        'qb.needText': '请先填写题目内容再保存到题库',
        'qb.added': '题目已添加到测验', 'qb.search': '搜索题目…',
        'qb.allLevels': '所有难度', 'qb.easy': '简单', 'qb.medium': '中等', 'qb.hard': '困难',
        'qb.empty': '题库为空 — 在编辑器中保存题目以便日后复用',
        'qb.addSelected': '添加所选题目', 'cp.askBot': '询问 CarsaiBot',
        'gm.myStreak': '连续学习天数', 'gm.streakTitle': '学习连续记录',
        'gm.streakSub': '每天完成课程和测验 — 在第 3、7、14 和 30 天获得奖励。',
        'gm.streakCurrent': '当前', 'gm.streakLongest': '最高', 'gm.actStreak': '连续学习奖励',
        'ad.gamStreaks': '活跃连续 · 最高',
    },
}

# âncora única por idioma (linha gm.antiCheat de cada bloco)
ANCHORS = [
    ('src/lib/i18n/dicts-1.ts', 'pt', "'gm.antiCheat': 'Os pontos são atribuídos"),
    ('src/lib/i18n/dicts-1.ts', 'en', "'gm.antiCheat': 'Points are awarded automatically"),
    ('src/lib/i18n/dicts-1.ts', 'es', "'gm.antiCheat': 'Los puntos se otorgan"),
    ('src/lib/i18n/dicts-2.ts', 'fr', "'gm.antiCheat': 'Les points sont attribués"),
    ('src/lib/i18n/dicts-2.ts', 'de', "'gm.antiCheat': 'Punkte werden automatisch"),
    ('src/lib/i18n/dicts-2.ts', 'ar', "'gm.antiCheat': 'تُمنح النقاط"),
    ('src/lib/i18n/dicts-3.ts', 'sw', "'gm.antiCheat': 'Pointi hutolewa"),
    ('src/lib/i18n/dicts-3.ts', 'zh', "'gm.antiCheat': '积分由系统自动发放"),
]

def block(lang):
    return ',\n'.join(f"  '{k}': {json_str(T[lang][k])}" for k in KEYS)

def json_str(s):
    return "'" + s.replace("\\", "\\\\").replace("'", "\\'") + "'"

def main():
    counts = {}
    for path, lang, anchor in ANCHORS:
        with io.open(path, encoding='utf-8') as f:
            lines = f.readlines()
        out = []
        inserted = False
        for line in lines:
            out.append(line)
            if anchor in line:
                out.append(block(lang) + ',\n')
                inserted = True
        if not inserted:
            raise SystemExit(f'Âncora não encontrada: {lang} em {path}')
        with io.open(path, 'w', encoding='utf-8') as f:
            f.writelines(out)
        counts[lang] = len(KEYS)
        print(f'{lang}: +{len(KEYS)} chaves em {path}')
    print('OK', counts)

if __name__ == '__main__':
    main()
