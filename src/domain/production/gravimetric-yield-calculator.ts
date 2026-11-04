/**
 * CarvoTrack — Calculadora e Regras de Domínio de Rendimento Gravimétrico e Produção
 * 
 * Camada de Domínio Puro (Zero dependências externas / Funções Determinísticas).
 * Implementa as fórmulas estequiométricas e balanço de massa da produção de carvão vegetal.
 */

export const PRODUCTION_BENCHMARKS = {
  DEFAULT_TARGET_YIELD_PERCENTAGE: 33.0, // Meta industrial padrão nacional (33%)
  EXCELLENT_YIELD_THRESHOLD: 34.0,
  GOOD_YIELD_THRESHOLD: 31.0,
  WARNING_YIELD_THRESHOLD: 28.0,
  
  // Densidade básica média de eucalipto para carvoaria (kg/m³)
  DEFAULT_WOOD_BASIC_DENSITY_KG_M3: 500,
  // Fator médio estéreo -> metro cúbico sólido (fator de empilhamento)
  DEFAULT_STACKING_FACTOR: 0.68,
} as const;

export type YieldClassification = "EXCELLENT" | "GOOD" | "REGULAR" | "CRITICAL";

export interface GravimetricYieldInput {
  woodGrossMassKg?: number; // Massa verde total (kg)
  woodVolumeStere?: number; // Volume enfornado (estéreos)
  woodMoisturePercentage: number; // Teor de umidade base úmida (%)
  charcoalMassKg: number; // Carvão líquido obtido na balança (kg)
}

export interface GravimetricYieldAnalysis {
  dryWoodMassKg: number;
  charcoalMassKg: number;
  yieldPercentage: number; // Rendimento Gravimétrico (%)
  differenceFromTarget: number; // Delta vs Meta (33%)
  classification: YieldClassification;
  specificConsumptionSterePerTon?: number; // Consumo específico (estéreos/t de carvão)
  statusMessage: string;
}

/**
 * Calcula a massa seca de madeira descontando o teor de umidade base úmida.
 * Fórmula: M_seca = M_verde * (1 - (U / 100))
 */
export function calculateDryWoodMass(
  grossWoodMassKg: number,
  moisturePercentage: number
): number {
  if (grossWoodMassKg <= 0) return 0;
  const clampedMoisture = Math.max(0, Math.min(moisturePercentage, 99.9));
  return grossWoodMassKg * (1 - clampedMoisture / 100);
}

/**
 * Converte volume enfornado em estéreos para massa estimada em kg.
 * Fórmula: Massa = Volume(st) * Fator_Empilhamento * Densidade_Basica(kg/m³)
 */
export function estimateWoodMassFromStere(
  volumeStere: number,
  stackingFactor = PRODUCTION_BENCHMARKS.DEFAULT_STACKING_FACTOR,
  basicDensity = PRODUCTION_BENCHMARKS.DEFAULT_WOOD_BASIC_DENSITY_KG_M3
): number {
  if (volumeStere <= 0) return 0;
  const solidVolumeM3 = volumeStere * stackingFactor;
  return solidVolumeM3 * basicDensity;
}

/**
 * Calcula o Rendimento Gravimétrico (%)
 * Fórmula: RG (%) = (Massa de Carvão / Massa de Madeira Seca) * 100
 */
export function calculateGravimetricYieldPercentage(
  charcoalKg: number,
  dryWoodKg: number
): number {
  if (dryWoodKg <= 0 || charcoalKg <= 0) return 0;
  const rawYield = (charcoalKg / dryWoodKg) * 100;
  return Number(rawYield.toFixed(2));
}

/**
 * Calcula o Consumo Específico de Madeira (estéreos por tonelada de carvão vegetal).
 * Fórmula: CE = Volume(st) / (Massa_Carvão(kg) / 1000)
 */
export function calculateSpecificWoodConsumption(
  volumeStere: number,
  charcoalKg: number
): number | undefined {
  if (volumeStere <= 0 || charcoalKg <= 0) return undefined;
  const charcoalTons = charcoalKg / 1000;
  return Number((volumeStere / charcoalTons).toFixed(2));
}

/**
 * Classifica o desempenho da fornada frente à meta técnica operacional.
 */
export function classifyYield(
  yieldPercentage: number,
  targetPercentage = PRODUCTION_BENCHMARKS.DEFAULT_TARGET_YIELD_PERCENTAGE
): { classification: YieldClassification; statusMessage: string } {
  if (yieldPercentage >= PRODUCTION_BENCHMARKS.EXCELLENT_YIELD_THRESHOLD) {
    return {
      classification: "EXCELLENT",
      statusMessage: "Rendimento excelente: controle de ar e pirólise em condições ideais.",
    };
  }
  if (yieldPercentage >= PRODUCTION_BENCHMARKS.GOOD_YIELD_THRESHOLD) {
    return {
      classification: "GOOD",
      statusMessage: "Rendimento dentro da faixa esperada para a espécie e umidade.",
    };
  }
  if (yieldPercentage >= PRODUCTION_BENCHMARKS.WARNING_YIELD_THRESHOLD) {
    return {
      classification: "REGULAR",
      statusMessage: "Rendimento abaixo da meta. Possível excesso de entrada de ar ou lenha muito úmida.",
    };
  }
  return {
    classification: "CRITICAL",
    statusMessage: "Rendimento crítico. Indício de queima de carvão por vazamento refratário ou sobreaquecimento.",
  };
}

/**
 * Análise completa de rendimento gravimétrico a partir dos dados de entrada de madeira e descarga de carvão.
 */
export function analyzeBatchGravimetricYield(
  input: GravimetricYieldInput,
  targetYield = PRODUCTION_BENCHMARKS.DEFAULT_TARGET_YIELD_PERCENTAGE
): GravimetricYieldAnalysis {
  let grossWood = input.woodGrossMassKg ?? 0;
  if (grossWood <= 0 && input.woodVolumeStere && input.woodVolumeStere > 0) {
    grossWood = estimateWoodMassFromStere(input.woodVolumeStere);
  }

  const dryWood = calculateDryWoodMass(grossWood, input.woodMoisturePercentage);
  const yieldPct = calculateGravimetricYieldPercentage(input.charcoalMassKg, dryWood);
  const { classification, statusMessage } = classifyYield(yieldPct, targetYield);
  const specificConsumption = input.woodVolumeStere
    ? calculateSpecificWoodConsumption(input.woodVolumeStere, input.charcoalMassKg)
    : undefined;

  return {
    dryWoodMassKg: Math.round(dryWood),
    charcoalMassKg: input.charcoalMassKg,
    yieldPercentage: yieldPct,
    differenceFromTarget: Number((yieldPct - targetYield).toFixed(2)),
    classification,
    specificConsumptionSterePerTon: specificConsumption,
    statusMessage,
  };
}
