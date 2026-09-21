#!/usr/bin/env python3
# v2.30 — substitui o ProfilePage partilhado por páginas de perfil POR ÁREA:
#  * ProfilePage = router por role (admin → AdminProfile, instructor → InstructorProfile, resto → StudentProfile)
#  * StudentProfile: pontos, cursos inscritos/progresso, certificados, cosméticos, colecções
#  * AdminProfile: plataforma em números + atalhos de ferramentas + segurança (MFA)
import io, sys

PATH = 'src/components/views/admin.tsx'
src = open(PATH, encoding='utf-8').read()

START = '// ─── Perfil ──────────────────────────────────────────────\nexport function ProfilePage() {'
# localiza o início real (o cabeçalho pode variar — usa a função como âncora)
start = src.find('export function ProfilePage() {')
assert start > 0, 'ProfilePage não encontrada'
# recua até ao início da linha de comentário imediatamente anterior (se houver)
line_start = src.rfind('\n', 0, start) + 1
END = '// ─── Depoimentos (moderação) ─────────────────────────────────'
end = src.find(END, start)
assert end > 0, 'marcador Depoimentos não encontrado'

NEW = '''// ─── Perfil POR ÁREA (v2.30) ─────────────────────────────────
// Pedido: "A página de perfil é igual em todas as áreas — deveriam ser
// diferentes, com funcionalidades diferentes, dependendo de cada área."
export function ProfilePage() {
  const { profile } = useApp()
  if (!profile) return <Loading />
  if (profile.role === 'admin') return <AdminProfile />
  if (profile.role === 'instructor') return <InstructorProfile />
  return <StudentProfile />
}

// ESTUDANTE: pontos, cursos inscritos (progresso/concluídos), certificados,
// cosméticos equipáveis e colecções
function StudentProfile() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const core = useProfileCore()
  const [courses, setCourses] = useState<(Enrollment & { course_title?: string; thumbnail_base64?: string | null })[] | null>(null)

  useEffect(() => {
    api.view<{ courses: (Enrollment & { course_title?: string; thumbnail_base64?: string | null })[] }>('student_dashboard')
      .then((r) => setCourses(r.data?.courses || [])).catch(() => setCourses([]))
  }, [])

  if (!core) return <Loading />
  const enrolledCount = courses?.length ?? 0
  const completedCount = courses?.filter((c) => c.is_completed).length ?? 0

  return (
    <div className="max-w-4xl mx-auto space-y-6" data-testid="profile-page">
      <h1 className="text-2xl font-bold">{t('n.profile')}</h1>

      <ProfileIdentityCard core={core} stats={<>
        <StatCard icon={Star} label={t('gm.myPoints')} value={core.points ?? '—'} tone="amber" />
        <StatCard icon={BookOpen} label={t('st.enrolled')} value={enrolledCount} tone="primary" />
        <StatCard icon={CheckCircle2} label={t('st.completed')} value={completedCount} tone="green" />
        <StatCard icon={Award} label={t('st.certs')} value={core.certs?.length ?? 0} tone="violet" />
        <StatCard icon={ShoppingBag} label={t('pf.cosmetics')} value={core.mine?.items?.length ?? 0} tone="amber" />
      </>} />

      {/* cursos inscritos — em progresso e concluídos */}
      <section data-testid="profile-courses">
        <h2 className="font-semibold text-lg mb-3 flex items-center gap-2"><BookOpen className="w-5 h-5 text-primary" /> {t('n.myCourses')}</h2>
        {courses === null ? <Loading /> : courses.length === 0 ? <Empty icon={BookOpen} title={t('pf.noCourses')} action={<Button onClick={() => navigate('courses')}>{t('live.browseCourses')}</Button>} /> : (
          <div className="space-y-2.5">
            {courses.map((e) => (
              <Card key={e.id} className="py-0">
                <CardContent className="p-3.5 flex flex-wrap items-center gap-3">
                  <div className="w-16 h-11 rounded-lg overflow-hidden bg-secondary shrink-0">
                    {e.thumbnail_base64 ? <img src={e.thumbnail_base64} alt={e.course_title || ''} className="w-full h-full object-cover" /> : null}
                  </div>
                  <div className="flex-1 min-w-40">
                    <p className="text-sm font-medium line-clamp-1">{e.course_title || '—'}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Progress value={e.progress} className="flex-1 h-1.5" />
                      <span className="text-xs font-semibold tabular-nums">{e.progress}%</span>
                    </div>
                  </div>
                  {e.is_completed
                    ? <Badge className="bg-emerald-600 shrink-0"><CheckCircle2 className="w-3 h-3 mr-1" /> {t('st.completed')}</Badge>
                    : <Badge variant="outline" className="text-orange-600 border-orange-500/40 shrink-0">{t('pf.inProgress')}</Badge>}
                  <Button size="sm" variant="outline" className="shrink-0" onClick={() => navigate('student/learn', { course: e.course_id })}>
                    {e.is_completed ? t('co.viewCourse') : t('st.sugContinue')} <PlayCircle className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <MyCosmeticsSection core={core} shopHref="student/shop" />
      <CollectionsSection certs={core.certs} badges={core.badges} empty={!(core.certs?.length) && core.badges.length === 0 && completedCount === 0} />
      <ProfileEditCard core={core} />
    </div>
  )
}

// ADMINISTRADOR: a plataforma em números + atalhos para as ferramentas + segurança
function AdminProfile() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const core = useProfileCore()
  const [data, setData] = useState<{
    total_users: number; published_courses: number; total_enrollments: number
    total_revenue: number; pending_payments: number; open_tickets: number
  } | null>(null)

  useEffect(() => {
    api.view<{ total_users: number; published_courses: number; total_enrollments: number; total_revenue: number; pending_payments: number; open_tickets: number }>('admin_dashboard')
      .then((r) => setData(r.data ?? null)).catch(() => setData(null))
  }, [])

  if (!core) return <Loading />
  const tools = [
    { path: 'admin/users', icon: Users, label: t('n.users') },
    { path: 'admin/courses', icon: BookOpen, label: t('n.coursesMgmt') },
    { path: 'admin/payments', icon: Wallet, label: t('n.payments') },
    { path: 'admin/coupons', icon: Coins, label: t('n.coupons') },
    { path: 'admin/notifications', icon: Bell, label: t('n.notifications') },
    { path: 'admin/chatbot', icon: Bot, label: t('ad.chatbotLog') },
    { path: 'admin/database', icon: Database, label: t('n.database') },
    { path: 'admin/logs', icon: ScrollText, label: t('n.logs') },
    { path: 'admin/settings', icon: Settings, label: t('n.settings') },
  ]

  return (
    <div className="max-w-4xl mx-auto space-y-6" data-testid="profile-page">
      <h1 className="text-2xl font-bold">{t('n.profile')}</h1>

      <ProfileIdentityCard core={core} stats={<>
        <StatCard icon={Star} label={t('gm.myPoints')} value={core.points ?? '—'} tone="amber" />
        <StatCard icon={Users} label={t('ad.totalUsers')} value={data?.total_users ?? '—'} />
        <StatCard icon={BookOpen} label={t('ad.totalCourses')} value={data?.published_courses ?? '—'} tone="violet" />
        <StatCard icon={Wallet} label={t('ad.totalRevenue')} value={data ? fmtMoney(data.total_revenue) : '—'} tone="green" />
        <StatCard icon={LifeBuoy} label={t('ad.openTickets')} value={data?.open_tickets ?? '—'} tone="amber" />
      </>} />

      {/* ferramentas de administração — atalhos directos */}
      <section data-testid="profile-admin-tools">
        <h2 className="font-semibold text-lg mb-3 flex items-center gap-2"><Settings className="w-5 h-5 text-primary" /> {t('pf.adminTools')}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {tools.map((tl) => (
            <button key={tl.path} onClick={() => navigate(tl.path)} className="flex items-center gap-2.5 rounded-xl border bg-card px-3.5 py-3 text-sm font-medium hover:bg-secondary/50 transition-colors text-start">
              <tl.icon className="w-4 h-4 text-muted-foreground shrink-0" /> <span className="truncate">{tl.label}</span>
            </button>
          ))}
        </div>
        <Card className="py-0 mt-3"><CardContent className="p-4 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-sm font-semibold">{t('pf.security')}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{t('pf.mfaHint')}</p>
            <Button size="sm" variant="outline" className="mt-2" onClick={() => navigate('admin/settings')}>{t('n.settings')}</Button>
          </div>
        </CardContent></Card>
      </section>

      <MyCosmeticsSection core={core} shopHref="student/shop" />
      <CollectionsSection certs={core.certs} badges={core.badges} />
      <ProfileEditCard core={core} />
    </div>
  )
}

'''

src = src[:line_start] + NEW + src[end:]
open(PATH, 'w', encoding='utf-8').write(src)
print('ProfilePage substituída por router + StudentProfile + AdminProfile')
