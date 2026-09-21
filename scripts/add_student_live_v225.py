#!/usr/bin/env python3
# v2.25 — student.tsx: página "Ao vivo" do estudante
P = 'src/components/views/student.tsx'
src = open(P).read()
orig = len(src)

COMP = r'''

// ─── v2.25: Ao vivo — aulas ao vivo dos cursos inscritos ───
type StudentLiveRow = { id: string; course_id: string; course_title: string; title: string; scheduled_at: string | null; live_url: string | null; duration: number; state: string }

export function StudentLive() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [rows, setRows] = useState<StudentLiveRow[] | null>(null)
  const [nowTs, setNowTs] = useState(() => Date.now())

  useEffect(() => {
    api.view<StudentLiveRow[]>('student_live').then((r) => setRows(r.data)).catch(() => setRows([]))
    const iv = setInterval(() => setNowTs(Date.now()), 30_000)
    return () => clearInterval(iv)
  }, [])

  if (!rows) return <Loading />
  const pad2 = (n: number) => String(n).padStart(2, '0')
  const liveWindow = (r: StudentLiveRow) => Math.max(15, r.duration || 60) * 60000
  const ongoing = rows.filter((r) => { const at = r.scheduled_at ? new Date(r.scheduled_at).getTime() : 0; return at > 0 && nowTs >= at && nowTs <= at + liveWindow(r) })
  const upcoming = rows.filter((r) => { const at = r.scheduled_at ? new Date(r.scheduled_at).getTime() : 0; return at > nowTs })

  const goLesson = (r: StudentLiveRow) => navigate('student/learn', { course: r.course_id, l: r.id })

  const card = (r: StudentLiveRow, isOngoing: boolean) => {
    const at = r.scheduled_at ? new Date(r.scheduled_at).getTime() : 0
    const calDates = at ? `${new Date(at).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}/${new Date(at + liveWindow(r)).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}` : ''
    const calUrl = at ? `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${r.course_title} — ${r.title}`)}&dates=${calDates}&details=${encodeURIComponent(r.live_url || '')}` : ''
    let countdown = ''
    if (!isOngoing && at) {
      const ms = at - nowTs
      const mins = Math.floor(ms / 60000), days = Math.floor(mins / 1440), hours = Math.floor((mins % 1440) / 60)
      countdown = days > 0 ? `${days}d ${hours}h ${pad2(mins % 60)}m` : hours > 0 ? `${hours}h ${pad2(mins % 60)}m` : `${mins}m`
    }
    return (
      <Card key={r.id} className={`py-0 ${isOngoing ? 'border-rose-500/40 bg-rose-500/5' : ''}`}>
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <Badge className={isOngoing ? 'bg-rose-500/10 text-rose-600 border-rose-500/30' : 'bg-orange-500/10 text-orange-600 border-orange-500/30'}>
              <Radio className="w-3 h-3 mr-1" />{t('lty.live')}
            </Badge>
            <div className="flex-1 min-w-40">
              <p className="font-semibold">{r.title}</p>
              <p className="text-xs text-muted-foreground truncate">{r.course_title} · {fmtDateTime(r.scheduled_at)}</p>
            </div>
          </div>
          {isOngoing ? (
            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-rose-600 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse inline-block" /> {t('live.inProgress')}</p>
              <div className="flex flex-wrap gap-2">
                {r.live_url && <Button size="sm" onClick={() => window.open(r.live_url as string, '_blank', 'noopener')} data-testid={`join-live-${r.id}`}>{t('live.join')}</Button>}
                <Button size="sm" variant="outline" onClick={() => goLesson(r)}>{t('live.goRoom')}</Button>
              </div>
              {!r.live_url && <p className="text-xs text-muted-foreground">{t('live.noUrl')}</p>}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <p className="text-xs text-muted-foreground">{t('live.startsIn')}</p>
                <p className="text-xl font-bold tabular-nums" dir="ltr">{countdown}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 ml-auto">
                <Button size="sm" variant="outline" onClick={() => goLesson(r)}>{t('live.goRoom')}</Button>
                {calUrl && <a href={calUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-orange-600 hover:underline"><CalendarClock className="w-3.5 h-3.5" /> {t('live.calendar')}</a>}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6" data-testid="student-live">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Radio className="w-6 h-6 text-rose-500" /> {t('n.live')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('live.studentHint')}</p>
      </div>
      {rows.length === 0 ? (
        <Empty icon={Radio} title={t('live.emptyStudent')}
          action={<Button onClick={() => navigate('courses')}>{t('live.browseCourses')}</Button>} />
      ) : (
        <>
          {ongoing.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase">{t('live.inProgress')}</h2>
              {ongoing.map((r) => card(r, true))}
            </div>
          )}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase">{t('live.upcomingTitle')} ({upcoming.length})</h2>
            {upcoming.length === 0 && <p className="text-sm text-muted-foreground">{t('live.noneUpcoming')}</p>}
            {upcoming.map((r) => card(r, false))}
          </div>
        </>
      )}
    </div>
  )
}
'''

src = src.rstrip() + '\n' + COMP
open(P, 'w').write(src)
chk = open(P).read()
assert 'export function StudentLive' in chk
print(f'OK: {orig} -> {len(chk)} chars')
