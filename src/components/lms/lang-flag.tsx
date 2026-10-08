// Carsai LMS — v2.109: BANDEIRAS dos idiomas (pedido do dono: «vamos incluir
// bandeiras nos idiomas»).
// PT: SVG PRÓPRIO em vez de emoji de bandeira (🇵🇹) — o emoji regional NÃO
//     renderiza em Android/Windows (aparece «PT» em vez da bandeira); o SVG
//     desenha IGUAL em todo o lado, incluindo na WebView do APK.
// EN: Own SVG flags — flag emoji don't render on Android/Windows; SVG is
//     identical everywhere, including the APK WebView.
export function LangFlag({ code, className = 'w-4.5 h-3 shrink-0 rounded-[2px]' }: { code: string; className?: string }) {
  const common = { viewBox: '0 0 9 6', className, 'aria-hidden': true } as const
  switch (code) {
    case 'pt': // Portugal — verde/vermelho com esfera amarela
      return (
        <svg {...common}>
          <rect width="9" height="6" fill="#da291c" />
          <rect width="3.6" height="6" fill="#046a38" />
          <circle cx="3.6" cy="3" r="1.25" fill="#ffe900" />
          <circle cx="3.6" cy="3" r="0.62" fill="#da291c" />
        </svg>
      )
    case 'en': // Reino Unido — Union Jack simplificado
      return (
        <svg {...common}>
          <rect width="9" height="6" fill="#012169" />
          <path d="M0 0 9 6M9 0 0 6" stroke="#fff" strokeWidth="1.3" />
          <path d="M0 0 9 6M9 0 0 6" stroke="#c8102e" strokeWidth="0.5" />
          <rect x="3.8" width="1.4" height="6" fill="#fff" />
          <rect y="2.3" width="9" height="1.4" fill="#fff" />
          <rect x="4.1" width="0.8" height="6" fill="#c8102e" />
          <rect y="2.6" width="9" height="0.8" fill="#c8102e" />
        </svg>
      )
    case 'es': // Espanha — vermelho/amarelo/vermelho
      return (
        <svg {...common}>
          <rect width="9" height="6" fill="#f1bf00" />
          <rect width="9" height="1.5" fill="#aa151b" />
          <rect y="4.5" width="9" height="1.5" fill="#aa151b" />
        </svg>
      )
    case 'fr': // França — azul/branco/vermelho
      return (
        <svg {...common}>
          <rect width="9" height="6" fill="#fff" />
          <rect width="3" height="6" fill="#002395" />
          <rect x="6" width="3" height="6" fill="#ed2939" />
        </svg>
      )
    case 'de': // Alemanha — preto/vermelho/ouro
      return (
        <svg {...common}>
          <rect width="9" height="6" fill="#ffce00" />
          <rect width="9" height="2" fill="#000" />
          <rect y="4" width="9" height="2" fill="#dd0000" />
        </svg>
      )
    case 'ar': // Arábia Saudita — verde com faixa branca (caligrafia + espada simplificadas)
      return (
        <svg {...common}>
          <rect width="9" height="6" fill="#165d31" />
          <rect x="1" y="2.1" width="7" height="0.55" rx="0.27" fill="#fff" />
          <rect x="1.6" y="3.55" width="5.8" height="0.42" rx="0.21" fill="#fff" />
        </svg>
      )
    case 'sw': // Tanzânia — verde/azul com faixa diagonal preta e bordas amarelas
      return (
        <svg {...common}>
          <rect width="9" height="6" fill="#1eb53a" />
          <path d="M0 6 L9 0 L9 6 Z" fill="#00a3dd" />
          <path d="M-0.5 6.5 L9.5 -0.5" stroke="#fbd116" strokeWidth="2" />
          <path d="M-0.5 6.5 L9.5 -0.5" stroke="#000" strokeWidth="1.1" />
        </svg>
      )
    case 'zh': // China — vermelho com estrela amarela
      return (
        <svg {...common}>
          <rect width="9" height="6" fill="#de2910" />
          <polygon fill="#ffde00" points="2,0.7 2.35,1.71 3.43,1.74 2.57,2.39 2.88,3.41 2,2.8 1.12,3.41 1.43,2.39 0.57,1.74 1.65,1.71" />
        </svg>
      )
    default: // desconhecido — círculo neutro
      return (
        <svg {...common}>
          <rect width="9" height="6" fill="#a1a1aa" />
        </svg>
      )
  }
}
