// Carsai Academy — v2.144.0 (AY/AZ): número de MEMBRO (matrícula) — módulo NEUTRO
// (sem React) para ser usado no cliente (crachás/carteirinha) E no servidor
// (histórico escolar, rota /api/transcript/pdf).
// EN: member badge number — dependency-free module shared by client (ID cards)
//     and server (transcript PDF).
/** Número de matrícula — derivado do id do membro (estável). */
export function badgeNumber(id: string): string {
  const hex = id.replace(/[^0-9a-zA-Z]/g, '').toUpperCase()
  return `MZ-${(hex.slice(0, 3) || '000')}-${(hex.slice(3, 7) || '0000')}`
}
