// Carsai Academy — Alternador de tema (cabeçalho)
// v2.18: secção "Ambiente" — temas que mudam também o fundo da aplicação.
// v2.79.0: item «Personalizar aparência» abre a tela completa (appearance-screen).
// v2.81.0: ambientes VIP com coroa no atalho.
// v2.81.1: dropdown reduzido a uma só opção (pedido do produto).
// v2.82.0 (Requisito: "Ao clicar no ícone de tema, ao invés de vir opção de
// personalização, deve abrir diretamente layout"): SEM dropdown — o clique no
// sol/lua abre a tela «Personalizar aparência» imediatamente. O menu da área
// autenticada ganhou Configurações (n.settings → área/settings), que também
// expõe modo, idioma e a tela completa.
'use client'
import React, { useState } from 'react'
import { Sun, Moon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AppearanceScreen } from '@/components/appearance-screen'
import { useI18n } from '@/lib/i18n'

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n()
  const [customize, setCustomize] = useState(false)

  return (
    <>
      {/* v2.82.0: clique direto — abre a tela de temas e fontes (sem menu intermédio) */}
      <Button variant="ghost" size={compact ? 'icon' : 'sm'} onClick={() => setCustomize(true)}
        aria-label={t('th.title')} title={t('th.title')} data-testid="theme-customize">
        <Sun className="w-5 h-5 dark:hidden" />
        <Moon className="w-5 h-5 hidden dark:block" />
      </Button>
      <AppearanceScreen open={customize} onOpenChange={setCustomize} />
    </>
  )
}
