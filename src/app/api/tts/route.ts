// Carsai Academy — v2.13: voz do CarsaiBot — Text-to-Speech (SDK Z.ai, backend only)
// POST { text, voice? } → audio/wav (binário). Máx. ~950 chars por pedido.
import { NextRequest, NextResponse } from 'next/server'
import { guard } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const VOICES = ['tongtong', 'chuichui', 'xiaochen', 'jam', 'kazi', 'douji', 'luodo']

export async function POST(req: NextRequest) {
  const limited = guard(req, 'tts', 20, 5 * 60_000)
  if (limited) return limited

  const body = await req.json().catch(() => ({}))
  let text = String((body as { text?: string }).text || '').trim()
  if (!text) return NextResponse.json({ error: 'Texto em falta' }, { status: 400 })

  // limpeza para voz: markdown/URLs/emojis → texto plano; limite da API é 1024 chars
  text = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[#*_>|~]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 950)
  if (!text) return NextResponse.json({ error: 'Sem texto legível para voz' }, { status: 400 })

  const voice = VOICES.includes(String((body as { voice?: string }).voice)) ? String((body as { voice?: string }).voice) : 'tongtong'

  try {
    const ZAI = (await import('z-ai-web-dev-sdk')).default
    const zai = await ZAI.create()
    const response = await zai.audio.tts.create({
      input: text,
      voice: voice as never,
      speed: 1.0,
      response_format: 'wav',
      stream: false,
    })
    const arrayBuffer = await response.arrayBuffer()
    const buffer = Buffer.from(new Uint8Array(arrayBuffer))
    if (!buffer.length) throw new Error('áudio vazio')
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: { 'Content-Type': 'audio/wav', 'Content-Length': String(buffer.length), 'Cache-Control': 'no-store' },
    })
  } catch (e) {
    console.error('[tts]', e instanceof Error ? e.message : e)
    return NextResponse.json({ error: 'Voz indisponível neste momento' }, { status: 503 })
  }
}
