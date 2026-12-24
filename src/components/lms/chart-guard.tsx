// Carsai Academy — v2.87.1: barreira de erro para GRÁFICOS (recharts).
// Se um gráfico lançar (ex.: WebView antigo sem ResizeObserver, react-smooth
// bloqueado), o resto da página continua viva — o bloco do gráfico mostra uma
// nota discreta em vez de morrer em silêncio.
'use client'
import React from 'react'

interface Props {
  children: React.ReactNode
  /** UI mostrada quando o gráfico falha (já traduzida pelo pai, que tem `t`) */
  fallback: React.ReactNode
}

export class ChartGuard extends React.Component<Props, { err: boolean }> {
  state = { err: false }

  static getDerivedStateFromError() {
    return { err: true }
  }

  componentDidCatch(e: unknown) {
    // diagnóstico apenas no console — não spamma o /api/errors
    try { console.warn('[carsai] chart render failed:', e) } catch { /* noop */ }
  }

  render() {
    if (this.state.err) return this.props.fallback
    return this.props.children
  }
}
