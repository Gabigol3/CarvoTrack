// ─── Fator de Balanço de Carbono ──────────────────────────────────────
// Fonte única para estimativas de CO₂ evitado, compartilhada entre o dashboard,
// relatórios (PDF/Excel) e demais módulos de sustentabilidade.
// Mantém o dashboard e os relatórios sempre com o mesmo número.

/** kg de CO₂ evitado por kg de carvão vegetal produzido (substituição de coque/carvão mineral). */
export const CO2_AVOIDED_KG_PER_KG_CHARCOAL = 1.4;

/** kg de CO₂e emitido no processo por kg de carvão vegetal produzido. */
export const CO2_PROCESS_EMISSION_KG_PER_KG_CHARCOAL = 0.18;

export function estimateCo2AvoidedKg(charcoalKg: number): number {
  return charcoalKg * CO2_AVOIDED_KG_PER_KG_CHARCOAL;
}
