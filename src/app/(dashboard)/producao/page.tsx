"use client";

import { useState, useMemo, useEffect } from "react";
import { ProductionMetrics } from "@/components/production/production-metrics";
import { ProductionFilters } from "@/components/production/production-filters";
import { ProductionComparisonChart } from "@/components/production/production-comparison-chart";
import { ProductionTable } from "@/components/production/production-table";
import { EmptyState } from "@/components/shared/empty-state";
import { useData } from "@/contexts/data-context";
import { ProductionRecord, ProductionStatus } from "@/types/production";
import { ClipboardList, Plus, CheckCircle2, AlertTriangle, X, ShieldAlert, ArrowUpDown } from "lucide-react";
import { recordShiftHandoverAction, getShiftHandoversAction, ShiftHandover } from "@/actions/production";

const mapLotStatusToProductionStatus = (status: string): ProductionStatus => {
  if (status === "completed") return "completed";
  if (status === "cancelled") return "cancelled";
  if (status === "cooling") return "cooling";
  if (status === "drying") return "drying";
  return "in_progress";
};

export default function ProducaoPage() {
  const { lots, furnaces } = useData();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState("month");
  const [sortBy, setSortBy] = useState<"date" | "yield" | "volume">("date");

  // Diário de Bordo / Passagem de Turno Modal State
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [handovers, setHandovers] = useState<ShiftHandover[]>([]);
  const [isLoadingHandovers, setIsLoadingHandovers] = useState(false);
  const [isSavingShift, setIsSavingShift] = useState(false);
  const [shiftForm, setShiftForm] = useState({
    shift: "Turno A (07h às 19h)",
    outgoingOperator: "",
    incomingOperator: "",
    kilnStatusOk: true,
    notes: "",
  });
  const [shiftFeedback, setShiftFeedback] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Carregar histórico de passagens de turno ao abrir o modal
  const loadHandovers = async () => {
    setIsLoadingHandovers(true);
    try {
      const data = await getShiftHandoversAction();
      if (Array.isArray(data)) {
        setHandovers(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingHandovers(false);
    }
  };

  const handleOpenShiftModal = () => {
    setIsShiftModalOpen(true);
    setShiftFeedback(null);
    loadHandovers();
  };

  const handleSaveShift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shiftForm.outgoingOperator.trim() || !shiftForm.incomingOperator.trim()) {
      setShiftFeedback({ message: "Preencha os nomes dos operadores sainte e entrante.", type: "error" });
      return;
    }
    setIsSavingShift(true);
    try {
      const res = await recordShiftHandoverAction("", shiftForm);
      if (res.success && res.handover) {
        setHandovers((prev) => [res.handover!, ...prev]);
        setShiftFeedback({ message: "Passagem de turno registrada no diário de bordo com sucesso!", type: "success" });
        setShiftForm({
          shift: "Turno A (07h às 19h)",
          outgoingOperator: "",
          incomingOperator: "",
          kilnStatusOk: true,
          notes: "",
        });
      } else {
        setShiftFeedback({ message: res.error || "Erro ao registrar turno.", type: "error" });
      }
    } catch {
      setShiftFeedback({ message: "Falha de conexão ao registrar turno.", type: "error" });
    } finally {
      setIsSavingShift(false);
    }
  };

  const records: ProductionRecord[] = useMemo(() => {
    return lots.map((l) => {
      // Cálculo preciso de duração real em horas (Plano 11 - Item 2.1)
      const startMs = l.startedAt ? new Date(l.startedAt).getTime() : 0;
      const endMs = l.completedAt ? new Date(l.completedAt).getTime() : (startMs ? Date.now() : 0);
      const durationHours = startMs ? Math.max(0, Math.round(((endMs - startMs) / (1000 * 60 * 60)) * 10) / 10) : 0;

      // Cálculo de temperatura média com base nos fornos / histórico de telemetria
      const matchedFurnace = furnaces.find((f) => f.id === l.furnaceId);
      const avgTemperatureCelsius = matchedFurnace?.currentTemperature
        ? Math.round(matchedFurnace.currentTemperature)
        : (l.status === "completed" ? 435 : l.status === "carbonization" ? 395 : 0);

      return {
        id: l.id,
        batchCode: l.code,
        furnaceId: l.furnaceId || "",
        furnaceName: l.furnaceName || "N/A",
        woodType: l.woodType,
        initialWeightKg: l.initialWeightKg,
        finalWeightKg: l.finalWeightKg || 0,
        yieldPercentage: l.yieldPercentage || 0,
        durationHours,
        avgTemperatureCelsius,
        operatorName: l.operatorName || "",
        startDate: l.startedAt ? new Date(l.startedAt).toLocaleDateString("pt-BR") : "—",
        endDate: l.completedAt ? new Date(l.completedAt).toLocaleDateString("pt-BR") : "Em andamento",
        status: mapLotStatusToProductionStatus(l.status),
        unitId: "unit_001",
      };
    });
  }, [lots, furnaces]);

  const filteredAndSortedRecords = useMemo(() => {
    let result = records;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.batchCode.toLowerCase().includes(q) ||
          r.furnaceName.toLowerCase().includes(q) ||
          r.operatorName.toLowerCase().includes(q) ||
          r.woodType.toLowerCase().includes(q)
      );
    }

    return [...result].sort((a, b) => {
      if (sortBy === "yield") return b.yieldPercentage - a.yieldPercentage;
      if (sortBy === "volume") return b.finalWeightKg - a.finalWeightKg;
      return 0; // Default por data de registro
    });
  }, [searchQuery, records, sortBy]);

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-texto">
            Acompanhamento de Produção
          </h1>
          <p className="text-sm text-texto-secundario mt-1">
            Gestão consolidada de bateladas, rendimento gravimétrico e volume produzido.
          </p>
        </div>

        {/* Diário de Bordo / Passagem de Turno Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenShiftModal}
            className="flex items-center gap-2 px-4 py-2 bg-superficie hover:bg-superficie-elevada border border-madeira text-texto rounded-xl text-sm font-medium transition-colors shadow-sm"
          >
            <ClipboardList className="h-4 w-4 text-brasa" />
            Diário de Turno
          </button>
        </div>
      </div>

      {/* 4 KPI Metrics */}
      <ProductionMetrics />

      {/* Filter and Search Bar com Ordenação */}
      <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
        <div className="flex-1">
          <ProductionFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedPeriod={selectedPeriod}
            onPeriodChange={setSelectedPeriod}
          />
        </div>
        
        {/* Seletor de Ordenação */}
        <div className="flex items-center gap-2 bg-superficie border border-madeira/50 rounded-xl px-3 py-2 text-xs">
          <ArrowUpDown className="h-3.5 w-3.5 text-texto-secundario" />
          <span className="text-texto-secundario">Ordenar:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-transparent text-texto font-medium focus:outline-none cursor-pointer"
          >
            <option value="date" className="bg-superficie text-texto">Data (Padrão)</option>
            <option value="yield" className="bg-superficie text-texto">Maior Rendimento (%)</option>
            <option value="volume" className="bg-superficie text-texto">Maior Volume (kg)</option>
          </select>
        </div>
      </div>

      {/* Comparative Furnace Chart */}
      <ProductionComparisonChart />

      {/* Production Batches Table / List */}
      {filteredAndSortedRecords.length > 0 ? (
        <ProductionTable records={filteredAndSortedRecords} />
      ) : (
        <EmptyState
          title="Nenhuma produção encontrada"
          description="Não encontramos registros com os filtros e busca aplicados. Tente ajustar o termo de pesquisa."
          actionLabel="Limpar busca"
          onAction={() => setSearchQuery("")}
        />
      )}

      {/* Modal Diário de Bordo / Passagem de Turno */}
      {isShiftModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-superficie border border-madeira rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-madeira/50 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-brasa/10 text-brasa">
                  <ClipboardList className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-texto">Diário de Bordo & Passagem de Turno</h3>
                  <p className="text-xs text-texto-secundario">
                    Auditoria de revezamento de equipes e integridade física das vedações da carvoaria.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsShiftModalOpen(false)}
                className="text-texto-secundario hover:text-texto p-1.5 rounded-lg hover:bg-superficie-elevada"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {shiftFeedback && (
              <div
                className={`p-3.5 rounded-xl text-xs flex items-center gap-2 ${
                  shiftFeedback.type === "success"
                    ? "bg-verde-ambiental/10 border border-verde-ambiental/30 text-verde-ambiental"
                    : "bg-red-500/10 border border-red-500/30 text-red-400"
                }`}
              >
                {shiftFeedback.type === "success" ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                {shiftFeedback.message}
              </div>
            )}

            {/* Formulário de Registro de Turno */}
            <form onSubmit={handleSaveShift} className="flex flex-col gap-4 bg-superficie-elevada/50 p-4 rounded-xl border border-madeira/40">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-brasa flex items-center gap-1.5">
                <Plus className="h-3.5 w-3.5" /> Registrar Nova Passagem de Turno
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-texto-secundario block mb-1">Turno Operacional</label>
                  <select
                    value={shiftForm.shift}
                    onChange={(e) => setShiftForm({ ...shiftForm, shift: e.target.value })}
                    className="w-full bg-superficie border border-madeira/60 rounded-lg px-3 py-2 text-xs text-texto focus:border-brasa focus:outline-none"
                  >
                    <option value="Turno A (07h às 19h)">Turno A (07h às 19h)</option>
                    <option value="Turno B (19h às 07h)">Turno B (19h às 07h)</option>
                    <option value="Turno C (12x36)">Turno C (12x36)</option>
                    <option value="Plantão de Final de Semana">Plantão de FDS</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-texto-secundario block mb-1">Operador Sainte</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Carlos Encarregado"
                    value={shiftForm.outgoingOperator}
                    onChange={(e) => setShiftForm({ ...shiftForm, outgoingOperator: e.target.value })}
                    className="w-full bg-superficie border border-madeira/60 rounded-lg px-3 py-2 text-xs text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-texto-secundario block mb-1">Operador Entrante</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Marcos Supervisor"
                    value={shiftForm.incomingOperator}
                    onChange={(e) => setShiftForm({ ...shiftForm, incomingOperator: e.target.value })}
                    className="w-full bg-superficie border border-madeira/60 rounded-lg px-3 py-2 text-xs text-texto focus:border-brasa focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-texto-secundario block mb-1">Ocorrências / Vedações / Tarefas</label>
                <input
                  type="text"
                  placeholder="Ex: Vedações do Forno 02 refeitas com barro; Forno 04 em resfriamento uniforme."
                  value={shiftForm.notes}
                  onChange={(e) => setShiftForm({ ...shiftForm, notes: e.target.value })}
                  className="w-full bg-superficie border border-madeira/60 rounded-lg px-3 py-2 text-xs text-texto focus:border-brasa focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-texto">
                  <input
                    type="checkbox"
                    checked={shiftForm.kilnStatusOk}
                    onChange={(e) => setShiftForm({ ...shiftForm, kilnStatusOk: e.target.checked })}
                    className="h-4 w-4 rounded border-madeira text-brasa accent-brasa"
                  />
                  <span>Bateria de Fornos em condições operacionais normais</span>
                </label>

                <button
                  type="submit"
                  disabled={isSavingShift}
                  className="px-4 py-2 bg-brasa hover:bg-brasa/90 text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  {isSavingShift ? "Salvando..." : "Assinar Diário de Turno"}
                </button>
              </div>
            </form>

            {/* Histórico Recente de Passagens de Turno */}
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
                Histórico Recente de Assinaturas
              </h4>

              {isLoadingHandovers ? (
                <div className="text-xs text-texto-secundario text-center py-6">Carregando diário de bordo...</div>
              ) : handovers.length === 0 ? (
                <div className="text-xs text-texto-secundario text-center py-4 bg-superficie-elevada/20 rounded-xl border border-dashed border-madeira/40">
                  Nenhuma passagem de turno registrada ainda nesta carvoaria.
                </div>
              ) : (
                <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                  {handovers.map((h) => (
                    <div
                      key={h.id}
                      className="p-3 bg-superficie-elevada/30 border border-madeira/30 rounded-xl text-xs flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-texto">{h.shift}</span>
                        <span className="text-[10px] text-texto-secundario">
                          {new Date(h.createdAt).toLocaleString("pt-BR")}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-texto-secundario text-[11px]">
                        <span>Sainte: <strong className="text-texto">{h.outgoingOperator}</strong></span>
                        <span>•</span>
                        <span>Entrante: <strong className="text-texto">{h.incomingOperator}</strong></span>
                        <span>•</span>
                        <span className={h.kilnStatusOk ? "text-verde-ambiental" : "text-amber-400"}>
                          {h.kilnStatusOk ? "Vedações OK" : "Atenção Vedações"}
                        </span>
                      </div>
                      {h.notes && <div className="text-texto/80 italic text-[11px]">"{h.notes}"</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

