// Carsai Academy — v2.13: voz do CarsaiBot — Speech-to-Text (SDK Z.ai, backend only)
// POST { audio: base64 } → { text }. Limite ~3.5 MB de áudio binário.
import { NextRequest, NextResponse } from 'next/server'
import { guard } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function POST(req: NextRequest) {
  const limited = guard(req, 'stt', 20, 5 * 60_000)
  if (limited) return limited

  const body = await req.json().catch(() => ({}))
  let audio = String((body as { audio?: string }).audio || '').trim()
  if (!audio) return NextResponse.json({ error: 'Áudio em falta' }, { status: 400 })
  // aceita data URLs ("data:audio/webm;base64,....")
  if (audio.startsWith('data:')) audio = audio.slice(audio.indexOf(',') + 1)
  // ~3.5 MB binário → ~4.7 MB base64
  if (audio.length > 4_700_000) return NextResponse.json({ error: 'Gravação demasiado longa (máx. ~2 minutos)' }, { status: 413 })

  try {
    const ZAI = (await import('z-ai-web-dev-sdk')).default
    const zai = await ZAI.create()
    const response = await zai.audio.asr.create({ file_base64: audio })
    const text = String((response as { text?: string })?.text || '').trim()
    return NextResponse.json({ text })
  } catch (e) {
    console.error('[stt]', e instanceof Error ? e.message : e)
    return NextResponse.json({ error: 'Não foi possível reconhecer a voz neste momento' }, { status: 503 })
  }
}
