// Teste directo do Z.ai SDK a partir do directório do projecto
import ZAI from 'z-ai-web-dev-sdk'
try {
  const zai = await ZAI.create()
  const r = await zai.chat.completions.create({
    messages: [{ role: 'user', content: 'Responde apenas: OK' }],
  })
  console.log('SDK_OK:', r.choices[0]?.message?.content?.slice(0, 50))
} catch (e) {
  console.log('SDK_FAIL:', e.message)
}
