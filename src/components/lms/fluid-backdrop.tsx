// Carsai Academy — v2.163 (EF): fundo «fluido» premium do herói — substitui o
// three.js (pedido: «podemos retirar tree.js (animações 3D) e refazer design
// para algo mais premium (como efeitos de fluidos ou algo do tipo)»).
//
// • 100% CSS: 3 blobs de gradiente radial com deriva MUITO lenta (só transform
//   — compositado na GPU, zero layout/paint) + grão fino por cima (textura
//   premium à la Linear/Vercel). Zero dependências, zero bytes de JS.
// • Igual no telemóvel e no desktop — os blobs só DRIFTAM ≥1024px; no mobile,
//   no modo leve (html.lite) e com prefers-reduced-motion ficam ESTÁTICOS
//   (banhos de cor fixos, continuam premium sem custo).
// • tone='ember' → laranja/rosa sobre fundo escuro (herói);
//   tone='light'  → lavagens suaves da marca para fundos claros.
export function FluidBackdrop({ tone = 'ember', className = '' }: { tone?: 'ember' | 'light'; className?: string }) {
  return (
    <div className={`carsai-fluid carsai-fluid-${tone} ${className}`} aria-hidden>
      <span className="carsai-fluid-blob carsai-fluid-a" />
      <span className="carsai-fluid-blob carsai-fluid-b" />
      <span className="carsai-fluid-blob carsai-fluid-c" />
      <span className="carsai-fluid-grain" />
    </div>
  )
}
