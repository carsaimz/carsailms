// Carsai LMS — Renderização de Markdown nas respostas do CarsaiBot
'use client'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

/** Estilos compactos e consistentes com o widget — suporta GFM (tabelas, listas, código). */
export function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: (p) => <p className="mb-2 last:mb-0 leading-relaxed" {...p} />,
        a: (p) => <a {...p} target="_blank" rel="noreferrer" className="text-orange-600 underline underline-offset-2 break-all" />,
        ul: (p) => <ul className="list-disc pl-4 my-2 space-y-1" {...p} />,
        ol: (p) => <ol className="list-decimal pl-4 my-2 space-y-1" {...p} />,
        li: (p) => <li className="leading-relaxed" {...p} />,
        strong: (p) => <strong className="font-semibold" {...p} />,
        em: (p) => <em className="italic" {...p} />,
        h1: (p) => <h1 className="font-bold text-base mt-2 mb-1" {...p} />,
        h2: (p) => <h2 className="font-bold text-[15px] mt-2 mb-1" {...p} />,
        h3: (p) => <h3 className="font-semibold text-sm mt-2 mb-1" {...p} />,
        blockquote: (p) => <blockquote className="border-l-2 border-orange-500/50 pl-2.5 my-2 italic text-muted-foreground" {...p} />,
        code: ({ className, children, ...props }) => {
          const isBlock = /language-/.test(className || '')
          if (isBlock) {
            return <code className="block bg-stone-950 text-stone-100 rounded-lg p-2.5 my-2 text-xs overflow-x-auto font-mono" {...props}>{children}</code>
          }
          return <code className="bg-secondary px-1 py-0.5 rounded text-[12px] font-mono" {...props}>{children}</code>
        },
        pre: (p) => <pre className="my-2" {...p} />,
        hr: () => <hr className="my-2 border-border" />,
        table: (p) => (
          <div className="overflow-x-auto my-2 rounded-lg border">
            <table className="w-full text-xs" {...p} />
          </div>
        ),
        thead: (p) => <thead className="bg-secondary/60" {...p} />,
        th: (p) => <th className="px-2 py-1.5 text-left font-semibold border-b" {...p} />,
        td: (p) => <td className="px-2 py-1.5 border-b last:border-b-0 align-top" {...p} />,
      }}
    >
      {children}
    </ReactMarkdown>
  )
}
