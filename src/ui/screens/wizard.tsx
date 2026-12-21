// Carsai Academy — assistente de arranque (setup inicial da plataforma)
// Passos: identidade da escola → categorias → pagamento → contas → concluído.
'use client'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { Btn, Field, Input, Textarea, Select, Check, Fio, cx } from '@/ui/pieces'
import { Brand } from '@/ui/brand'
import { ArrowRight, Check as CheckIc } from 'lucide-react'

const STEPS = ['brand', 'categories', 'payments', 'team', 'done'] as const

export function WizardPage() {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [step, setStep] = useState(0)
  const [schoolName, setSchoolName] = useState('')
  const [claim, setClaim] = useState('')
  const [cats, setCats] = useState('Informática, Negócios, Línguas, Design, Saúde, Educação')
  const [method, setMethod] = useState('mpesa')
  const [contact, setContact] = useState('')
  const [fee, setFee] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.saveSettings({}).catch(() => {})
    // nome actual, se existir
    void Promise.resolve().then(async () => {
      try {
        const r = await api.settings()
        const s = (r.settings || {}) as Record<string, unknown>
        if (s.school_name) setSchoolName(String(s.school_name))
        if (s.school_claim) setClaim(String(s.school_claim))
      } catch { /* ignore */ }
    })
  }, [])

  const finish = async () => {
    setBusy(true)
    try {
      await api.saveSettings({
        school_name: schoolName || 'Carsai Academy',
        school_claim: claim,
        payment_methods: method,
        support_contact: contact,
        cert_fee_enabled: fee,
        wizard_done: true,
      })
      // categorias iniciais
      const list = cats.split(',').map((c) => c.trim()).filter(Boolean)
      for (const name of list) {
        await api.data({ op: 'insert', table: 'categories', payload: { name } }).catch(() => {})
      }
      toast.success(t('wz.done') || 'Configuração concluída')
      navigate('admin/dashboard')
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const cur = STEPS[step]
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 560 }} className="stack">
        <div className="row" style={{ gap: 10, justifyContent: 'center' }}><Brand /></div>
        <div className="row" style={{ gap: 6, justifyContent: 'center', marginTop: 8 }}>
          {STEPS.map((s, i) => (
            <span key={s} style={{ width: i === step ? 26 : 8, height: 8, borderRadius: 999, background: i <= step ? 'var(--coral)' : 'var(--paper-deep)', transition: 'width 240ms' }} />
          ))}
        </div>
        <div className="card card-pad" style={{ marginTop: 16 }}>
          {cur === 'brand' && (
            <>
              <Fio title={t('wz.brand') || 'A tua escola'} />
              <p className="t-small mb-3">{t('wz.brandHint') || 'Como se chama a escola e o que promete a quem chega.'}</p>
              <Field label={t('wz.schoolName') || 'Nome da escola'} className="mb-2"><Input value={schoolName} onChange={(e) => setSchoolName(e.target.value)} placeholder="Carsai Academy" /></Field>
              <Field label={t('wz.claim') || 'Frase da marca'}><Textarea value={claim} onChange={(e) => setClaim(e.target.value)} placeholder="Aprende uma ideia. Experimenta-a hoje." /></Field>
            </>
          )}
          {cur === 'categories' && (
            <>
              <Fio title={t('wz.cats') || 'Áreas de formação'} />
              <p className="t-small mb-3">{t('wz.catsHint') || 'Categorias iniciais — separadas por vírgula. Podes ajustar depois.'}</p>
              <Field label={t('wz.cats')}><Textarea value={cats} onChange={(e) => setCats(e.target.value)} /></Field>
            </>
          )}
          {cur === 'payments' && (
            <>
              <Fio title={t('wz.pay') || 'Pagamentos'} />
              <div className="stack" style={{ gap: 12 }}>
                <Field label={t('pa.method')}>
                  <Select value={method} onChange={(e) => setMethod(e.target.value)}>
                    <option value="mpesa">M-Pesa</option><option value="emola">e-Mola</option><option value="mkesh">mKesh</option><option value="stripe">Stripe</option><option value="paypal">PayPal</option>
                  </Select>
                </Field>
                <Field label={t('wz.contact') || 'Contacto de suporte'}><Input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="+258 …" /></Field>
                <Check label={t('wz.certFee') || 'Cobrar taxa pelo certificado'} checked={fee} onChange={setFee} />
              </div>
            </>
          )}
          {cur === 'team' && (
            <>
              <Fio title={t('wz.team') || 'Equipa'} />
              <p className="t-body">{t('wz.teamBody') || 'Adiciona formadores e gestores depois, em Admin → Utilizadores. Por agora, a tua conta é a administradora.'}</p>
            </>
          )}
          {cur === 'done' && (
            <>
              <Fio title={t('wz.ready') || 'Tudo pronto'} />
              <div className="stack" style={{ gap: 10 }}>
                {[t('wz.r1') || 'Identidade definida', t('wz.r2') || 'Categorias criadas', t('wz.r3') || 'Método de pagamento escolhido'].map((s, i) => (
                  <div key={i} className="row" style={{ gap: 10 }}><CheckIc size={15} className="olive-c" /><span className="t-body">{s}</span></div>
                ))}
                <p className="t-small">{t('wz.doneHint') || 'Podes alterar tudo mais tarde em Admin → Configurações.'}</p>
              </div>
            </>
          )}
          <div className="row-between mt-6">
            <Btn v="ghost" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>← {t('c.back')}</Btn>
            {step < STEPS.length - 1
              ? <Btn v="ink" onClick={() => setStep((s) => s + 1)} icon={<ArrowRight size={14} />}>{t('c.next') || 'Seguir'}</Btn>
              : <Btn v="coral" loading={busy} onClick={() => void finish()}>{t('wz.finish') || 'Concluir configuração'}</Btn>}
          </div>
        </div>
      </div>
    </div>
  )
}

void profile
void cx
