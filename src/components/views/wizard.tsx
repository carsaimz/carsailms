// Carsai Academy — Wizard de instalação (primeira configuração)
// Ordem: 1) Vercel (token) → 2) Supabase (com sync automático das env vars) → 3) Admin → 4) Site → 5) Firebase
'use client'
import React, { useEffect, useState } from 'react'
import {
  Database, ShieldCheck, Sparkles, Rocket, CheckCircle2, Loader2, ArrowRight,
  ArrowLeft, Flame, ClipboardCheck, RefreshCw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api } from '@/lib/client'
import { APP_VERSION } from '@/lib/version'
import { cn } from '@/lib/utils'

export function WizardPage() {
  const { t } = useI18n()
  const { navigate, loadSettings } = useApp()
  const [step, setStep] = useState(0)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  // Vercel — passo 1 (token usado para sincronizar as env vars automaticamente)
  const [vc, setVc] = useState({ token: '', project: 'carsailms', repo: 'carsaimz/carsailms', team: '' })
  const [vcStatus, setVcStatus] = useState('')
  const [vcUser, setVcUser] = useState('')
  // Supabase
  const [sb, setSb] = useState({ url: '', anon: '', service: '', dbUrl: '' })
  const [schemaOk, setSchemaOk] = useState(false)
  const [envSynced, setEnvSynced] = useState(false)
  // v2.25: credenciais vindas do ambiente (.env local / Vercel) — sem repetir sempre
  // v3.0.0: + proveniência («oficial» integração Supabase↔Vercel / «manual»)
  const [envInfo, setEnvInfo] = useState<{
    supabaseUrl?: string | null; anonKey?: string | null; serviceConfigured?: boolean
    dbUrlConfigured?: boolean; accessTokenConfigured?: boolean; projectRef?: string | null
    integrationPostgres?: boolean
    sources?: { url?: string; publishableKey?: string; secretKey?: string; dbUrl?: string }
  } | null>(null)
  const [schemaMsg, setSchemaMsg] = useState('')
  // Admin
  const [admin, setAdmin] = useState({ name: '', email: '', password: '' })
  // Site
  const [site, setSite] = useState({ site_name: 'Carsai Academy', site_tagline: 'Aprende hoje, lidera amanhã', contact_email: 'carsaimozambique@gmail.com', contact_phone: '+258 84 000 0000' })
  // Firebase
  const [fb, setFb] = useState({ apiKey: '', projectId: '', senderId: '', appId: '' })

  useEffect(() => {
    fetch('/api/installer').then((r) => r.json()).then((j: {
      supabaseConfigured?: boolean
      env?: { supabaseUrl?: string | null; anonKey?: string | null; serviceConfigured?: boolean; dbUrlConfigured?: boolean; accessTokenConfigured?: boolean; projectRef?: string | null; integrationPostgres?: boolean; sources?: { url?: string; publishableKey?: string; secretKey?: string; dbUrl?: string } }
    }) => {
      if (j.env) {
        setEnvInfo(j.env)
        // v2.25: preenche automaticamente a partir do ambiente (URL/anon são públicos)
        setSb((s) => ({ ...s, url: s.url || j.env?.supabaseUrl || '', anon: s.anon || j.env?.anonKey || '' }))
      }
    }).catch(() => {})
  }, [])

  const steps = [
    { key: 'wz.vercelTitle', icon: Rocket },
    { key: 'wz.dbTitle', icon: Database },
    { key: 'wz.adminTitle', icon: ShieldCheck },
    { key: 'wz.settingsTitle', icon: Sparkles },
    { key: 'wz.firebaseTitle', icon: Flame },
  ]

  // ─── Vercel ──────────────────────────────────────────────────
  const testVercel = async () => {
    if (!vc.token) return toast.error(t('wz.vercelToken') + '?')
    setBusy(true)
    try {
      const r = await api.installer('test_vercel', { token: vc.token })
      if (r.ok) { setVcUser(String(r.user || '')); toast.success(`${t('wz.connOk')}${r.user ? ` (${r.user})` : ''}`) }
      else toast.error(String(r.error))
    } finally { setBusy(false) }
  }

  /** Envia as variáveis do Supabase (+Firebase) para a Vercel (upsert). */
  const syncVercelEnvs = async (silent = false): Promise<boolean> => {
    if (!vc.token) return false
    const envs = [
      { key: 'NEXT_PUBLIC_SUPABASE_URL', value: sb.url },
      { key: 'NEXT_PUBLIC_SUPABASE_ANON_KEY', value: sb.anon },
      { key: 'SUPABASE_SERVICE_ROLE_KEY', value: sb.service },
      ...(fb.apiKey ? [
        { key: 'NEXT_PUBLIC_FIREBASE_API_KEY', value: fb.apiKey },
        { key: 'NEXT_PUBLIC_FIREBASE_PROJECT_ID', value: fb.projectId },
        { key: 'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID', value: fb.senderId },
        { key: 'NEXT_PUBLIC_FIREBASE_APP_ID', value: fb.appId },
      ] : []),
    ].filter((e) => e.value)
    if (!envs.length) return false
    const r = await api.installer('vercel_env_sync', { token: vc.token, project_name: vc.project, team_id: vc.team || undefined, envs })
    if (r.ok) {
      setVcStatus(String(r.message))
      return true
    }
    if (!silent) toast.error(String(r.error))
    return false
  }

  // ─── Supabase ────────────────────────────────────────────────
  const testSupabase = async () => {
    // v3.0.0: campos vazios usam as credenciais do ambiente (oficiais primeiro,
    // manuais como fallback) — o servidor resolve; nada é pedido duas vezes.
    if (!sb.url && !envInfo?.supabaseUrl) return toast.error('Preencha a URL do Supabase')
    if (!sb.service && !envInfo?.serviceConfigured) return toast.error('Preencha a service key (ou configure-a no ambiente)')
    setBusy(true)
    try {
      const r = await api.installer('test_supabase', { url: sb.url || undefined, service_key: sb.service || undefined })
      if (r.ok) toast.success(String(r.message))
      else toast.error(String(r.error))
    } finally { setBusy(false) }
  }

  const importSchema = async () => {
    // v2.25: apply_schema usa o ambiente (SUPABASE_DB_URL ou Management API) quando
    // não há connection string no campo — schema sem SQL Editor, sem repetir credenciais
    const canEnv = !!(envInfo?.dbUrlConfigured || (envInfo?.accessTokenConfigured && envInfo?.projectRef))
    if (!sb.dbUrl && !canEnv) return toast.error('Preencha a string de conexão Postgres (ou defina SUPABASE_DB_URL no ambiente)')
    setBusy(true)
    try {
      const r = await api.installer('apply_schema', { db_url: sb.dbUrl || undefined, project_ref: envInfo?.projectRef || undefined })
      if (r.ok) {
        setSchemaOk(true)
        setSchemaMsg(String(r.message || ''))
        toast.success(String(r.message))
      } else toast.error(String(r.error))
    } finally { setBusy(false) }
  }

  const saveEnv = async () => {
    // v3.0.0: guarda apenas o que foi preenchido (o servidor faz MERGE no
    // .env.local — variáveis oficiais já presentes nunca são apagadas)
    const envPatch: Record<string, string> = {}
    if (sb.url) envPatch.NEXT_PUBLIC_SUPABASE_URL = sb.url
    if (sb.anon) envPatch.NEXT_PUBLIC_SUPABASE_ANON_KEY = sb.anon
    if (sb.service) { envPatch.SUPABASE_SERVICE_ROLE_KEY = sb.service; envPatch.SUPABASE_SECRET_KEY = sb.service }
    if (fb.apiKey) Object.assign(envPatch, {
      NEXT_PUBLIC_FIREBASE_API_KEY: fb.apiKey, NEXT_PUBLIC_FIREBASE_PROJECT_ID: fb.projectId,
      NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: fb.senderId, NEXT_PUBLIC_FIREBASE_APP_ID: fb.appId,
    })
    if (!Object.keys(envPatch).length) return toast.error('Nada para guardar — preencha algum campo')
    await api.installer('save_env', { envs: envPatch })
    toast.success('.env.local guardado (merge)')
  }

  /** Sai do passo Supabase: guarda .env.local e sincroniza a Vercel se houver token */
  const finishSupabaseStep = async () => {
    setBusy(true)
    try {
      // v3.0.0: patch parcial — o merge server-side preserva as variáveis oficiais
      const envPatch: Record<string, string> = {}
      if (sb.url) envPatch.NEXT_PUBLIC_SUPABASE_URL = sb.url
      if (sb.anon) envPatch.NEXT_PUBLIC_SUPABASE_ANON_KEY = sb.anon
      if (sb.service) { envPatch.SUPABASE_SERVICE_ROLE_KEY = sb.service; envPatch.SUPABASE_SECRET_KEY = sb.service }
      if (Object.keys(envPatch).length) {
        await api.installer('save_env', { envs: envPatch }).catch(() => {})
        if (vc.token) {
          const ok = await syncVercelEnvs(true)
          setEnvSynced(ok)
          if (ok) toast.success(t('wz.envSynced'))
        }
      }
      setStep(2)
    } finally { setBusy(false) }
  }

  const createAdmin = async () => {
    if (!admin.name || !admin.email || !admin.password) return toast.error(t('c.error'))
    // v3.0.0: o ambiente serve de fallback (URL/chave oficiais da integração)
    if (!sb.url && !envInfo?.supabaseUrl) {
      toast.error(t('wz.dbTitle') + ' — ' + t('wz.supabaseUrl'))
      setStep(1)
      return
    }
    setBusy(true)
    try {
      const r = await api.installer('create_admin', { url: sb.url || undefined, service_key: sb.service || undefined, ...admin })
      if (!r.ok) { toast.error(String(r.error)); return }
      toast.success(String(r.message))
      setStep(3)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const seedSettings = async (installed = true) => {
    const r = await api.installer('seed_settings', {
      url: sb.url || null, service_key: sb.service || null,
      settings: { ...site, ...(fb.apiKey ? { firebase: JSON.stringify(fb) } : {}), ...(installed ? { installed: true } : {}) },
    })
    return r.ok
  }

  const finish = async () => {
    setBusy(true)
    try {
      const ok = await seedSettings(true)
      if (!ok) throw new Error('Falha ao guardar configurações')
      await loadSettings()
      setDone(true)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  if (done) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <Card className="max-w-md w-full py-0 text-center carsai-card-glow carsai-pattern-bg" data-testid="wizard-done">
          <CardContent className="p-10">
            <div className="w-20 h-20 rounded-3xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h1 className="text-2xl font-bold mt-5">🎉 {t('wz.done')}</h1>
            <p className="text-sm text-muted-foreground mt-2">Carsai Academy — {site.site_name}</p>
            <Button className="w-full mt-6" onClick={() => navigate('home')}>{t('wz.goHome')}</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-[85vh] bg-gradient-to-br from-stone-950 via-stone-900 to-stone-950 py-10 px-4">
      <div className="max-w-xl mx-auto" data-testid="wizard">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto shadow-xl p-2.5">
            <img src="/logo.png" alt="Carsai Academy" className="h-full w-auto object-contain" />
          </div>
          <h1 className="text-2xl font-bold text-white mt-4">{t('wz.title')}</h1>
          <p className="text-stone-400 text-sm mt-1">{t('wz.sub')}</p>
        </div>

        <div className="flex items-center gap-1.5 mb-6">
          {steps.map((s, i) => (
            <div key={i} className="flex-1 flex items-center gap-1.5">
              <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0',
                i < step ? 'bg-emerald-600 text-white' : i === step ? 'bg-orange-500 text-white' : 'bg-stone-800 text-stone-500')}>
                {i < step ? '✓' : i + 1}
              </div>
              {i < steps.length - 1 && <div className={cn('h-1 flex-1 rounded', i < step ? 'bg-emerald-600' : 'bg-stone-800')} />}
            </div>
          ))}
        </div>

        <Card className="py-0 border-stone-800 bg-stone-900/80 backdrop-blur text-stone-100 carsai-card-glow">
          <CardContent className="p-6 sm:p-8">
            {/* Passo 0: Vercel (primeiro) */}
            {step === 0 && (
              <div className="space-y-4" data-testid="wizard-step-vercel">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/15 text-orange-400 flex items-center justify-center"><Rocket className="w-5 h-5" /></div>
                  <div><h2 className="font-semibold">{t('wz.vercelTitle')}</h2><p className="text-xs text-stone-400">{t('wz.vercelFirstSub')}</p></div>
                </div>
                <div><Label className="text-stone-300">{t('wz.vercelToken')}</Label>
                  <Input type="password" value={vc.token} onChange={(e) => setVc({ ...vc, token: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" data-testid="wizard-vercel-token" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label className="text-stone-300">{t('wz.projName')}</Label>
                    <Input value={vc.project} onChange={(e) => setVc({ ...vc, project: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" /></div>
                  <div><Label className="text-stone-300">GitHub repo</Label>
                    <Input value={vc.repo} onChange={(e) => setVc({ ...vc, repo: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" /></div>
                </div>
                <div><Label className="text-stone-300">Team ID ({t('c.optional') || 'opcional'})</Label>
                  <Input value={vc.team} onChange={(e) => setVc({ ...vc, team: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" placeholder="team_…" /></div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={testVercel} disabled={busy || !vc.token} className="border-stone-700 hover:bg-stone-800">
                    <RefreshCw className={cn('w-4 h-4 mr-1.5', busy && 'animate-spin')} /> {t('wz.testConn')}
                  </Button>
                  {sb.url && (
                    <Button variant="outline" size="sm" onClick={() => syncVercelEnvs()} disabled={busy || !vc.token} className="border-stone-700 hover:bg-stone-800">
                      {t('wz.vercelSyncBtn')}
                    </Button>
                  )}
                </div>
                {vcUser && <p className="text-xs bg-emerald-500/10 text-emerald-400 rounded-lg px-3 py-2">✓ {vcUser}</p>}
                {vcStatus && <p className="text-xs bg-emerald-500/10 text-emerald-400 rounded-lg px-3 py-2">✓ {vcStatus}</p>}
                <p className="text-[11px] text-stone-500">💡 {t('wz.vercelFirstNote')}</p>
              </div>
            )}

            {/* Passo 1: Supabase */}
            {step === 1 && (
              <div className="space-y-4" data-testid="wizard-step-db">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/15 text-orange-400 flex items-center justify-center"><Database className="w-5 h-5" /></div>
                  <div><h2 className="font-semibold">{t('wz.dbTitle')}</h2><p className="text-xs text-stone-400">{t('wz.dbSub')}</p></div>
                </div>
                {vc.token && (
                  <p className="text-xs bg-orange-500/10 text-orange-300 rounded-lg px-3 py-2">
                    {envSynced ? `✓ ${t('wz.envSynced')}` : t('wz.autoSyncNote')}
                  </p>
                )}
                {/* v2.25: credenciais detectadas no ambiente (.env local / Vercel)
                    v3.0.0: chips dizem a proveniência — oficial (integração) ou manual */}
                {envInfo && (envInfo.serviceConfigured || envInfo.dbUrlConfigured || envInfo.accessTokenConfigured) && (
                  <div className="flex flex-wrap gap-1.5" data-testid="wizard-env-chips">
                    {envInfo.serviceConfigured && <Badge variant="outline" className="border-emerald-600/40 text-emerald-400 text-[11px]">🔑 Service key: ambiente ({envInfo.sources?.secretKey || 'manual'})</Badge>}
                    {envInfo.dbUrlConfigured && <Badge variant="outline" className="border-emerald-600/40 text-emerald-400 text-[11px]">🗄️ DB URL: ambiente{envInfo.integrationPostgres ? ' (POSTGRES_*)' : ''} ({envInfo.sources?.dbUrl || 'manual'})</Badge>}
                    {envInfo.accessTokenConfigured && envInfo.projectRef && <Badge variant="outline" className="border-emerald-600/40 text-emerald-400 text-[11px]">🛠️ Management API: {envInfo.projectRef}</Badge>}
                  </div>
                )}
                <div><Label className="text-stone-300">{t('wz.supabaseUrl')}</Label>
                  <Input value={sb.url} onChange={(e) => setSb({ ...sb, url: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" placeholder="https://xxxx.supabase.co" data-testid="wizard-sb-url" /></div>
                <div><Label className="text-stone-300">{t('wz.anonKey')}</Label>
                  <Input value={sb.anon} onChange={(e) => setSb({ ...sb, anon: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" placeholder="eyJ…" /></div>
                <div><Label className="text-stone-300">{t('wz.serviceKey')}</Label>
                  <Input type="password" value={sb.service} onChange={(e) => setSb({ ...sb, service: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" placeholder="eyJ…" data-testid="wizard-sb-service" /></div>
                <div><Label className="text-stone-300">{t('wz.dbUrl')}</Label>
                  <Input type="password" value={sb.dbUrl} onChange={(e) => setSb({ ...sb, dbUrl: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" placeholder="postgresql://postgres:•••@db.xxxx.supabase.co:5432/postgres" data-testid="wizard-db-url" /></div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button variant="outline" size="sm" onClick={testSupabase} disabled={busy} className="border-stone-700 hover:bg-stone-800">{t('wz.test')}</Button>
                  <Button size="sm" onClick={importSchema} disabled={busy || (!sb.dbUrl && !(envInfo?.dbUrlConfigured || (envInfo?.accessTokenConfigured && envInfo?.projectRef)))} data-testid="wizard-import-schema">
                    {schemaOk ? <><CheckCircle2 className="w-4 h-4 mr-1.5" /> {t('wz.imported')}</> : busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : null}
                    {t('wz.importSchema')}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={saveEnv} disabled={busy} className="text-stone-400">.env.local</Button>
                </div>
                {schemaMsg && <p className="text-xs bg-emerald-500/10 text-emerald-400 rounded-lg px-3 py-2">✓ {schemaMsg}</p>}
                <p className="text-[11px] text-stone-500">💡 {t('wz.envSchemaHint')} — alternativa: cole o ficheiro <code className="text-orange-400">supabase/schema.sql</code> no SQL Editor do Supabase.</p>
              </div>
            )}

            {/* Passo 2: Admin */}
            {step === 2 && (
              <div className="space-y-4" data-testid="wizard-step-admin">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/15 text-orange-400 flex items-center justify-center"><ShieldCheck className="w-5 h-5" /></div>
                  <div><h2 className="font-semibold">{t('wz.adminTitle')}</h2><p className="text-xs text-stone-400">{t('wz.adminSub')}</p></div>
                </div>
                <div><Label className="text-stone-300">{t('c.name')}</Label>
                  <Input value={admin.name} onChange={(e) => setAdmin({ ...admin, name: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" data-testid="wizard-admin-name" /></div>
                <div><Label className="text-stone-300">{t('c.email')}</Label>
                  <Input type="email" value={admin.email} onChange={(e) => setAdmin({ ...admin, email: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" placeholder="admin@carsai.co.mz" data-testid="wizard-admin-email" /></div>
                <div><Label className="text-stone-300">{t('c.password')}</Label>
                  <Input type="password" value={admin.password} onChange={(e) => setAdmin({ ...admin, password: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" data-testid="wizard-admin-password" /></div>
              </div>
            )}

            {/* Passo 3: Site */}
            {step === 3 && (
              <div className="space-y-4" data-testid="wizard-step-site">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/15 text-orange-400 flex items-center justify-center"><Sparkles className="w-5 h-5" /></div>
                  <div><h2 className="font-semibold">{t('wz.settingsTitle')}</h2></div>
                </div>
                <div><Label className="text-stone-300">{t('ad.siteName')}</Label>
                  <Input value={site.site_name} onChange={(e) => setSite({ ...site, site_name: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" /></div>
                <div><Label className="text-stone-300">{t('ad.tagline')}</Label>
                  <Input value={site.site_tagline} onChange={(e) => setSite({ ...site, site_tagline: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>{t('c.email')}</Label>
                    <Input value={site.contact_email} onChange={(e) => setSite({ ...site, contact_email: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" /></div>
                  <div><Label>{t('c.phone')}</Label>
                    <Input value={site.contact_phone} onChange={(e) => setSite({ ...site, contact_phone: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" /></div>
                </div>
              </div>
            )}

            {/* Passo 4: Firebase */}
            {step === 4 && (
              <div className="space-y-4" data-testid="wizard-step-firebase">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/15 text-orange-400 flex items-center justify-center"><Flame className="w-5 h-5" /></div>
                  <div><h2 className="font-semibold">{t('wz.firebaseTitle')}</h2><p className="text-xs text-stone-400">{t('wz.firebaseSub')}</p></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2"><Label className="text-stone-300">API Key</Label>
                    <Input value={fb.apiKey} onChange={(e) => setFb({ ...fb, apiKey: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" placeholder="AIza…" /></div>
                  <div><Label className="text-stone-300">Project ID</Label>
                    <Input value={fb.projectId} onChange={(e) => setFb({ ...fb, projectId: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" /></div>
                  <div><Label className="text-stone-300">Sender ID</Label>
                    <Input value={fb.senderId} onChange={(e) => setFb({ ...fb, senderId: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" /></div>
                  <div className="col-span-2"><Label className="text-stone-300">App ID</Label>
                    <Input value={fb.appId} onChange={(e) => setFb({ ...fb, appId: e.target.value })} className="mt-1.5 bg-stone-950 border-stone-700" /></div>
                </div>
                <Button variant="ghost" size="sm" onClick={saveEnv} disabled={busy} className="text-stone-400">.env.local</Button>
              </div>
            )}

            {/* Navegação */}
            <div className="flex items-center justify-between mt-8 pt-5 border-t border-stone-800">
              <Button variant="ghost" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} className="text-stone-400">
                <ArrowLeft className="w-4 h-4 mr-1.5" /> {t('wz.prev')}
              </Button>
              <div className="flex gap-2 flex-wrap">
                {step < 4 ? (
                  <>
                    <Button variant="ghost" onClick={() => setStep(step + 1)} className="text-stone-500">{t('wz.skip')}</Button>
                    {step === 1 ? (
                      <Button onClick={finishSupabaseStep} disabled={busy} data-testid="wizard-next">
                        {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ClipboardCheck className="w-4 h-4 mr-2" />}
                        {t('wz.next')} <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    ) : step === 2 ? (
                      <Button onClick={createAdmin} disabled={busy} data-testid="wizard-next">
                        {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ClipboardCheck className="w-4 h-4 mr-2" />}
                        {t('wz.next')} <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    ) : (
                      <Button onClick={() => setStep(step + 1)} data-testid="wizard-next">
                        {t('wz.next')} <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    )}
                  </>
                ) : (
                  <Button onClick={finish} disabled={busy} className="bg-gradient-to-r from-orange-500 to-rose-600" data-testid="wizard-finish">
                    {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
                    {t('wz.finish')}
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-center mt-5">
          <Badge variant="outline" className="border-stone-700 text-stone-400">Carsai Academy v{APP_VERSION} · com.carsaimz.lms</Badge>
        </div>
      </div>
    </div>
  )
}
