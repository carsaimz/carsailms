// Carsai Academy — v2.31: Atalhos de teclado globais + diálogo de ajuda
// Teclas: ? (ajuda) · / ou Ctrl+K (pesquisa) · d (painel) · c (cursos) ·
//         m (materiais) · l (ao vivo) · n (notificações) · p (perfil)
// Ignora teclas quando o foco está num campo de texto ou num diálogo aberto.
'use client'
import React, { useEffect, useState } from 'react'
import { Keyboard } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useApp } from '@/store/app'
import { useI18n } from '@/lib/i18n'

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  const tag = el.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  return el.isContentEditable
}

function dialogOpen(): boolean {
  return !!document.querySelector('[data-state="open"][role="dialog"]')
}

/** Regista os atalhos globais e mostra o diálogo de ajuda (tecla ?). */
export function GlobalShortcuts() {
  const { t } = useI18n()
  const navigate = useApp((s) => s.navigate)
  const profile = useApp((s) => s.profile)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (isTypingTarget(e.target) || dialogOpen()) return
      const role = profile?.role
      const dash = role === 'admin' ? 'admin/dashboard' : role === 'instructor' ? 'instructor/dashboard' : 'student/dashboard'
      const go = (path: string) => { e.preventDefault(); navigate(path) }
      switch (e.key) {
        case '?': e.preventDefault(); setOpen(true); break
        case '/': e.preventDefault(); window.dispatchEvent(new CustomEvent('carsai:open-search')); break
        case 'd': if (role) go(dash); break
        case 'c': go(role === 'instructor' ? 'instructor/courses' : 'courses'); break
        case 'm': if (role === 'student') go('student/materials'); else if (role === 'instructor') go('instructor/materials'); break
        case 'l': if (role === 'student') go('student/live'); else if (role === 'instructor') go('instructor/live'); break
        case 'n': if (role) go(role === 'admin' ? 'admin/notifications' : `${role}/notifications`); break
        case 'p': if (role) go(role === 'admin' ? 'admin/profile' : `${role}/profile`); break
      }
    }
    const openByEvent = () => setOpen(true)
    document.addEventListener('keydown', down)
    window.addEventListener('carsai:open-shortcuts', openByEvent)
    return () => {
      document.removeEventListener('keydown', down)
      window.removeEventListener('carsai:open-shortcuts', openByEvent)
    }
  }, [profile, navigate])

  const rows: { keys: string; key: string; show: boolean }[] = [
    { keys: '?', key: 'sc.help', show: true },
    { keys: 'Ctrl + K', key: 'sc.palette', show: true },
    { keys: '/', key: 'sc.search', show: true },
    { keys: 'd', key: 'sc.dashboard', show: !!profile },
    { keys: 'c', key: 'sc.courses', show: true },
    { keys: 'm', key: 'sc.materials', show: profile?.role === 'student' || profile?.role === 'instructor' },
    { keys: 'l', key: 'sc.live', show: profile?.role === 'student' || profile?.role === 'instructor' },
    { keys: 'n', key: 'sc.notifications', show: !!profile },
    { keys: 'p', key: 'sc.profile', show: !!profile },
  ]

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-sm" data-testid="shortcuts-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Keyboard className="w-5 h-5 text-primary" /> {t('sc.title')}</DialogTitle>
        </DialogHeader>
        <div className="space-y-1.5">
          {rows.filter((r) => r.show).map((r) => (
            <div key={r.key} className="flex items-center justify-between gap-4 py-1 border-b last:border-0">
              <span className="text-sm text-muted-foreground">{t(r.key)}</span>
              <kbd className="rounded border bg-secondary/50 px-2 py-0.5 font-mono text-xs font-semibold">{r.keys}</kbd>
            </div>
          ))}
          <p className="text-[11px] text-muted-foreground pt-2">{t('sc.hint')}</p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
