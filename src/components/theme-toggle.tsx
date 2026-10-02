// Carsai LMS — Alternador de tema (cabeçalho)
// v2.18: secção "Ambiente" — temas que mudam também o fundo da aplicação.
// v2.79.0: item «Personalizar aparência» abre a tela completa (appearance-screen).
// v2.81.0: ambientes VIP com coroa no atalho.
// v2.82.0 (pedido do dono: "Ao invés de colocar cores de destaque e temas naquela
// janela de dropdown, coloque só a opção que acione tela de temas e fontes"):
// o dropdown deixa de listar modo/cores/ambientes (espremia 38 cartões numa
// janela de 15rem) e passa a ter UMA só opção — «Personalizar aparência» — que
// abre a tela completa de temas e fontes, onde tudo isso vive com responsividade.
'use client'
import React, { useState } from 'react'
import { Sun, Moon, Settings2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { AppearanceScreen } from '@/components/appearance-screen'
import { useI18n } from '@/lib/i18n'

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n()
  // tela completa de personalização (temas, cores e fontes)
  const [customize, setCustomize] = useState(false)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size={compact ? 'icon' : 'sm'} aria-label={t('th.title')} title={t('th.title')}>
          <Sun className="w-5 h-5 dark:hidden" />
          <Moon className="w-5 h-5 hidden dark:block" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        {/* v2.82.0: única opção do menu — abre a tela de temas e fontes */}
        <DropdownMenuItem onSelect={() => setTimeout(() => setCustomize(true), 10)} data-testid="theme-customize">
          <Settings2 className="w-4 h-4 mr-2" /> {t('th.customize')}
        </DropdownMenuItem>
      </DropdownMenuContent>
      <AppearanceScreen open={customize} onOpenChange={setCustomize} />
    </DropdownMenu>
  )
}
