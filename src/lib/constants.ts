export const COLORS = {
  carvaoProfundo: "#0D0C0A",
  carvao: "#141310",
  superficie: "#1B1915",
  superficieElevada: "#242019",
  madeira: "#30251C",
  madeiraClara: "#6B4930",
  brasa: "#C86B32",
  ambar: "#D99A45",
  verdeMusgo: "#667A4A",
  verdeAmbiental: "#849B62",
  texto: "#E8E3D9",
  textoSecundario: "#918B82",
} as const;

export type FurnaceStatus = "active" | "cooling" | "stopped" | "alert" | "offline";

export const FURNACE_STATUS_COLORS: Record<FurnaceStatus, string> = {
  active: "bg-verde-ambiental",
  cooling: "bg-ambar",
  stopped: "bg-texto-secundario",
  alert: "bg-red-500",
  offline: "bg-zinc-700",
};
