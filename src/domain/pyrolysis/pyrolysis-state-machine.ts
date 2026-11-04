/**
 * CarvoTrack — Máquina de Estados e Regras de Domínio da Pirólise (Carbonização)
 * 
 * Camada de Domínio Puro (Zero dependências externas / Funções Determinísticas).
 * Define as fases térmicas do ciclo de carbonização de madeira em fornos de alvenaria.
 */

import type { FurnaceOperationalStatus } from "@/types/furnace";

export type PyrolysisStageKey =
  | "idle"
  | "drying"
  | "carbonization"
  | "cooling"
  | "finished";

export interface PyrolysisStageDefinition {
  key: PyrolysisStageKey;
  name: string;
  defaultStatus: FurnaceOperationalStatus;
  targetTemperature: number;
  minOperatingTemp: number;
  maxOperatingTemp: number;
  targetProgressPercentage: number;
  description: string;
}

export const PYROLYSIS_THRESHOLDS = {
  DRYING_PROGRESS_LIMIT: 25,
  CARBONIZATION_PROGRESS_LIMIT: 55,
  COOLING_PROGRESS_LIMIT: 85,
  FINISHED_PROGRESS: 100,
  
  MAX_SAFE_CUPOLA_TEMP: 550, // Limite de risco de embalamento térmico (°C)
  COOLING_SAFE_UNLOAD_TEMP: 60, // Limite seguro para abertura e descarga (°C)
  AMBIENT_BASE_TEMP: 35, // Temperatura ambiente média do forno descarregado (°C)
} as const;

export const PYROLYSIS_STAGES: Record<PyrolysisStageKey, PyrolysisStageDefinition> = {
  idle: {
    key: "idle",
    name: "Aguardando Carga / Vazio",
    defaultStatus: "available",
    targetTemperature: 30,
    minOperatingTemp: 20,
    maxOperatingTemp: 45,
    targetProgressPercentage: 0,
    description: "Forno limpo e pronto para receber enfornamento de madeira.",
  },
  drying: {
    key: "drying",
    name: "Secagem e Desidratação",
    defaultStatus: "drying",
    targetTemperature: 240,
    minOperatingTemp: 100,
    maxOperatingTemp: 280,
    targetProgressPercentage: 40,
    description: "Evaporação da água livre e higroscópica da lenha até ~250°C.",
  },
  carbonization: {
    key: "carbonization",
    name: "Carbonização e Pirólise Ativa",
    defaultStatus: "carbonization",
    targetTemperature: 465,
    minOperatingTemp: 280,
    maxOperatingTemp: 520,
    targetProgressPercentage: 70,
    description: "Fase exotérmica e desprendimento de voláteis com formação do carbono fixo.",
  },
  cooling: {
    key: "cooling",
    name: "Resfriamento e Vedação",
    defaultStatus: "cooling",
    targetTemperature: 140,
    minOperatingTemp: 60,
    maxOperatingTemp: 280,
    targetProgressPercentage: 90,
    description: "Forno vedado com barro refratário; redução controlada da temperatura interna.",
  },
  finished: {
    key: "finished",
    name: "Concluído / Pronto para Descarga",
    defaultStatus: "finished",
    targetTemperature: 38,
    minOperatingTemp: 25,
    maxOperatingTemp: 60,
    targetProgressPercentage: 100,
    description: "Ciclo térmico totalmente concluído, forno frio e liberado para desfornamento.",
  },
};

export interface AdvanceStageResult {
  nextStage: string;
  nextStatus: FurnaceOperationalStatus;
  nextProgressPercentage: number;
  nextTargetTemperature: number;
  stageKey: PyrolysisStageKey;
}

/**
 * Calcula a próxima etapa do ciclo térmico com base no progresso atual da fornada.
 * Substitui os blocos de lógica dispersos em Fornos, Monitoramento e Detalhes de Forno.
 */
export function calculateNextPyrolysisStage(currentProgress: number): AdvanceStageResult {
  if (currentProgress < PYROLYSIS_THRESHOLDS.DRYING_PROGRESS_LIMIT) {
    const stage = PYROLYSIS_STAGES.drying;
    return {
      nextStage: stage.name,
      nextStatus: stage.defaultStatus,
      nextProgressPercentage: stage.targetProgressPercentage,
      nextTargetTemperature: stage.targetTemperature,
      stageKey: "drying",
    };
  }

  if (currentProgress < PYROLYSIS_THRESHOLDS.CARBONIZATION_PROGRESS_LIMIT) {
    const stage = PYROLYSIS_STAGES.carbonization;
    return {
      nextStage: stage.name,
      nextStatus: stage.defaultStatus,
      nextProgressPercentage: stage.targetProgressPercentage,
      nextTargetTemperature: stage.targetTemperature,
      stageKey: "carbonization",
    };
  }

  if (currentProgress < PYROLYSIS_THRESHOLDS.COOLING_PROGRESS_LIMIT) {
    const stage = PYROLYSIS_STAGES.cooling;
    return {
      nextStage: stage.name,
      nextStatus: stage.defaultStatus,
      nextProgressPercentage: stage.targetProgressPercentage,
      nextTargetTemperature: stage.targetTemperature,
      stageKey: "cooling",
    };
  }

  const stage = PYROLYSIS_STAGES.finished;
  return {
    nextStage: stage.name,
    nextStatus: stage.defaultStatus,
    nextProgressPercentage: stage.targetProgressPercentage,
    nextTargetTemperature: stage.targetTemperature,
    stageKey: "finished",
  };
}

/**
 * Identifica o estágio de pirólise compatível com a temperatura atual do forno.
 */
export function inferStageByTemperature(temperatureCelsius: number): PyrolysisStageDefinition {
  if (temperatureCelsius <= PYROLYSIS_THRESHOLDS.AMBIENT_BASE_TEMP) {
    return PYROLYSIS_STAGES.idle;
  }
  if (temperatureCelsius <= PYROLYSIS_STAGES.drying.maxOperatingTemp) {
    return PYROLYSIS_STAGES.drying;
  }
  if (temperatureCelsius <= PYROLYSIS_STAGES.carbonization.maxOperatingTemp) {
    return PYROLYSIS_STAGES.carbonization;
  }
  return PYROLYSIS_STAGES.cooling;
}

/**
 * Avalia se o forno está em condição de risco crítico de sobreaquecimento (> 550°C).
 */
export function isOverheatingAlert(temperatureCelsius: number): boolean {
  return temperatureCelsius >= PYROLYSIS_THRESHOLDS.MAX_SAFE_CUPOLA_TEMP;
}

/**
 * Avalia se o forno já está suficientemente frio para desfornamento seguro (< 60°C).
 */
export function isReadyForSafeUnload(temperatureCelsius: number, stage: PyrolysisStageKey): boolean {
  return (stage === "cooling" || stage === "finished") && temperatureCelsius <= PYROLYSIS_THRESHOLDS.COOLING_SAFE_UNLOAD_TEMP;
}
