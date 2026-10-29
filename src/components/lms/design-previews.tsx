'use client'
// Carsai LMS — v2.143.0 (AW/AX): MINIATURAS dos desenhos de certificado e dos
// modelos de crachá — réplicas HTML simplificadas (só a arte da moldura/cartão)
// para o admin VER o que escolhe nas Configurações. Sem dependências além do
// React; cada miniatura é decorativa (aria-hidden) e puramente CSS/SVG.
import { CertDesign } from '@/lib/cert-designs'
import { IdcardDesign } from '@/lib/idcard-designs'

/** Miniatura do DESENHO do certificado (proporção A4 paisagem ≈ 4:2.8). */
export function CertDesignThumb({ design }: { design: CertDesign }) {
  const base = 'relative overflow-hidden rounded-md bg-white'
  switch (design) {
    case 'esmeralda':
      return (
        <div className={base} style={{ width: 128, height: 90, border: '1px solid #E2E8F0' }} aria-hidden>
          <div className="absolute -top-2 -left-2 w-14 h-14 rotate-45" style={{ background: 'linear-gradient(135deg,#166534 0%,#22C55E 55%,transparent 55.5%)' }} />
          <div className="absolute -bottom-2 -right-2 w-14 h-14 -rotate-45" style={{ background: 'linear-gradient(315deg,#166534 0%,#4ADE80 55%,transparent 55.5%)' }} />
          <div className="absolute bottom-0 left-0 right-0 h-2.5" style={{ background: '#1E3A5F' }} />
          <div className="absolute top-4 left-0 right-0 text-center text-[6px] font-bold tracking-widest" style={{ color: '#13485E' }}>CERTIFICADO</div>
          <div className="absolute top-9 left-1/2 -translate-x-1/2 w-14 h-1 rounded-full bg-emerald-100" />
        </div>
      )
    case 'noite':
      return (
        <div className={base} style={{ width: 128, height: 90, background: '#0C0B0A' }} aria-hidden>
          <svg viewBox="0 0 128 90" className="absolute inset-0 w-full h-full">
            <path d="M0 12 C 30 4, 60 20, 90 10 C 108 5, 120 14, 128 11" fill="none" stroke="#C9962E" strokeWidth="1.2" />
            <path d="M0 78 C 30 86, 60 70, 90 80 C 108 85, 120 76, 128 79" fill="none" stroke="#C9962E" strokeWidth="1.2" />
          </svg>
          <div className="absolute top-2 right-2 w-4 h-4 rounded-full border border-amber-400/70 flex items-center justify-center" style={{ background: '#C9962E' }}>
            <span className="text-[5px]" style={{ color: '#0C0B0A' }}>★</span>
          </div>
          <div className="absolute top-6 left-0 right-0 text-center text-[6px] font-bold tracking-widest" style={{ color: '#EDD9A3' }}>CERTIFICADO</div>
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-14 h-1 rounded-full bg-amber-900/70" />
        </div>
      )
    case 'ondas':
      return (
        <div className={base} style={{ width: 128, height: 90, border: '1px solid #DBEAFE' }} aria-hidden>
          <svg viewBox="0 0 128 90" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
            <path d="M0 10 C 20 2, 44 16, 64 9 C 88 2, 108 14, 128 7 L 128 0 L 0 0 Z" fill="#2563EB" />
            <path d="M0 80 C 20 88, 44 74, 64 81 C 88 88, 108 76, 128 83 L 128 90 L 0 90 Z" fill="#2563EB" />
          </svg>
          <div className="absolute top-4 left-3 w-3.5 h-3.5 rounded-full border-2 border-amber-400 bg-amber-50" />
          <div className="absolute top-5 left-0 right-0 text-center text-[6px] font-bold tracking-widest" style={{ color: '#1E3A7B' }}>CERTIFICADO</div>
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-14 h-1 rounded-full bg-blue-100" />
        </div>
      )
    case 'diagonal':
      return (
        <div className={base} style={{ width: 128, height: 90, border: '1px solid #E2E8F0' }} aria-hidden>
          <div className="absolute top-0 right-0 h-full w-5" style={{ background: '#1E285A' }} />
          <div className="absolute top-0 h-full w-2.5" style={{ right: 20, background: '#9AA3B2' }} />
          <div className="absolute top-0 h-full w-2" style={{ right: 27, background: '#2563EB' }} />
          <div className="absolute top-0 right-9 h-10 w-2" style={{ background: '#C7D5EF', transform: 'skewX(-18deg)' }} />
          <div className="absolute bottom-2 right-2 w-4 h-4 rounded-full" style={{ background: '#1D4EB5' }} />
          <div className="absolute top-5 left-0 right-6 text-center text-[6px] font-bold tracking-widest" style={{ color: '#1E285A' }}>CERTIFICADO</div>
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-14 h-1.5 rounded-full" style={{ background: '#1D4EB5' }} />
        </div>
      )
    case 'maputo':
      return (
        <div className={base} style={{ width: 128, height: 90, border: '1px solid #FBC4B4' }} aria-hidden>
          <div className="absolute inset-y-0 left-0 w-2" style={{ background: '#D13C3C' }} />
          <div className="absolute bottom-0 left-0 right-0 h-2.5" style={{ background: '#173B4A' }} />
          <div className="absolute top-0 right-0 w-12 h-12" style={{ background: '#173B4A', clipPath: 'polygon(40% 0,100% 0,100% 100%)' }} />
          <div className="absolute top-3 left-5 w-5 h-5 rotate-45" style={{ background: '#FA8D6B' }}><div className="absolute inset-1.5 bg-[#173B4A]" /></div>
          <div className="absolute top-6 left-0 right-0 text-center text-[6px] font-bold tracking-widest" style={{ color: '#173B4A' }}>CERTIFICADO</div>
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-16 h-1 rounded-full" style={{ background: '#F5DDD2' }} />
          <div className="absolute bottom-3 right-3 w-5 h-5 rounded-full border-2" style={{ borderColor: '#D13C3C' }} />
        </div>
      )
    case 'classico':
      return (
        <div className={base} style={{ width: 128, height: 90, border: '1px solid #E2E8F0' }} aria-hidden>
          <div className="absolute inset-1.5" style={{ border: '1.5px solid #14203F' }} />
          <div className="absolute inset-3" style={{ border: '0.5px solid #C9962E' }} />
          {/* losangos nos 4 cantos + a meio das margens */}
          <div className="absolute w-2 h-2 rotate-45" style={{ top: 4, left: 4, background: '#14203F' }} />
          <div className="absolute w-2 h-2 rotate-45" style={{ top: 4, right: 4, background: '#14203F' }} />
          <div className="absolute w-2 h-2 rotate-45" style={{ bottom: 4, left: 4, background: '#14203F' }} />
          <div className="absolute w-2 h-2 rotate-45" style={{ bottom: 4, right: 4, background: '#14203F' }} />
          <div className="absolute w-1.5 h-1.5 rotate-45" style={{ top: -2, left: '50%', marginLeft: -3, background: '#C9962E' }} />
          <div className="absolute w-1.5 h-1.5 rotate-45" style={{ bottom: -2, left: '50%', marginLeft: -3, background: '#C9962E' }} />
          <div className="absolute top-5 left-0 right-0 text-center text-[6px] font-bold tracking-widest" style={{ color: '#14203F' }}>CERTIFICADO</div>
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-14 h-1 rounded-full" style={{ background: '#C9962E' }} />
        </div>
      )
    case 'capulana':
      return (
        <div className={base} style={{ width: 128, height: 90, border: '1px solid #EAD9C4' }} aria-hidden>
          <svg viewBox="0 0 128 90" className="absolute inset-0 w-full h-full" preserveAspectRatio="none" aria-hidden>
            <rect x="0" y="0" width="128" height="11" fill="#FCE9D4" />
            <rect x="0" y="79" width="128" height="11" fill="#FCE9D4" />
            {Array.from({ length: 11 }, (_, i) => (
              <g key={i}>
                <polygon points={`${i * 12},0 ${i * 12 + 12},0 ${i * 12 + 6},7`} fill={i % 2 ? '#4A2819' : '#B84F28'} />
                <polygon points={`${i * 12},11 ${i * 12 + 12},11 ${i * 12 + 6},4`} fill={i % 2 ? '#B84F28' : '#4A2819'} />
                <polygon points={`${i * 12},90 ${i * 12 + 12},90 ${i * 12 + 6},83`} fill={i % 2 ? '#4A2819' : '#B84F28'} />
                <polygon points={`${i * 12},79 ${i * 12 + 12},79 ${i * 12 + 6},86`} fill={i % 2 ? '#B84F28' : '#4A2819'} />
              </g>
            ))}
            <line x1="0" y1="14" x2="128" y2="14" stroke="#C9962E" strokeWidth="1" />
            <line x1="0" y1="76" x2="128" y2="76" stroke="#C9962E" strokeWidth="1" />
          </svg>
          <div className="absolute top-5 left-0 right-0 text-center text-[6px] font-bold tracking-widest" style={{ color: '#4A2819' }}>CERTIFICADO</div>
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-14 h-1 rounded-full" style={{ background: '#B84F28' }} />
        </div>
      )
    default: // aurora
      return (
        <div className={base} style={{ width: 128, height: 90, border: '1.5px solid #EA580C', borderRadius: 8 }} aria-hidden>
          <div className="absolute inset-1 rounded-md" style={{ border: '0.5px solid #C9962E' }} />
          <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full" style={{ background: '#FDF4E7' }} />
          <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full" style={{ background: '#EDD9A3' }} />
          <div className="absolute top-5 left-0 right-0 text-center text-[6px] font-bold tracking-widest" style={{ color: '#431407' }}>CERTIFICADO</div>
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-14 h-1 rounded-full bg-orange-100" />
        </div>
      )
  }
}

/** Miniatura do MODELO de crachá (proporção 54×85 mm ≈ 0.635). */
export function IdcardDesignThumb({ design }: { design: IdcardDesign }) {
  const base = 'relative overflow-hidden rounded-md bg-white'
  switch (design) {
    case 'teal':
      return (
        <div className={base} style={{ width: 64, height: 92, border: '1px solid #CCFBF1' }} aria-hidden>
          <div className="absolute top-0 left-0 right-0 h-7" style={{ background: '#0D9488', borderRadius: '0 0 40% 30% / 0 0 30% 22%' }} />
          <div className="absolute top-9 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-teal-50 border-2 border-white" />
          <div className="absolute top-[58px] left-1 h-2.5" style={{ width: '78%', background: '#0D9488', transform: 'skewX(-12deg)' }} />
          <div className="absolute top-[74px] left-1 h-1.5 w-10" style={{ background: '#0F766E', transform: 'skewX(-12deg)' }} />
        </div>
      )
    case 'grafite':
      return (
        <div className={base} style={{ width: 64, height: 92, border: '1px solid #E4E4E7' }} aria-hidden>
          <div className="absolute top-0 left-0 right-0 h-8" style={{ background: '#27272A' }} />
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-zinc-200 border-2" style={{ borderColor: '#F97316' }} />
          <div className="absolute top-[46px] left-0 right-0 text-center"><div className="mx-auto w-9 h-1 rounded bg-zinc-300" /></div>
          <div className="absolute bottom-0 left-0 right-0 h-5">
            <svg viewBox="0 0 64 20" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
              <path d="M0 8 C 12 2, 26 14, 40 8 C 50 4, 58 10, 64 6 L 64 20 L 0 20 Z" fill="#F97316" />
            </svg>
          </div>
        </div>
      )
    case 'noturno':
      return (
        <div className={base} style={{ width: 64, height: 92, background: '#0C0A09' }} aria-hidden>
          <svg viewBox="0 0 64 92" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
            <path d="M0 8 C 12 2, 26 14, 40 7 C 50 3, 58 10, 64 6 L 64 0 L 0 0 Z" fill="#F97316" />
            <path d="M0 84 C 12 90, 26 78, 40 85 C 50 89, 58 82, 64 86 L 64 92 L 0 92 Z" fill="#F97316" />
          </svg>
          <div className="absolute top-8 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-zinc-800 border-2" style={{ borderColor: '#F97316' }} />
          <div className="absolute top-[48px] left-0 right-0"><div className="mx-auto w-10 h-1 rounded bg-zinc-600" /></div>
          <div className="absolute top-[56px] left-0 right-0"><div className="mx-auto w-6 h-1 rounded bg-orange-900/70" /></div>
        </div>
      )
    case 'coral':
      return (
        <div className={base} style={{ width: 64, height: 92, border: '1px solid #FED7AA' }} aria-hidden>
          <div className="absolute top-0 left-0 right-0 h-8" style={{ background: '#0F4C5C' }} />
          <div className="absolute top-2 left-2 w-5 h-5 rounded-md" style={{ background: '#FB7185' }} />
          <div className="absolute top-2 right-2 w-6 h-1 rounded bg-white/70" />
          <div className="absolute top-2 right-2 mt-2 w-4 h-1 rounded bg-white/40" />
          <div className="absolute top-11 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-orange-50 border-2" style={{ borderColor: '#FB7185' }} />
          <div className="absolute top-[55px] left-0 right-0 text-center"><div className="mx-auto w-10 h-1 rounded" style={{ background: '#0F4C5C' }} /></div>
          <div className="absolute top-[63px] left-0 right-0 text-center"><div className="mx-auto w-6 h-1 rounded" style={{ background: '#FB7185' }} /></div>
          <div className="absolute bottom-0 left-0 right-0 h-3.5" style={{ background: '#FB7185' }} />
        </div>
      )
    case 'vinho':
      return (
        <div className={base} style={{ width: 64, height: 92, border: '1px solid #E7C9C9' }} aria-hidden>
          <div className="absolute top-0 left-0 right-0 h-6" style={{ background: '#7F1D1D' }} />
          <div className="absolute left-0 right-0 h-[2px]" style={{ top: 24, background: '#C9962E' }} />
          <div className="absolute top-8 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-stone-100 border-2" style={{ borderColor: '#C9962E' }} />
          <div className="absolute top-[48px] left-0 right-0"><div className="mx-auto w-10 h-1 rounded bg-slate-300" /></div>
          <div className="absolute top-[55px] left-0 right-0"><div className="mx-auto w-7 h-1 rounded" style={{ background: '#7F1D1D' }} /></div>
          <div className="absolute top-[63px] left-2 right-2 h-px" style={{ background: '#E7C9C9' }} />
          <div className="absolute top-[70px] left-2 right-2 h-px" style={{ background: '#E7C9C9' }} />
          <div className="absolute bottom-0 left-0 right-0 h-3 bg-white" style={{ borderTop: '1.5px solid #7F1D1D' }} />
        </div>
      )
    case 'quartz':
      return (
        <div className={base} style={{ width: 64, height: 92, border: '1px solid #E2E8F0' }} aria-hidden>
          <div className="absolute left-0 top-0 bottom-0 w-1.5" style={{ background: '#0F172A' }} />
          <div className="absolute left-0 bottom-0 w-1.5 h-5" style={{ background: '#F97316' }} />
          <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-slate-100 border-2 border-slate-200" />
          <div className="absolute top-3 left-3 w-8 h-1.5 rounded bg-slate-800" />
          <div className="absolute top-[18px] left-3 w-5 h-1 rounded bg-slate-300" />
          <div className="absolute top-[30px] left-3 w-4 h-0.5 rounded bg-orange-500" />
          <div className="absolute top-[36px] left-3 w-9 h-1.5 rounded bg-zinc-300" />
          <div className="absolute top-[46px] left-3 right-3 h-px bg-slate-100" />
          <div className="absolute top-[54px] left-3 right-3 h-px bg-slate-100" />
          <div className="absolute top-[62px] left-3 right-3 h-px bg-slate-100" />
        </div>
      )
    default: // azul
      return (
        <div className={base} style={{ width: 64, height: 92, border: '1px solid #E2E8F0' }} aria-hidden>
          <svg viewBox="0 0 64 26" className="absolute top-0 left-0 w-full" preserveAspectRatio="none">
            <path d="M0 8 C 12 2, 26 14, 40 7 C 50 3, 58 10, 64 6 L 64 0 L 0 0 Z" fill="#2563EB" />
            <path d="M0 15 C 12 9, 26 20, 40 13 C 50 9, 58 16, 64 12 L 64 0 L 0 0 Z" fill="#60A5FA" opacity="0.55" />
          </svg>
          <div className="absolute top-6 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-slate-100 border-2 border-white shadow" />
          <div className="absolute top-[44px] left-0 right-0"><div className="mx-auto w-10 h-1 rounded bg-slate-300" /></div>
          <div className="absolute top-[50px] left-0 right-0"><div className="mx-auto w-6 h-1 rounded bg-blue-200" /></div>
          <div className="absolute bottom-0 left-0 right-0 h-3.5" style={{ background: '#2563EB' }} />
        </div>
      )
  }
}
