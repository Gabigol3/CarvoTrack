// ─── Alertas Operacionais do Dashboard ───────────────────────────────
// Lógica pura que transforma dados reais (fornos, lotes, sensores, manutenção)
// em alertas priorizados. Limites vêm das Configurações do sistema, nunca fixos.

import type { Furnace, FurnaceMaintenanceStatus, FurnaceOperationalStatus } from "@/types/furnace";
import type { Lot } from "@/types/lot";
import type { Sensor } from "@/types/sensor";
import type { FurnaceSystemConfig } from "@/lib/system-settings";

export type AlertSeverity = "critical" | "warning" | "info";
export type AlertCategory = "thermal" | "stock" | "maintenance" | "telemetry" | "sensor";

export interface OperationalAlert {
  id: string;
  severity: AlertSeverity;
  category: AlertCategory;
  title: string;
  description: string;
  href: string;
}

export interface BuildAlertsInput {
  furnaces: Furnace[];
  lots: Lot[];
  sensors: Sensor[];
  maintenance: FurnaceMaintenanceStatus[];
  furnaceConfig: FurnaceSystemConfig;
  now?: Date;
}

/** Fornos com carga/fogo em andamento (possuem leitura térmica relevante). */
const THERMAL_STATUSES: FurnaceOperationalStatus[] = [
  "drying",
  "carbonization",
  "producing",
  "cooling",
  "alert",
];

/** Fornos capazes de consumir lenha (exclui desativados e em manutenção). */
const CONSUMING_EXCLUDED: FurnaceOperationalStatus[] = ["disabled", "maintenance"];

const SEVERITY_ORDER: Record<AlertSeverity, number> = { critical: 0, warning: 1, info: 2 };

/** Temperatura que dispara aviso: ponto médio entre a temperatura ideal e o limite máximo. */
export function getThermalWarningTemp(config: FurnaceSystemConfig): number {
  return config.idealTemp + (config.maxTemp - config.idealTemp) / 2;
}

/** Lenha disponível no pátio (kg): saldo dos lotes ainda não carbonizados. */
export function getYardStockKg(lots: Lot[]): number {
  return lots
    .filter((lot) => lot.status === "available")
    .reduce((acc, lot) => acc + (lot.remainingWeightKg ?? lot.initialWeightKg ?? 0), 0);
}

/** Consumo diário estimado de lenha (kg/dia): capacidade dos fornos aptos dividida pelo ciclo completo. */
export function getDailyWoodConsumptionKg(furnaces: Furnace[], config: FurnaceSystemConfig): number {
  const cycleDays = (config.dryingHours + config.carbonizationHours + config.coolingHours) / 24;
  if (cycleDays <= 0) return 0;
  const capacityKg = furnaces
    .filter((f) => !CONSUMING_EXCLUDED.includes(f.status))
    .reduce((acc, f) => acc + f.capacityKg, 0);
  return capacityKg / cycleDays;
}

const numberFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

export function buildOperationalAlerts({
  furnaces,
  lots,
  sensors,
  maintenance,
  furnaceConfig,
  now = new Date(),
}: BuildAlertsInput): OperationalAlert[] {
  const alerts: OperationalAlert[] = [];
  const warnTemp = getThermalWarningTemp(furnaceConfig);

  // 1. Anomalia térmica ──────────────────────────────────────────────
  for (const furnace of furnaces) {
    if (!THERMAL_STATUSES.includes(furnace.status)) continue;
    const temp = furnace.currentTemperature;

    if (temp !== null && temp > furnaceConfig.maxTemp) {
      alerts.push({
        id: `thermal-critical-${furnace.id}`,
        severity: "critical",
        category: "thermal",
        title: `${furnace.name} • Temperatura Crítica`,
        description: `${temp}°C acima do limite máximo de ${furnaceConfig.maxTemp}°C. Verifique as entradas de ar e considere o abafamento.`,
        href: `/fornos/${furnace.id}`,
      });
    } else if (furnace.status === "alert") {
      alerts.push({
        id: `thermal-status-${furnace.id}`,
        severity: "critical",
        category: "thermal",
        title: `${furnace.name} • Em Alerta`,
        description:
          temp !== null
            ? `Forno em estado de alerta com leitura de ${temp}°C. Requer inspeção do operador.`
            : "Forno em estado de alerta. Requer inspeção do operador.",
        href: `/fornos/${furnace.id}`,
      });
    } else if (temp !== null && temp > warnTemp && furnace.status !== "cooling") {
      alerts.push({
        id: `thermal-warning-${furnace.id}`,
        severity: "warning",
        category: "thermal",
        title: `${furnace.name} • Temperatura Elevada`,
        description: `${temp}°C acima da faixa de atenção (${numberFormat.format(warnTemp)}°C). Limite máximo: ${furnaceConfig.maxTemp}°C.`,
        href: `/fornos/${furnace.id}`,
      });
    }
  }

  // 2. Estoque de biomassa ───────────────────────────────────────────
  const dailyConsumptionKg = getDailyWoodConsumptionKg(furnaces, furnaceConfig);
  if (dailyConsumptionKg > 0) {
    const stockKg = getYardStockKg(lots);
    const daysLeft = stockKg / dailyConsumptionKg;

    if (stockKg <= 0) {
      alerts.push({
        id: "stock-empty",
        severity: "critical",
        category: "stock",
        title: "Pátio sem Lenha Disponível",
        description: "Nenhum lote disponível no pátio para abastecer os fornos. Registre a entrada de nova biomassa.",
        href: "/lotes",
      });
    } else if (daysLeft < 3) {
      alerts.push({
        id: "stock-critical",
        severity: "critical",
        category: "stock",
        title: "Estoque de Lenha Crítico",
        description: `Saldo de ${numberFormat.format(stockKg / 1000)} t cobre cerca de ${numberFormat.format(daysLeft)} dia(s) de operação.`,
        href: "/lotes",
      });
    } else if (daysLeft < 7) {
      alerts.push({
        id: "stock-warning",
        severity: "warning",
        category: "stock",
        title: "Estoque de Lenha em Atenção",
        description: `Saldo de ${numberFormat.format(stockKg / 1000)} t cobre cerca de ${numberFormat.format(daysLeft)} dias de operação.`,
        href: "/lotes",
      });
    }
  }

  // 3. Manutenção refratária ─────────────────────────────────────────
  const interval = furnaceConfig.preventiveMaintenanceInterval;
  const advance = furnaceConfig.preventiveAlertAdvance;
  if (interval > 0) {
    for (const status of maintenance) {
      const furnace = furnaces.find((f) => f.id === status.furnaceId);
      if (!furnace || furnace.status === "disabled") continue;

      if (status.batchesSinceMaintenance >= interval) {
        alerts.push({
          id: `maintenance-overdue-${furnace.id}`,
          severity: "critical",
          category: "maintenance",
          title: `${furnace.name} • Vistoria Vencida`,
          description: `${status.batchesSinceMaintenance} fornadas desde a última manutenção (intervalo preventivo: ${interval}).`,
          href: `/fornos/${furnace.id}`,
        });
      } else if (status.batchesSinceMaintenance >= interval - advance) {
        alerts.push({
          id: `maintenance-due-${furnace.id}`,
          severity: "warning",
          category: "maintenance",
          title: `${furnace.name} • Vistoria Próxima`,
          description: `${status.batchesSinceMaintenance} de ${interval} fornadas desde a última manutenção. Programe a inspeção refratária.`,
          href: `/fornos/${furnace.id}`,
        });
      }
    }
  }

  // 4. Telemetria e sensores ─────────────────────────────────────────
  const offlineFurnaces = furnaces.filter(
    (f) => THERMAL_STATUSES.includes(f.status) && f.status !== "alert" && !f.sensorOnline
  );
  if (offlineFurnaces.length > 0) {
    alerts.push({
      id: "telemetry-offline",
      severity: "warning",
      category: "telemetry",
      title: "Fornos sem Telemetria",
      description: `${offlineFurnaces.map((f) => f.name).join(", ")} operando sem sensor online. Leituras térmicas indisponíveis.`,
      href: "/monitoramento",
    });
  }

  const defectiveSensors = sensors.filter((s) => s.status === "defect");
  if (defectiveSensors.length > 0) {
    alerts.push({
      id: "sensor-defect",
      severity: "warning",
      category: "sensor",
      title: `${defectiveSensors.length} Sensor(es) Defeituoso(s)`,
      description: `${defectiveSensors.map((s) => s.name).join(", ")} precisam de substituição ou reparo.`,
      href: "/sensores",
    });
  }

  const expiredCalibration = sensors.filter(
    (s) =>
      s.status !== "inactive" &&
      s.calibrationDueDate &&
      new Date(s.calibrationDueDate).getTime() < now.getTime()
  );
  if (expiredCalibration.length > 0) {
    alerts.push({
      id: "sensor-calibration",
      severity: "warning",
      category: "sensor",
      title: `${expiredCalibration.length} Calibração(ões) Vencida(s)`,
      description: `${expiredCalibration.map((s) => s.name).join(", ")} com laudo metrológico expirado.`,
      href: "/sensores",
    });
  }

  // 5. Fornos em manutenção (informativo) ───────────────────────────
  const inMaintenance = furnaces.filter((f) => f.status === "maintenance");
  if (inMaintenance.length > 0) {
    alerts.push({
      id: "maintenance-active",
      severity: "info",
      category: "maintenance",
      title: `${inMaintenance.length} Forno(s) em Manutenção`,
      description: `${inMaintenance.map((f) => f.name).join(", ")} fora da escala de produção até a liberação técnica.`,
      href: "/fornos",
    });
  }

  return alerts.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
}
