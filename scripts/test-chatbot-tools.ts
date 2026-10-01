/* Teste live das 3 ferramentas públicas do CarsaiBot (câmbio, tempo, wikipédia) */
async function fetchJson(url: string, ms = 6000): Promise<unknown> {
  try {
    const c = new AbortController()
    const tm = setTimeout(() => c.abort(), ms)
    const r = await fetch(url, { signal: c.signal, cache: 'no-store' })
    clearTimeout(tm)
    if (!r.ok) return null
    return await r.json()
  } catch { return null }
}
async function main() {
  const j = (await fetchJson('https://open.er-api.com/v6/latest/USD')) as { rates?: Record<string, number>; time_last_update_utc?: string } | null
  const r = j?.rates
  console.log('FX: 1 USD =', r?.MZN, 'MZN | 1 EUR =', r ? (r.MZN / r.EUR).toFixed(2) : '—', 'MZN |', j?.time_last_update_utc?.trim())

  const geo = (await fetchJson('https://geocoding-api.open-meteo.com/v1/search?name=Maputo&count=1&language=pt&format=json')) as { results?: { latitude: number; longitude: number; name: string; country?: string }[] } | null
  const g = geo?.results?.[0]
  console.log('GEO:', g?.name, g?.country, g?.latitude, g?.longitude)

  const w = (await fetchJson(`https://api.open-meteo.com/v1/forecast?latitude=${g?.latitude ?? -25.97}&longitude=${g?.longitude ?? 32.58}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`)) as { current?: Record<string, number> } | null
  console.log('WX:', w?.current?.temperature_2m, '°C | code', w?.current?.weather_code, '| hum', w?.current?.relative_humidity_2m, '% | vento', w?.current?.wind_speed_10m, 'km/h')

  const s = (await fetchJson('https://pt.wikipedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent('Samora Machel') + '&srlimit=1&format=json')) as { query?: { search?: { title: string }[] } } | null
  const title = s?.query?.search?.[0]?.title
  console.log('WIKI:', title)
  const sum = (await fetchJson('https://pt.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title || ''))) as { extract?: string } | null
  console.log('WIKI extract:', (sum?.extract || '').slice(0, 140), '…')
}
main()
