import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// v2.122: MICRO-INTERACÇÕES (regra: «queria aumentar animações nos botões, cards
// e inputs — hover, ao clicar, cores, sombras, etc.») — base com transição suave
// + ESCALA ao premir (active) que se aplica a TODOS os botões; variantes com
// fundo ganham LEVANTAMENTO (hover -translate-y) + sombra crescida; ghost/link
// ficam sem levantamento (só o fundo/sublinhado já existentes). Tudo desligado
// com prefers-reduced-motion (motion-reduce:*).
const buttonVariants = cva(
  // v2.131: min-w-0 + max-w-full — botão com rótulo longo nunca estica a grelha/dialogo no ecrã pequeno
  "inline-flex min-w-0 max-w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-[color,background-color,border-color,box-shadow,transform,filter] duration-200 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:transform-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        // v3.0.0 fusão EM GRANDE ESCALA: assinatura de botão do redesign
        // (gradiente 135° da marca, rótulo uppercase com tracking), repintada
        // 100% com variáveis do tema — zero cores novas; hover ilumina o
        // gradiente em vez de o achatar (hover:bg-* ficaria cinza).
        default:
          "bg-[linear-gradient(135deg,var(--primary),color-mix(in_oklab,var(--primary)_80%,black))] text-primary-foreground font-semibold uppercase tracking-[0.02em] shadow-[0_1px_2px_rgb(0_0_0/0.08),0_6px_16px_-8px_color-mix(in_oklab,var(--primary)_45%,transparent)] hover:shadow-[0_2px_6px_rgb(0_0_0/0.1),0_12px_24px_-10px_color-mix(in_oklab,var(--primary)_55%,transparent)] hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 motion-reduce:hover:transform-none motion-reduce:hover:brightness-100",
        destructive:
          "bg-destructive text-white shadow-xs hover:bg-destructive/90 hover:shadow-md hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 active:brightness-100 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60 motion-reduce:hover:transform-none",
        // v3.0.0 fusão: outline do redesign — contorno da primária, hover
        // preenche com o gradiente da marca (era cinza/transparente).
        outline:
          "border-[1.5px] border-primary/50 text-primary bg-background shadow-xs hover:bg-[linear-gradient(135deg,var(--primary),color-mix(in_oklab,var(--primary)_80%,black))] hover:text-primary-foreground hover:border-primary hover:shadow-[0_8px_18px_-8px_color-mix(in_oklab,var(--primary)_45%,transparent)] hover:-translate-y-0.5 active:translate-y-0 dark:bg-input/30 dark:hover:bg-[linear-gradient(135deg,var(--primary),color-mix(in_oklab,var(--primary)_80%,black))] dark:hover:text-primary-foreground motion-reduce:hover:transform-none",
        secondary:
          "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 motion-reduce:hover:transform-none",
        ghost:
          "hover:bg-accent hover:text-accent-foreground active:scale-[0.94] dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-lg gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-11 rounded-lg px-6 text-[0.95rem] has-[>svg]:px-4",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
