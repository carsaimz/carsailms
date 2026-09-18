# -*- coding: utf-8 -*-
# v2.10 — desafios semanais (ch.*), painel CarsaiBot (ad.cb*), player (st.speed),
#         load more (co.loadMore), label de desafio (gm.actChallenge) × 8 idiomas
import io, re

# chave → tradução por idioma (lista de pares (chave, valor))
DATA = {
    'PT': [
        ('ch.title', 'Desafios da semana'), ('ch.resets', 'Renova em {0}'),
        ('ch.lessons3', 'Completa 3 lições esta semana'), ('ch.lessons5', 'Completa 5 lições esta semana'),
        ('ch.quizzes2', 'Responde 2 quizzes esta semana'), ('ch.claimed', 'Bónus recebido ✓'),
        ('ch.done', 'Concluído — bónus a caminho!'), ('ch.inProgress', 'Em progresso'),
        ('ad.cbTitle', 'Conversas do CarsaiBot'), ('ad.cbSub', 'Perguntas reais dos utilizadores — use-as para criar novos conteúdos'),
        ('ad.cbTotal', 'Total registadas'), ('ad.cbToday', 'Hoje'), ('ad.cbWeek', 'Últimos 7 dias'),
        ('ad.cbUnanswered', 'Sem resposta'), ('ad.cbSearch', 'Pesquisar conversas…'),
        ('ad.cbGuest', 'Visitante'), ('ad.cbNoReply', 'sem resposta'), ('ad.cbConversation', 'Conversa'),
        ('ad.cbQuestion', 'Pergunta'), ('ad.cbReply', 'Resposta'),
        ('st.speed', 'Velocidade'), ('co.loadMore', 'Carregar mais'), ('gm.actChallenge', 'Desafio concluído'),
    ],
    'EN': [
        ('ch.title', 'Weekly challenges'), ('ch.resets', 'Resets on {0}'),
        ('ch.lessons3', 'Complete 3 lessons this week'), ('ch.lessons5', 'Complete 5 lessons this week'),
        ('ch.quizzes2', 'Answer 2 quizzes this week'), ('ch.claimed', 'Bonus received ✓'),
        ('ch.done', 'Completed — bonus on the way!'), ('ch.inProgress', 'In progress'),
        ('ad.cbTitle', 'CarsaiBot conversations'), ('ad.cbSub', 'Real user questions — use them to create new content'),
        ('ad.cbTotal', 'Total logged'), ('ad.cbToday', 'Today'), ('ad.cbWeek', 'Last 7 days'),
        ('ad.cbUnanswered', 'Unanswered'), ('ad.cbSearch', 'Search conversations…'),
        ('ad.cbGuest', 'Visitor'), ('ad.cbNoReply', 'no reply'), ('ad.cbConversation', 'Conversation'),
        ('ad.cbQuestion', 'Question'), ('ad.cbReply', 'Reply'),
        ('st.speed', 'Speed'), ('co.loadMore', 'Load more'), ('gm.actChallenge', 'Challenge completed'),
    ],
    'ES': [
        ('ch.title', 'Desafíos de la semana'), ('ch.resets', 'Se renueva el {0}'),
        ('ch.lessons3', 'Completa 3 lecciones esta semana'), ('ch.lessons5', 'Completa 5 lecciones esta semana'),
        ('ch.quizzes2', 'Responde 2 quizzes esta semana'), ('ch.claimed', 'Bono recibido ✓'),
        ('ch.done', '¡Completado — bono en camino!'), ('ch.inProgress', 'En progreso'),
        ('ad.cbTitle', 'Conversaciones del CarsaiBot'), ('ad.cbSub', 'Preguntas reales de los usuarios — úsalas para crear nuevos contenidos'),
        ('ad.cbTotal', 'Total registradas'), ('ad.cbToday', 'Hoy'), ('ad.cbWeek', 'Últimos 7 días'),
        ('ad.cbUnanswered', 'Sin respuesta'), ('ad.cbSearch', 'Buscar conversaciones…'),
        ('ad.cbGuest', 'Visitante'), ('ad.cbNoReply', 'sin respuesta'), ('ad.cbConversation', 'Conversación'),
        ('ad.cbQuestion', 'Pregunta'), ('ad.cbReply', 'Respuesta'),
        ('st.speed', 'Velocidad'), ('co.loadMore', 'Cargar más'), ('gm.actChallenge', 'Desafío completado'),
    ],
    'FR': [
        ('ch.title', 'Défis de la semaine'), ('ch.resets', 'Renouvelé le {0}'),
        ('ch.lessons3', 'Terminez 3 leçons cette semaine'), ('ch.lessons5', 'Terminez 5 leçons cette semaine'),
        ('ch.quizzes2', 'Répondez à 2 quiz cette semaine'), ('ch.claimed', 'Bonus reçu ✓'),
        ('ch.done', 'Terminé — bonus en route !'), ('ch.inProgress', 'En cours'),
        ('ad.cbTitle', 'Conversations du CarsaiBot'), ('ad.cbSub', 'Questions réelles des utilisateurs — utilisez-les pour créer de nouveaux contenus'),
        ('ad.cbTotal', 'Total enregistré'), ('ad.cbToday', "Aujourd'hui"), ('ad.cbWeek', '7 derniers jours'),
        ('ad.cbUnanswered', 'Sans réponse'), ('ad.cbSearch', 'Rechercher des conversations…'),
        ('ad.cbGuest', 'Visiteur'), ('ad.cbNoReply', 'sans réponse'), ('ad.cbConversation', 'Conversation'),
        ('ad.cbQuestion', 'Question'), ('ad.cbReply', 'Réponse'),
        ('st.speed', 'Vitesse'), ('co.loadMore', 'Charger plus'), ('gm.actChallenge', 'Défi terminé'),
    ],
    'DE': [
        ('ch.title', 'Wochen Challenges'), ('ch.resets', 'Zurückgesetzt am {0}'),
        ('ch.lessons3', 'Schließe diese Woche 3 Lektionen ab'), ('ch.lessons5', 'Schließe diese Woche 5 Lektionen ab'),
        ('ch.quizzes2', 'Beantworte diese Woche 2 Quizze'), ('ch.claimed', 'Bonus erhalten ✓'),
        ('ch.done', 'Abgeschlossen — Bonus unterwegs!'), ('ch.inProgress', 'In Arbeit'),
        ('ad.cbTitle', 'CarsaiBot-Konversationen'), ('ad.cbSub', 'Echte Nutzerfragen — nutze sie für neue Inhalte'),
        ('ad.cbTotal', 'Gesamt protokolliert'), ('ad.cbToday', 'Heute'), ('ad.cbWeek', 'Letzte 7 Tage'),
        ('ad.cbUnanswered', 'Ohne Antwort'), ('ad.cbSearch', 'Konversationen suchen…'),
        ('ad.cbGuest', 'Besucher'), ('ad.cbNoReply', 'keine Antwort'), ('ad.cbConversation', 'Konversation'),
        ('ad.cbQuestion', 'Frage'), ('ad.cbReply', 'Antwort'),
        ('st.speed', 'Geschwindigkeit'), ('co.loadMore', 'Mehr laden'), ('gm.actChallenge', 'Challenge abgeschlossen'),
    ],
    'AR': [
        ('ch.title', 'تحديات الأسبوع'), ('ch.resets', 'يتجدد في {0}'),
        ('ch.lessons3', 'أكمل 3 دروس هذا الأسبوع'), ('ch.lessons5', 'أكمل 5 دروس هذا الأسبوع'),
        ('ch.quizzes2', 'أجب عن اختبارين هذا الأسبوع'), ('ch.claimed', 'تم استلام المكافأة ✓'),
        ('ch.done', 'مكتمل — المكافأة في الطريق!'), ('ch.inProgress', 'قيد التقدم'),
        ('ad.cbTitle', 'محادثات CarsaiBot'), ('ad.cbSub', 'أسئلة حقيقية من المستخدمين — استخدمها لإنشاء محتوى جديد'),
        ('ad.cbTotal', 'الإجمالي المسجل'), ('ad.cbToday', 'اليوم'), ('ad.cbWeek', 'آخر 7 أيام'),
        ('ad.cbUnanswered', 'بدون رد'), ('ad.cbSearch', 'البحث في المحادثات…'),
        ('ad.cbGuest', 'زائر'), ('ad.cbNoReply', 'بدون رد'), ('ad.cbConversation', 'محادثة'),
        ('ad.cbQuestion', 'السؤال'), ('ad.cbReply', 'الرد'),
        ('st.speed', 'السرعة'), ('co.loadMore', 'تحميل المزيد'), ('gm.actChallenge', 'اكتمل التحدي'),
    ],
    'SW': [
        ('ch.title', 'Changamoto za wiki'), ('ch.resets', 'Inabadilika {0}'),
        ('ch.lessons3', 'Kamilisha somo 3 wiki hii'), ('ch.lessons5', 'Kamilisha somo 5 wiki hii'),
        ('ch.quizzes2', 'Jibu majaribio 2 wiki hii'), ('ch.claimed', 'Ziada imepokelewa ✓'),
        ('ch.done', 'Imekamilika — ziada inakuja!'), ('ch.inProgress', 'Inaendelea'),
        ('ad.cbTitle', 'Mazungumzo ya CarsaiBot'), ('ad.cbSub', 'Maswali halisi ya watumiaji — yatumie kuunda maudhui mapya'),
        ('ad.cbTotal', 'Jumla iliyorekodiwa'), ('ad.cbToday', 'Leo'), ('ad.cbWeek', 'Siku 7 zilizopita'),
        ('ad.cbUnanswered', 'Haijajibiwa'), ('ad.cbSearch', 'Tafuta mazungumzo…'),
        ('ad.cbGuest', 'Mgeni'), ('ad.cbNoReply', 'haijajibiwa'), ('ad.cbConversation', 'Mazungumzo'),
        ('ad.cbQuestion', 'Swali'), ('ad.cbReply', 'Jibu'),
        ('st.speed', 'Kasi'), ('co.loadMore', 'Pakia zaidi'), ('gm.actChallenge', 'Changamoto imekamilika'),
    ],
    'ZH': [
        ('ch.title', '每周挑战'), ('ch.resets', '{0} 重置'),
        ('ch.lessons3', '本周完成 3 节课'), ('ch.lessons5', '本周完成 5 节课'),
        ('ch.quizzes2', '本周完成 2 个测验'), ('ch.claimed', '已领取奖励 ✓'),
        ('ch.done', '已完成 — 奖励即将到账！'), ('ch.inProgress', '进行中'),
        ('ad.cbTitle', 'CarsaiBot 对话记录'), ('ad.cbSub', '用户的真实提问 — 用它们来创建新内容'),
        ('ad.cbTotal', '累计记录'), ('ad.cbToday', '今天'), ('ad.cbWeek', '最近 7 天'),
        ('ad.cbUnanswered', '未回复'), ('ad.cbSearch', '搜索对话…'),
        ('ad.cbGuest', '访客'), ('ad.cbNoReply', '未回复'), ('ad.cbConversation', '对话'),
        ('ad.cbQuestion', '提问'), ('ad.cbReply', '回复'),
        ('st.speed', '倍速'), ('co.loadMore', '加载更多'), ('gm.actChallenge', '挑战完成'),
    ],
}

# grupo → âncora dentro da secção de cada idioma
GROUPS = {
    'ch': 'gm.actStreak',
    'adcb': 'ad.gamStreaks',
    'rest': 'st.markComplete',  # st.speed, co.loadMore, gm.actChallenge
}

TARGETS = [
    ('src/lib/i18n/dicts-1.ts', ['PT', 'EN', 'ES']),
    ('src/lib/i18n/dicts-2.ts', ['FR', 'DE', 'AR']),
    ('src/lib/i18n/dicts-3.ts', ['SW', 'ZH']),
]

def lines_for(lang, group):
    out = []
    for k, v in DATA[lang]:
        grp = 'ch' if k.startswith('ch.') else ('adcb' if k.startswith('ad.cb') else 'rest')
        if grp != group:
            continue
        val = v.replace('\\', '\\\\').replace("'", "\\'")
        out.append(f"  '{k}': '{val}',")
    return '\n'.join(out)

ok = True
for path, langs in TARGETS:
    with io.open(path, 'r', encoding='utf-8') as f:
        src = f.read()
    for lang in langs:
        m = re.search(r'export const %s: Dict = \{' % lang, src)
        if not m:
            print(f'ERRO: secção {lang} não encontrada em {path}'); ok = False; continue
        sec_start = m.end()
        nxt = src.find('export const', sec_start + 5)
        sec_end = nxt if nxt > 0 else len(src)
        section = src[sec_start:sec_end]
        for group, anchor_key in GROUPS.items():
            a = section.find(f"'{anchor_key}':")
            if a < 0:
                print(f'ERRO: âncora {anchor_key} não encontrada em {path} ({lang})'); ok = False; continue
            j = section.find('\n', a)
            insert = '\n' + lines_for(lang, group)
            section = section[:j] + insert + section[j:]
        src = src[:sec_start] + section + src[sec_end:]
    with io.open(path, 'w', encoding='utf-8') as f:
        f.write(src)
    print(f'{path}: chaves inseridas para {", ".join(langs)}')

print('Concluído.' if ok else 'COM ERROS')
