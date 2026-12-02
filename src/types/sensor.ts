export type SensorStatus = "active" | "inactive" | "maintenance" | "defect";

export const SENSOR_STATUS_LABELS: Record<SensorStatus, string> = {
  active: "Ativo",
  inactive: "Inativo",
  maintenance: "Manutenção",
  defect: "Defeituoso",
};

export const SENSOR_STATUS_COLORS: Record<SensorStatus, { bg: string; text: string; dot: string }> = {
  active: { bg: "bg-verde-ambiental/10", text: "text-verde-ambiental", dot: "bg-verde-ambiental" },
  inactive: { bg: "bg-texto-secundario/10", text: "text-texto-secundario", dot: "bg-texto-secundario" },
  maintenance: { bg: "bg-ambar/10", text: "text-ambar", dot: "bg-ambar" },
  defect: { bg: "bg-red-500/10", text: "text-red-500", dot: "bg-red-500" },
};

export const SENSOR_UNIT_OPTIONS = [
  { value: "°C", label: "Celsius (°C)" },
  { value: "°F", label: "Fahrenheit (°F)" },
  { value: "K", label: "Kelvin (K)" },
  { value: "%", label: "Umidade / Percentual (%)" },
  { value: "bar", label: "Pressão (bar)" },
  { value: "ppm", label: "Concentração de Gases (ppm)" },
] as const;

export interface Sensor {
  id: string;
  name: string;
  code: string;
  type: string;
  manufacturer: string;
  model: string;
  serialNumber: string;
  unit: string;
  maxTemperature?: number | null;
  precision: string;
  status: SensorStatus;
  notes: string;
  furnaceId: string | null;
  lastReading: number | null;
  lastCommunication: string | null;
  createdAt: string;

  // Calibração Metrológica & Telemetria (Plano 09)
  tempOffset?: number;             // Offset de calibração metrológica em °C
  calibrationDueDate?: string;     // Data de validade da calibração RBC
  calibrationCertificate?: string; // Número do laudo / certificado RBC
}

