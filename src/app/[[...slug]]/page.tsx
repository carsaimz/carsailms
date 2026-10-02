import AppRoot from '@/components/app-root'

// Rota catch-all opcional: serve TODAS as URLs reais (/courses, /admin, /student/..., ...)
// sem quebrar as rotas específicas /c/[slug] (Next dá prioridade às rotas estáticas/dinâmicas).
export default function Page() {
  return <AppRoot />
}
