// Carsai Academy — v2.111: MODO MANUTENÇÃO (helper partilhado)
// «página de manutenção com duração, configuração de duração, login apenas admin».
// Leitura pura das settings — usada pelo gate do router, pelo login e pelo admin.
export function maintenanceActive(settings: Record<string, unknown> | null | undefined): boolean {
  if (!settings || settings.maintenance_mode !== true) return false
  const raw = settings.maintenance_until
  if (!raw) return true // ligado sem fim definido — até desligar
  const until = new Date(String(raw))
  if (Number.isNaN(until.getTime())) return true
  return until.getTime() > Date.now()
}
