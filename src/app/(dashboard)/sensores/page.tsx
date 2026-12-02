"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useData } from "@/contexts/data-context";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Search,
  Plus,
  Wifi,
  WifiOff,
  Trash2,
  Edit2,
  Cpu,
  SlidersHorizontal,
  RefreshCw,
  CheckCircle,
  Calendar,
  ShieldCheck,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Activity,
  Flame,
  Sparkles,
  X,
  Link2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Sensor, SensorStatus } from "@/types/sensor";
import { SENSOR_STATUS_COLORS, SENSOR_STATUS_LABELS, SENSOR_UNIT_OPTIONS } from "@/types/sensor";
import { ServerPagination } from "@/components/shared/pagination";
import { ViewToggle } from "@/components/shared/view-toggle";
import { ModernSelect } from "@/components/shared/modern-select";
import { calibrateSensorAction, checkSensorHeartbeatsAction } from "@/actions/sensors";
import { showToast } from "@/lib/toast";
import { useAuth } from "@/contexts/auth-context";
import { canManageSensors } from "@/lib/permissions";

export default function SensoresPage() {
  const { user } = useAuth();
  const hasSensorPerm = canManageSensors(user?.role);
  const { sensors, furnaces, addSensor, updateSensor, deleteSensor } = useData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  // Modais
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSensor, setEditingSensor] = useState<Sensor | null>(null);

  // Seletor em Lista Pesquisável de Forno
  const [isFurnacePickerOpen, setIsFurnacePickerOpen] = useState(false);
  const [furnacePickerSearch, setFurnacePickerSearch] = useState("");
  const [linkingSensorTarget, setLinkingSensorTarget] = useState<Sensor | null>(null);

  // Modal Calibração Metrológica
  const [isCalibModalOpen, setIsCalibModalOpen] = useState(false);
  const [calibratingSensor, setCalibratingSensor] = useState<Sensor | null>(null);
  const [calibForm, setCalibForm] = useState({
    offset: "0.0",
    certificate: "",
    dueDate: "",
  });
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [isCheckingHeartbeats, setIsCheckingHeartbeats] = useState(false);

  // Paginação e Ordenação
  const [sortField, setSortField] = useState<"code" | "name" | "lastReading" | "lastCommunication">("code");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Form State Novo / Edição
  const [formData, setFormData] = useState<Partial<Sensor>>({
    name: "",
    code: "",
    type: "Termopar Tipo K",
    manufacturer: "Novus Automation",
    model: "TX-Mini / N322",
    serialNumber: "",
    unit: "°C",
    maxTemperature: 500,
    precision: "±0.5°C",
    status: "active",
    notes: "",
    tempOffset: 0,
    furnaceId: null,
  });

  const toggleSort = (field: "code" | "name" | "lastReading" | "lastCommunication") => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
    setCurrentPage(1);
  };

  const filteredSensors = useMemo(() => {
    return sensors.filter((s) => {
      const matchesSearch =
        !search ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.code.toLowerCase().includes(search.toLowerCase()) ||
        (s.serialNumber && s.serialNumber.toLowerCase().includes(search.toLowerCase()));

      const matchesStatus = statusFilter === "all" || s.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [sensors, search, statusFilter]);

  const sortedSensors = useMemo(() => {
    return [...filteredSensors].sort((a, b) => {
      let valA: any = a.code;
      let valB: any = b.code;

      if (sortField === "name") {
        valA = a.name;
        valB = b.name;
      } else if (sortField === "lastReading") {
        valA = a.lastReading ?? -999;
        valB = b.lastReading ?? -999;
      } else if (sortField === "lastCommunication") {
        valA = a.lastCommunication ? new Date(a.lastCommunication).getTime() : 0;
        valB = b.lastCommunication ? new Date(b.lastCommunication).getTime() : 0;
      } else if (sortField === "code") {
        valA = a.code;
        valB = b.code;
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredSensors, sortField, sortOrder]);

  const paginatedSensors = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedSensors.slice(start, start + pageSize);
  }, [sortedSensors, currentPage, pageSize]);

  // Gerar ID automaticamente sem exigir que o usuário digite
  const generateAutomaticCode = () => {
    const nextNumber = sensors.length + 1;
    return `SEN-TC-${String(nextNumber).padStart(3, "0")}`;
  };

  const openNewModal = () => {
    setEditingSensor(null);
    setFormData({
      name: "",
      code: generateAutomaticCode(),
      type: "Termopar Tipo K",
      manufacturer: "Novus Automation",
      model: "TX-Mini / N322",
      serialNumber: `SN-${Date.now().toString().slice(-6)}`,
      unit: "°C",
      maxTemperature: 500,
      precision: "±0.5°C",
      status: "active",
      notes: "",
      tempOffset: 0,
      furnaceId: null,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (sensor: Sensor) => {
    setEditingSensor(sensor);
    setFormData(sensor);
    setIsModalOpen(true);
  };

  const filteredFurnacesForPicker = useMemo(() => {
    const q = furnacePickerSearch.trim().toLowerCase();
    if (!q) return furnaces;
    return furnaces.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.code.toLowerCase().includes(q) ||
        (f.location && f.location.toLowerCase().includes(q))
    );
  }, [furnaces, furnacePickerSearch]);

  const openFurnacePicker = (directSensor: Sensor | null = null) => {
    setLinkingSensorTarget(directSensor);
    setFurnacePickerSearch("");
    setIsFurnacePickerOpen(true);
  };

  const handleSelectFurnaceFromPicker = async (furnaceId: string | null) => {
    if (linkingSensorTarget) {
      await updateSensor(linkingSensorTarget.id, { furnaceId });
      const targetFurnace = furnaces.find((f) => f.id === furnaceId);
      showToast(
        targetFurnace
          ? `Sensor ${linkingSensorTarget.code} vinculado ao forno ${targetFurnace.name}.`
          : `Sensor ${linkingSensorTarget.code} movido para Pátio Geral.`,
        "success"
      );
    } else {
      setFormData((prev) => ({ ...prev, furnaceId }));
    }
    setIsFurnacePickerOpen(false);
    setLinkingSensorTarget(null);
  };

  const openCalibrationModal = (sensor: Sensor) => {
    setCalibratingSensor(sensor);
    setCalibForm({
      offset: String(sensor.tempOffset ?? "0.0"),
      certificate: sensor.calibrationCertificate || `CAL-${new Date().getFullYear()}-${sensor.code.replace(/\D/g, "")}`,
      dueDate: sensor.calibrationDueDate || new Date(Date.now() + 180 * 24 * 3600 * 1000).toISOString().split("T")[0],
    });
    setIsCalibModalOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name) {
      showToast("Informe o nome de identificação do sensor.", "warning");
      return;
    }

    if (editingSensor) {
      await updateSensor(editingSensor.id, formData);
      showToast(`Sensor ${editingSensor.code} atualizado com sucesso!`, "success");
    } else {
      const newSensor: Sensor = {
        id: `sensor_${Date.now()}`,
        name: formData.name!,
        code: formData.code || generateAutomaticCode(),
        type: formData.type || "Termopar Tipo K",
        manufacturer: formData.manufacturer || "Novus Automation",
        model: formData.model || "TX-Mini",
        serialNumber: formData.serialNumber || `SN-${Date.now().toString().slice(-6)}`,
        unit: formData.unit || "°C",
        maxTemperature: formData.maxTemperature !== undefined && formData.maxTemperature !== null ? Number(formData.maxTemperature) : null,
        precision: formData.precision || "±0.5°C",
        status: (formData.status as SensorStatus) || "active",
        lastReading: 28.5,
        lastCommunication: new Date().toISOString(),
        notes: formData.notes || "",
        furnaceId: formData.furnaceId || null,
        tempOffset: formData.tempOffset || 0,
        createdAt: new Date().toISOString(),
      };
      await addSensor(newSensor);
      showToast(`Sensor ${newSensor.code} (${newSensor.name}) cadastrado com sucesso!`, "success", {
        title: "Sensor Cadastrado",
        notifyCenter: true,
        category: "cadastro",
        href: "/sensores",
      });
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm("Deseja realmente desativar este sensor IoT da planta industrial?")) {
      deleteSensor(id);
      showToast("Sensor desativado.", "success");
    }
  };

  const handleApplyCalibration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!calibratingSensor) return;

    try {
      setIsCalibrating(true);
      const res = await calibrateSensorAction(calibratingSensor.id, {
        offset: Number(calibForm.offset) || 0,
        certificate: calibForm.certificate,
        dueDate: calibForm.dueDate,
      });

      if (res.success) {
        updateSensor(calibratingSensor.id, {
          tempOffset: Number(calibForm.offset) || 0,
          calibrationCertificate: calibForm.certificate,
          calibrationDueDate: calibForm.dueDate,
          status: "active",
        });
        showToast(
          `Calibração metrológica aplicada ao sensor ${calibratingSensor.code}! Offset: ${calibForm.offset}°C.`,
          "success"
        );
        setIsCalibModalOpen(false);
      } else {
        showToast(res.error || "Erro ao aplicar calibração.", "error");
      }
    } catch {
      showToast("Falha ao comunicar com o servidor.", "error");
    } finally {
      setIsCalibrating(false);
    }
  };

  const handleCheckHeartbeats = async () => {
    try {
      setIsCheckingHeartbeats(true);
      const res = await checkSensorHeartbeatsAction();
      showToast(
        `Varredura concluída: ${res.checked} sensores verificados, ${res.offlineCount} desconectados/inativos.`,
        res.offlineCount > 0 ? "warning" : "success"
      );
    } catch {
      showToast("Erro ao verificar conexões dos sensores.", "error");
    } finally {
      setIsCheckingHeartbeats(false);
    }
  };

  return (
    <motion.div
      className="flex flex-col gap-6 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header com Ações */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <PageHeader
          title="Gestão de Sensores IoT & Telemetria"
          description="Instrumentação de pirólise, calibração metrológica RBC e ingestão de telemetria."
        />
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            disabled={isCheckingHeartbeats}
            onClick={handleCheckHeartbeats}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-superficie border border-madeira/50 text-texto-secundario hover:text-texto hover:bg-superficie-elevada text-xs font-semibold transition-all cursor-pointer"
          >
            <RefreshCw className={cn("w-3.5 h-3.5 text-ambar", isCheckingHeartbeats && "animate-spin")} />
            Varredura Heartbeat
          </button>
          {hasSensorPerm && (
            <button
              onClick={openNewModal}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold hover:bg-brasa/90 transition-all shadow-md shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Novo Sensor
            </button>
          )}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Cadastrados", value: sensors.length, color: "text-texto", bg: "bg-superficie" },
          {
            label: "Telemetria Ativa",
            value: sensors.filter((s) => s.status === "active").length,
            color: "text-verde-ambiental",
            bg: "bg-superficie",
          },
          {
            label: "Em Manutenção",
            value: sensors.filter((s) => s.status === "maintenance").length,
            color: "text-ambar",
            bg: "bg-superficie",
          },
          {
            label: "Sinal Interrompido",
            value: sensors.filter((s) => s.status === "defect" || s.status === "inactive").length,
            color: "text-red-400",
            bg: "bg-superficie",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className={cn("flex flex-col gap-1 rounded-2xl border border-madeira/50 p-4 shadow-xs", stat.bg)}
          >
            <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-bold">
              {stat.label}
            </span>
            <span className={cn("text-2xl font-black", stat.color)}>{stat.value}</span>
          </div>
        ))}
      </div>

      {/* Toolbar: Search, Status Filter & ViewToggle */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-texto-secundario" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Buscar por código, nome ou número de série..."
              className="w-full bg-superficie border border-madeira/50 rounded-xl pl-10 pr-4 py-2 text-xs text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {["all", "active", "inactive", "maintenance", "defect"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setCurrentPage(1);
                }}
                className={cn(
                  "px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border",
                  statusFilter === st
                    ? "bg-brasa text-carvao-profundo border-brasa font-bold shadow-xs"
                    : "bg-superficie border-madeira/40 text-texto-secundario hover:text-texto"
                )}
              >
                {st === "all" ? "Todos" : SENSOR_STATUS_LABELS[st as SensorStatus]}
              </button>
            ))}
          </div>
        </div>

        {/* ViewToggle e Ordenação */}
        <div className="flex items-center gap-3 justify-between sm:justify-end">
          <div className="flex items-center gap-1 text-xs text-texto-secundario">
            <ArrowUpDown className="w-3.5 h-3.5 text-brasa" />
            <span>Ordenar:</span>
            {[
              { id: "code", label: "Código" },
              { id: "lastReading", label: "Leitura" },
            ].map((s) => {
              const active = sortField === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleSort(s.id as any)}
                  className={cn(
                    "px-2 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer",
                    active ? "bg-superficie-elevada text-texto font-bold" : "text-texto-secundario hover:text-texto"
                  )}
                >
                  {s.label}
                  {active && (sortOrder === "asc" ? " ↑" : " ↓")}
                </button>
              );
            })}
          </div>

          <ViewToggle mode={viewMode} onChange={setViewMode} />
        </div>
      </div>

      {/* Renderização: Tabela vs Cards */}
      {paginatedSensors.length > 0 ? (
        <div className="flex flex-col gap-6">
          {viewMode === "table" ? (
            <div className="bg-superficie rounded-2xl border border-madeira/50 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-carvao-profundo/60 border-b border-madeira/40 text-[11px] text-texto-secundario uppercase font-bold tracking-wider">
                      <th className="px-4 py-3.5">Código / Tag</th>
                      <th className="px-4 py-3.5">Nome do Sensor</th>
                      <th className="px-4 py-3.5">Forno Vinculado</th>
                      <th className="px-4 py-3.5">Tipo & Fabricante</th>
                      <th className="px-4 py-3.5">Leitura Atual</th>
                      <th className="px-4 py-3.5">Offset Calibração</th>
                      <th className="px-4 py-3.5">Status</th>
                      {hasSensorPerm && <th className="px-4 py-3.5 text-right">Ações</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-madeira/30">
                    {paginatedSensors.map((sensor) => {
                      const statusStyle = SENSOR_STATUS_COLORS[sensor.status];
                      const linkedFurnace = furnaces.find((f) => f.sensorIds?.includes(sensor.id));

                      return (
                        <tr key={sensor.id} className="hover:bg-madeira/10 transition-colors">
                          <td className="px-4 py-3">
                            <span className="font-mono font-bold text-texto bg-superficie-elevada px-2 py-0.5 rounded border border-madeira/40">
                              {sensor.code}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <strong className="text-texto block font-semibold">{sensor.name}</strong>
                            <span className="text-[10px] text-texto-secundario font-mono">
                              {sensor.serialNumber || "—"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {hasSensorPerm ? (
                              <button
                                type="button"
                                onClick={() => openFurnacePicker(sensor)}
                                className={cn(
                                  "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs transition-colors cursor-pointer",
                                  linkedFurnace
                                    ? "bg-brasa/10 border-brasa/30 font-bold text-brasa hover:bg-brasa/20"
                                    : "bg-superficie-elevada border-madeira/40 text-texto-secundario hover:text-texto hover:border-madeira"
                                )}
                                title="Clique para vincular ou alterar o forno"
                              >
                                {linkedFurnace ? <Flame className="w-3 h-3" /> : <Link2 className="w-3 h-3" />}
                                {linkedFurnace ? linkedFurnace.name : "Pátio Geral"}
                              </button>
                            ) : linkedFurnace ? (
                              <span className="inline-flex items-center gap-1 font-bold text-brasa">
                                <Flame className="w-3 h-3" />
                                {linkedFurnace.name}
                              </span>
                            ) : (
                              <span className="text-texto-secundario">Pátio Geral</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-texto-secundario">
                            <span className="text-texto font-medium">{sensor.type}</span> • {sensor.manufacturer}
                          </td>
                          <td className="px-4 py-3">
                            <div
                              className={cn(
                                "flex items-center gap-1.5 font-mono font-bold text-sm",
                                sensor.maxTemperature != null &&
                                  sensor.lastReading != null &&
                                  sensor.lastReading > sensor.maxTemperature
                                  ? "text-red-400"
                                  : "text-texto"
                              )}
                            >
                              {sensor.status === "active" ? (
                                <Wifi className="w-3.5 h-3.5 text-verde-ambiental" />
                              ) : (
                                <WifiOff className="w-3.5 h-3.5 text-red-400" />
                              )}
                              {sensor.lastReading !== null ? `${sensor.lastReading}${sensor.unit}` : "—"}
                            </div>
                            {sensor.maxTemperature != null && (
                              <span className="text-[10px] text-texto-secundario font-mono block mt-0.5">
                                Máx: {sensor.maxTemperature}{sensor.unit}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-amber-400 font-mono font-semibold">
                              {(sensor.tempOffset ?? 0) > 0 ? `+${sensor.tempOffset}` : sensor.tempOffset ?? 0}{sensor.unit}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border border-current/20",
                                statusStyle.bg,
                                statusStyle.text
                              )}
                            >
                              <span
                                className={cn(
                                  "w-1.5 h-1.5 rounded-full",
                                  statusStyle.dot,
                                  sensor.status === "active" && "animate-pulse"
                                )}
                              />
                              {SENSOR_STATUS_LABELS[sensor.status]}
                            </span>
                          </td>
                          {hasSensorPerm && (
                            <td className="px-4 py-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openCalibrationModal(sensor)}
                                  className="px-2 py-1 rounded-lg bg-superficie-elevada hover:bg-amber-400/10 text-amber-400 border border-amber-400/20 font-semibold text-[11px] transition-colors cursor-pointer"
                                  title="Calibrar termopar"
                                >
                                  Calibrar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditModal(sensor)}
                                  className="p-1.5 rounded-lg bg-superficie-elevada hover:bg-superficie text-texto hover:text-brasa border border-madeira/40 transition-colors cursor-pointer"
                                  title="Editar sensor"
                                >
                                  <Edit2 className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(sensor.id)}
                                  className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors cursor-pointer"
                                  title="Excluir sensor"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {paginatedSensors.map((sensor) => {
                const statusStyle = SENSOR_STATUS_COLORS[sensor.status];
                const linkedFurnace = furnaces.find((f) => f.sensorIds?.includes(sensor.id));

                return (
                  <div
                    key={sensor.id}
                    className="bg-superficie rounded-2xl border border-madeira/50 p-5 flex flex-col justify-between shadow-xs hover:border-madeira-clara transition-all"
                  >
                    <div>
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50">
                            <Cpu className="w-5 h-5 text-texto-secundario" />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-texto">{sensor.name}</h3>
                            <p className="text-[11px] text-texto-secundario font-mono">
                              {sensor.code} • {sensor.type}
                            </p>
                          </div>
                        </div>

                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border border-current/20",
                            statusStyle.bg,
                            statusStyle.text
                          )}
                        >
                          <span
                            className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              statusStyle.dot,
                              sensor.status === "active" && "animate-pulse"
                            )}
                          />
                          {SENSOR_STATUS_LABELS[sensor.status]}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-y-2 text-xs mb-4">
                        <div>
                          <p className="text-[10px] uppercase text-texto-secundario font-bold">Forno Vinculado</p>
                          <p className="text-texto font-semibold">{linkedFurnace ? linkedFurnace.name : "Nenhum"}</p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase text-texto-secundario font-bold">Leitura / Limite</p>
                          <p className="text-texto font-bold">
                            {sensor.lastReading !== null ? `${sensor.lastReading}${sensor.unit}` : "—"}
                            {sensor.maxTemperature != null && (
                              <span className="text-[10px] text-texto-secundario font-normal ml-1">
                                (Máx: {sensor.maxTemperature}{sensor.unit})
                              </span>
                            )}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase text-texto-secundario font-bold">Offset</p>
                          <p className="text-amber-400 font-semibold">{sensor.tempOffset ?? 0}{sensor.unit}</p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase text-texto-secundario font-bold">Laudo Metrológico</p>
                          <p className="text-sky-400 truncate font-mono text-[10px]">
                            {sensor.calibrationCertificate || "Pendente"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {hasSensorPerm && (
                      <div className="flex gap-2 pt-3 border-t border-madeira/30">
                        <button
                          type="button"
                          onClick={() => openCalibrationModal(sensor)}
                          className="flex-1 py-1.5 rounded-lg bg-superficie-elevada text-xs font-semibold text-amber-400 hover:bg-amber-400/10 border border-amber-400/20 text-center cursor-pointer"
                        >
                          Calibrar
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(sensor)}
                          className="flex-1 py-1.5 rounded-lg bg-superficie-elevada text-xs font-bold text-texto hover:bg-superficie text-center cursor-pointer"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(sensor.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Paginação */}
          <ServerPagination
            currentPage={currentPage}
            totalPages={Math.ceil(sortedSensors.length / pageSize) || 1}
            totalItems={sortedSensors.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[10, 20, 50]}
          />
        </div>
      ) : (
        <EmptyState
          title="Nenhum sensor encontrado"
          description={
            search
              ? "Nenhum sensor com os critérios de busca."
              : "Cadastre seu primeiro sensor IoT para monitorar os fornos da planta."
          }
          actionLabel="Cadastrar Sensor"
          onAction={openNewModal}
        />
      )}

      {/* ── MODAL NOVO / EDITAR SENSOR (ID AUTOMÁTICO & MODERN SELECT) ── */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-superficie rounded-3xl shadow-2xl border border-madeira/50 p-6 sm:p-7 space-y-4"
            >
              <h2 className="text-lg font-bold text-texto">
                {editingSensor ? `Editar Sensor ${editingSensor.code}` : "Novo Sensor de Telemetria IoT"}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Código do Sensor Gerado Automaticamente */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-texto-secundario">
                      Código do Sensor (Automático)
                    </label>
                    <span className="text-[10px] text-brasa font-bold bg-brasa/10 px-1.5 py-0.2 rounded">
                      Gerado pelo Sistema
                    </span>
                  </div>
                  <input
                    type="text"
                    value={formData.code}
                    readOnly
                    className="w-full bg-superficie-elevada/60 border border-madeira/40 rounded-xl px-4 py-2.5 text-sm text-texto opacity-75 font-mono cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1 block">
                    Nome / Tag de Campo *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                    placeholder="Ex: Termopar Cúpula 01"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1 block">
                    Tipo / Protocolo
                  </label>
                  <input
                    type="text"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                  />
                </div>

                <div>
                  <ModernSelect
                    label="Unidade de Medida *"
                    value={formData.unit || "°C"}
                    onChange={(val) => setFormData({ ...formData, unit: val })}
                    options={SENSOR_UNIT_OPTIONS.map((u) => ({
                      value: u.value,
                      label: u.label,
                    }))}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1 block">
                    Temperatura / Limite Máximo ({formData.unit || "°C"})
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.maxTemperature ?? ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        maxTemperature: e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa font-mono"
                    placeholder="Ex: 550"
                  />
                </div>

                <div>
                  <ModernSelect
                    label="Status Operacional"
                    value={formData.status || "active"}
                    onChange={(val) => setFormData({ ...formData, status: val as SensorStatus })}
                    options={Object.entries(SENSOR_STATUS_LABELS).map(([k, v]) => ({
                      value: k,
                      label: v,
                    }))}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1 block">
                    Vincular ao Forno (Opcional)
                  </label>
                  <button
                    type="button"
                    onClick={() => openFurnacePicker(null)}
                    className="w-full flex items-center justify-between bg-superficie-elevada border border-madeira/50 hover:border-brasa/60 rounded-xl px-4 py-2.5 text-sm text-texto transition-colors cursor-pointer text-left"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Flame className={cn("w-4 h-4 shrink-0", formData.furnaceId ? "text-brasa" : "text-texto-secundario")} />
                      <span className="truncate">
                        {formData.furnaceId
                          ? (() => {
                              const found = furnaces.find((f) => f.id === formData.furnaceId);
                              return found ? `${found.name} (${found.code})` : "Forno selecionado";
                            })()
                          : "Nenhum (Pátio Geral)"}
                      </span>
                    </span>
                    <span className="text-[11px] font-semibold text-brasa shrink-0 ml-2">
                      Selecionar
                    </span>
                  </button>
                </div>

                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1 block">
                    Fabricante
                  </label>
                  <input
                    type="text"
                    value={formData.manufacturer}
                    onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-madeira/30">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-superficie border border-madeira/50 text-xs font-semibold text-texto-secundario hover:text-texto cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-5 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold shadow-md hover:bg-brasa/90 transition-all cursor-pointer"
                >
                  Salvar Sensor
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL CONTAINER EM LISTA PESQUISÁVEL: VINCULAR AO FORNO ── */}
      <AnimatePresence>
        {isFurnacePickerOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-superficie rounded-3xl shadow-2xl border border-madeira/60 p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/40 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-brasa/15 border border-brasa/30 text-brasa">
                    <Flame className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-texto">
                      {linkingSensorTarget
                        ? `Vincular ${linkingSensorTarget.code} ao Forno`
                        : "Selecionar Forno para Vínculo"}
                    </h3>
                    <p className="text-xs text-texto-secundario">
                      Pesquise pelo nome, código ou localização do forno.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFurnacePickerOpen(false)}
                  className="p-1.5 rounded-lg text-texto-secundario hover:text-texto hover:bg-superficie-elevada cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Barra de Pesquisa */}
              <div className="relative">
                <Search className="w-4 h-4 text-texto-secundario absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={furnacePickerSearch}
                  onChange={(e) => setFurnacePickerSearch(e.target.value)}
                  placeholder="Pesquisar forno por nome, código ou unidade..."
                  autoFocus
                  className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl pl-10 pr-9 py-2.5 text-sm text-texto placeholder:text-texto-secundario/60 outline-none focus:border-brasa"
                />
                {furnacePickerSearch && (
                  <button
                    type="button"
                    onClick={() => setFurnacePickerSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-texto-secundario hover:text-texto cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Container em Lista de Fornos */}
              <div className="max-h-72 overflow-y-auto custom-scrollbar space-y-2 pr-1">
                {(() => {
                  const activeFurnaceId = linkingSensorTarget
                    ? linkingSensorTarget.furnaceId
                    : formData.furnaceId;

                  return (
                    <>
                      <button
                        type="button"
                        onClick={() => handleSelectFurnaceFromPicker(null)}
                        className={cn(
                          "w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer",
                          !activeFurnaceId
                            ? "bg-brasa/10 border-brasa/50 text-texto"
                            : "bg-superficie-elevada/50 border-madeira/40 hover:border-madeira text-texto-secundario hover:text-texto"
                        )}
                      >
                        <div>
                          <p className="text-sm font-bold text-texto">Nenhum (Pátio Geral)</p>
                          <p className="text-[11px] text-texto-secundario">
                            Manter sensor sem vínculo específico de forno
                          </p>
                        </div>
                        <span
                          className={cn(
                            "text-xs font-bold px-2.5 py-1 rounded-lg",
                            !activeFurnaceId
                              ? "bg-brasa text-carvao-profundo"
                              : "bg-superficie border border-madeira/50 text-texto-secundario"
                          )}
                        >
                          {!activeFurnaceId ? "Selecionado" : "Selecionar"}
                        </span>
                      </button>

                      {filteredFurnacesForPicker.map((f) => {
                        const isLinked = activeFurnaceId === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => handleSelectFurnaceFromPicker(f.id)}
                            className={cn(
                              "w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer",
                              isLinked
                                ? "bg-brasa/15 border-brasa/60"
                                : "bg-superficie-elevada border-madeira/40 hover:border-brasa/40"
                            )}
                          >
                            <div className="min-w-0 pr-3">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-texto truncate">{f.name}</span>
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/30 text-brasa font-bold">
                                  {f.code}
                                </span>
                              </div>
                              <p className="text-[11px] text-texto-secundario truncate mt-0.5">
                                {f.location || f.unitName} • Capacidade: {(f.capacityKg / 1000).toFixed(1)}t
                              </p>
                            </div>
                            <span
                              className={cn(
                                "text-xs font-bold px-3 py-1.5 rounded-lg shrink-0",
                                isLinked
                                  ? "bg-brasa text-carvao-profundo"
                                  : "bg-superficie border border-madeira/50 text-texto hover:border-brasa"
                              )}
                            >
                              {isLinked ? "Vinculado" : "Vincular"}
                            </span>
                          </button>
                        );
                      })}

                      {filteredFurnacesForPicker.length === 0 && (
                        <div className="py-8 text-center text-xs text-texto-secundario">
                          Nenhum forno encontrado para &quot;{furnacePickerSearch}&quot;.
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL CALIBRAÇÃO METROLÓGICA ── */}
      <AnimatePresence>
        {isCalibModalOpen && calibratingSensor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-superficie rounded-3xl shadow-2xl border border-madeira/50 p-6 sm:p-7 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 bg-amber-500/10 rounded-2xl border border-amber-500/20 text-amber-500">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-texto">
                    Calibração Metrológica RBC ({calibratingSensor.code})
                  </h3>
                  <p className="text-xs text-texto-secundario">
                    Ajuste fino de offset e laudo de rastreabilidade térmica.
                  </p>
                </div>
              </div>

              <form onSubmit={handleApplyCalibration} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">
                      Offset de Calibração (°C)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={calibForm.offset}
                      onChange={(e) => setCalibForm({ ...calibForm, offset: e.target.value })}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa font-mono"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">
                      Vencimento do Laudo
                    </label>
                    <input
                      type="date"
                      value={calibForm.dueDate}
                      onChange={(e) => setCalibForm({ ...calibForm, dueDate: e.target.value })}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-texto-secundario">
                    Certificado Metrológico / Laudo
                  </label>
                  <input
                    type="text"
                    value={calibForm.certificate}
                    onChange={(e) => setCalibForm({ ...calibForm, certificate: e.target.value })}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                  />
                </div>

                <div className="flex gap-3 justify-end pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsCalibModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-superficie border border-madeira/50 text-xs font-semibold text-texto-secundario hover:text-texto cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isCalibrating}
                    className="px-5 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold shadow-md hover:bg-brasa/90 disabled:opacity-50 transition-all cursor-pointer"
                  >
                    {isCalibrating ? "Aplicando..." : "Gravar Laudo"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
