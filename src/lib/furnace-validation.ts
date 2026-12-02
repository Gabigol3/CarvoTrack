import type { FurnaceOperationalStatus } from "@/types/furnace";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Valida se o peso do lote de madeira é compatível com a capacidade do forno.
 * Mantém a regra única para uso tanto no cliente (modais) quanto no servidor (actions).
 */
export function validateFurnaceLotCapacity(
  furnaceCapacityKg: number | null | undefined,
  lotWeightKg: number | null | undefined
): { valid: boolean; message?: string } {
  const capacity = Number(furnaceCapacityKg ?? 0);
  const weight = Number(lotWeightKg ?? 0);

  if (capacity > 0 && weight > capacity) {
    const lotTonnes = (weight / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
    const furnaceTonnes = (capacity / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
    return {
      valid: false,
      message: `O lote selecionado (${lotTonnes}t / ${weight.toLocaleString("pt-BR")} kg) excede a capacidade máxima do forno (${furnaceTonnes}t / ${capacity.toLocaleString("pt-BR")} kg).`,
    };
  }

  return { valid: true };
}

/**
 * Calcula quantos dias de queima foram programados para a batelada.
 */
export function getPlannedBurnDays(
  operationStartedAt: string | null | undefined,
  estimatedCompletionAt: string | null | undefined
): number {
  if (!operationStartedAt || !estimatedCompletionAt) return 3;
  const start = new Date(operationStartedAt).getTime();
  const end = new Date(estimatedCompletionAt).getTime();
  if (isNaN(start) || isNaN(end) || end <= start) return 3;
  return Math.max(1, Math.round((end - start) / MS_PER_DAY));
}

/**
 * Estima a temperatura de pico esperada conforme a quantidade de dias de queima
 * e compara com o limite máximo configurado no forno.
 */
export function estimatePeakTemperatureForDays(
  burnDays: number,
  maxTemp: number | null | undefined = 500
): { peakTemp: number; maxTemp: number; isOverheating: boolean } {
  const effectiveMax = Number(maxTemp && maxTemp > 0 ? maxTemp : 500);
  const days = Math.max(1, burnDays);

  // Curva base: 1-3 dias mantém faixa segura (~420-460°C).
  // Acima de 3 dias, o acúmulo térmico prolongado eleva o pico progressivamente.
  const peakTemp =
    days <= 3
      ? 400 + days * 20
      : Math.round(460 + (days - 3) * 42);

  return {
    peakTemp,
    maxTemp: effectiveMax,
    isOverheating: peakTemp > effectiveMax,
  };
}

/**
 * Calcula automaticamente a etapa, status, progresso e temperatura simulada
 * com base no tempo decorrido e no limite térmico do forno.
 */
export function computeTimedCarbonizationState(params: {
  operationStartedAt: string | null | undefined;
  estimatedCompletionAt: string | null | undefined;
  maxTemperature?: number | null;
  nowMs?: number;
}): {
  progressPercentage: number;
  status: FurnaceOperationalStatus;
  stage: string;
  simulatedTemperature: number;
  plannedDays: number;
  isOverheating: boolean;
} {
  const now = params.nowMs ?? Date.now();
  const effectiveMax = Number(params.maxTemperature && params.maxTemperature > 0 ? params.maxTemperature : 500);

  const startMs = params.operationStartedAt ? new Date(params.operationStartedAt).getTime() : now;
  const endMs = params.estimatedCompletionAt
    ? new Date(params.estimatedCompletionAt).getTime()
    : startMs + 3 * MS_PER_DAY;

  const totalMs = Math.max(MS_PER_DAY, endMs - startMs);
  const plannedDays = Math.max(1, Math.round(totalMs / MS_PER_DAY));
  const elapsedMs = Math.max(0, now - startMs);
  const ratio = Math.min(1, elapsedMs / totalMs);
  const progressPercentage = Math.min(100, Math.max(15, Math.round(15 + ratio * 85)));

  const { peakTemp } = estimatePeakTemperatureForDays(plannedDays, effectiveMax);

  // Simulação relativa da temperatura ao longo do ciclo
  let simulatedTemperature = 150;
  if (progressPercentage < 25) {
    // Carregamento e Ignição: 150°C -> 260°C
    const t = (progressPercentage - 15) / 10;
    simulatedTemperature = Math.round(150 + t * 110);
  } else if (progressPercentage < 50) {
    // Secagem: 260°C -> 360°C
    const t = (progressPercentage - 25) / 25;
    simulatedTemperature = Math.round(260 + t * 100);
  } else if (progressPercentage < 80) {
    // Carbonização / Pirólise: 360°C -> peakTemp (pode superar maxTemperature se muitos dias)
    const t = (progressPercentage - 50) / 30;
    simulatedTemperature = Math.round(360 + t * (peakTemp - 360));
  } else if (progressPercentage < 100) {
    // Resfriamento Controlado: peakTemp -> 65°C
    const t = (progressPercentage - 80) / 20;
    simulatedTemperature = Math.round(peakTemp - t * (peakTemp - 65));
  } else {
    simulatedTemperature = 36;
  }

  const isOverheating = simulatedTemperature > effectiveMax;

  let status: FurnaceOperationalStatus = "producing";
  let stage = "Carregamento e Ignição";

  if (progressPercentage >= 100) {
    status = "finished";
    stage = "Concluído / Pronto para Descarga";
  } else if (isOverheating) {
    status = "alert";
    stage = `Superaquecimento (${simulatedTemperature}°C > ${effectiveMax}°C)`;
  } else if (progressPercentage >= 80) {
    status = "cooling";
    stage = "Resfriamento Controlado";
  } else if (progressPercentage >= 50) {
    status = "carbonization";
    stage = "Carbonização / Pirólise";
  } else if (progressPercentage >= 25) {
    status = "drying";
    stage = "Secagem da Madeira";
  } else {
    status = "loading";
    stage = "Carregamento e Ignição";
  }

  return {
    progressPercentage,
    status,
    stage,
    simulatedTemperature,
    plannedDays,
    isOverheating,
  };
}
