import { FurnaceStatus } from "@/lib/constants";

export const mockDashboardData = {
  currentProduction: {
    value: 1284.5,
    unit: "t",
    status: "Operação normal",
  },
  orbits: [
    { label: "Produção", value: "1.284,5 t", change: "+12,5% hoje" },
    { label: "Fornos", value: "12", change: "em operação" },
    { label: "Rendimento", value: "32,8%", change: "médio" },
    { label: "CO₂ Reduzido", value: "18.492 t", change: "este mês" },
    { label: "Lotes", value: "24", change: "ativos" },
    { label: "Operação", value: "100%", change: "conformidade" },
  ],
  furnaces: {
    total: 18,
    active: 12,
    cooling: 2,
    stopped: 4,
    alert: 0,
  },
  environmental: {
    co2Reduced: 18492,
    change: "+8,7% vs mês passado",
    data: [
      { name: 'W1', value: 3000 },
      { name: 'W2', value: 3200 },
      { name: 'W3', value: 4800 },
      { name: 'W4', value: 7492 },
    ]
  },
  productionHistory: [
    { date: "14 Mai", value: 400 },
    { date: "15 Mai", value: 800 },
    { date: "16 Mai", value: 950 },
    { date: "17 Mai", value: 700 },
    { date: "18 Mai", value: 1100 },
    { date: "19 Mai", value: 1300 },
    { date: "20 Mai", value: 1284.5 },
  ],
  realtimeActivity: [
    { id: 1, name: "Forno 08", stage: "Carbonização", temp: "426°C", progress: 72, status: "active" as FurnaceStatus },
    { id: 2, name: "Forno 11", stage: "Resfriamento", temp: "108°C", progress: 35, status: "cooling" as FurnaceStatus },
    { id: 3, name: "Lote 024", stage: "Secagem", temp: "18%", progress: 15, status: "stopped" as FurnaceStatus },
    { id: 4, name: "Lote 025", stage: "Carbonização", temp: "362°C", progress: 65, status: "active" as FurnaceStatus },
  ]
};
