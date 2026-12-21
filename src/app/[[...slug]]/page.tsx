// Carsai Academy — rota catch-all: TODAS as URLs reais (/courses, /admin, …)
// caem aqui e são resolvidas pelo router editorial de src/ui/App.tsx.
// As rotas específicas /c/[slug] continuam com prioridade do Next.
import AppRoot from '@/ui/App'

export default function Page() {
  return <AppRoot />
}
