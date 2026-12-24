import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Mudança de nome da plataforma (2026-12-24): o valor antigo pode ainda estar
 *  guardado em site_settings (a BD só muda quando o dono aplica o schema ou
 *  regrava o nome nas Configurações). Match EXACTO ao nome antigo — nomes
 *  personalizados pelo dono nunca são alterados. */
export function normSiteName(v: unknown): unknown {
  const s = typeof v === 'string' ? v : ''
  return s === 'Carsai LMS' || s === 'CarsaiLMS' || s === 'Carsai Lms' ? 'Carsai Academy' : v
}
