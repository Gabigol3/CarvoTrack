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
  FileCheck2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Sensor, SensorStatus } from "@/types/sensor";
import { SENSOR_STATUS_COLORS, SENSOR_STATUS_LABELS } from "@/types/sensor";
import { ServerPagination } from "@/components/shared/pagination";
import { calibrateSensorAction, checkSensorHeartbeatsAction } from "@/actions/sensors";
import { showToast } from "@/lib/toast";

export default function SensoresPage() {
  const { sensors, furnaces, addSensor, updateSensor, deleteSensor } = useData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSensor, setEditingSensor] = useState<Sensor | null>(null);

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
  const [pageSize, setPageSize] = useState(9);

  // Form State
  const [formData, setFormData] = useState<Partial<Sensor>>({
    name: "",
    code: "",
    type: "Termopar Tipo K",
    manufacturer: "",
    model: "",
    serialNumber: "",
    unit: "°C",
    precision: "±0.5°C",
    status: "active",
    notes: "",
    tempOffset: 0,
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

  const openNewModal = () => {
    setEditingSensor(null);
    setFormData({
      name: "",
      code: `SEN-TC-${String(sensors.length + 1).padStart(3, "0")}`,
      type: "Termopar Tipo K",
      manufacturer: "Novus Automation",
      model: "TX-Mini / N322",
      serialNumber: `SN-${Date.now().toString().slice(-6)}`,
      unit: "°C",
      precision: "±0.5°C",
      status: "active",
      notes: "",
      tempOffset: 0,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (sensor: Sensor) => {
    setEditingSensor(sensor);
    setFormData(sensor);
    setIsModalOpen(true);
  };

  const openCalibrationModal = (sensor: Sensor) => {
    setCalibratingSensor(sensor);
    setCalibForm({
      offset: sensor.tempOffset !== undefined ? String(sensor.tempOffset) : "0.0",
      certificate: sensor.calibrationCertificate || `RBC-${new Date().getFullYear()}-${sensor.code.replace(/\D/g, "")}`,
      dueDate:
        sensor.calibrationDueDate ||
        new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    });
    setIsCalibModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.code) {
      showToast("Nome e Código do sensor são obrigatórios.", "error");
      return;
    }

    if (editingSensor) {
      updateSensor(editingSensor.id, formData);
      showToast(`Sensor ${formData.code} atualizado com sucesso.`, "success");
    } else {
      addSensor({
        ...(formData as Sensor),
        id: `sens_${Date.now()}`,
        furnaceId: null,
        lastReading: null,
        lastCommunication: null,
        createdAt: new Date().toISOString(),
      });
      showToast(`Sensor ${formData.code} cadastrado no PostgreSQL!`, "success");
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja desativar este sensor? Ele será desvinculado de qualquer forno.")) {
      deleteSensor(id);
      showToast("Sensor desativado com preservação histórica.", "info");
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
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
        <PageHeader
          title="Gestão de Sensores IoT & Telemetria"
          description="Instrumentação de pirólise, calibração metrológica RBC e ingestão contínua."
        />
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            disabled={isCheckingHeartbeats}
            onClick={handleCheckHeartbeats}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-superficie border border-madeira/50 text-texto-secundario hover:text-texto hover:bg-superficie-elevada text-xs font-semibold transition-all cursor-pointer"
          >
            <RefreshCw className={cn("w-3.5 h-3.5 text-ambar", isCheckingHeartbeats && "animate-spin")} />
            Varredura de Sinal (Heartbeat)
          </button>
          <button
            onClick={openNewModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-sm font-bold hover:bg-brasa/90 transition-all shadow-lg shadow-brasa/20 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Novo Sensor
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Cadastrados", value: sensors.length, color: "text-texto", bg: "bg-superficie-elevada" },
          {
            label: "Telemetria Ativa",
            value: sensors.filter((s) => s.status === "active").length,
            color: "text-verde-ambiental",
            bg: "bg-verde-ambiental/10",
          },
          {
            label: "Em Manutenção",
            value: sensors.filter((s) => s.status === "maintenance").length,
            color: "text-ambar",
            bg: "bg-ambar/10",
          },
          {
            label: "Sinal Interrompido",
            value: sensors.filter((s) => s.status === "defect" || s.status === "inactive").length,
            color: "text-red-400",
            bg: "bg-red-500/10",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className={cn("flex flex-col gap-1 rounded-2xl border border-madeira/50 p-4 shadow-sm", stat.bg)}
          >
            <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-bold">
              {stat.label}
            </span>
            <span className={cn("text-2xl font-black", stat.color)}>{stat.value}</span>
          </div>
        ))}
      </div>

      {/* Toolbar: Search, Status Filter & Sorting */}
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
              className="w-full bg-superficie border border-madeira/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors"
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
                  "px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border",
                  statusFilter === st
                    ? "bg-brasa text-carvao-profundo border-brasa shadow-xs"
                    : "bg-superficie border-madeira/40 text-texto-secundario hover:text-texto"
                )}
              >
                {st === "all" ? "Todos" : SENSOR_STATUS_LABELS[st as SensorStatus]}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Sorting Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs shrink-0">
          <span className="text-texto-secundario text-xs flex items-center gap-1 mr-1">
            <ArrowUpDown className="w-3.5 h-3.5 text-brasa" />
            Ordenar:
          </span>
          {[
            { id: "code", label: "Código" },
            { id: "lastReading", label: "Leitura" },
            { id: "lastCommunication", label: "Comunicação" },
          ].map((s) => {
            const active = sortField === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleSort(s.id as any)}
                className={cn(
                  "flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-semibold shrink-0 cursor-pointer transition-all",
                  active
                    ? "bg-madeira/40 border-brasa text-texto shadow-xs"
                    : "bg-superficie border-madeira/40 text-texto-secundario hover:text-texto hover:bg-superficie-elevada"
                )}
              >
                {s.label}
                {active && (
                  sortOrder === "asc" ? (
                    <ArrowUp className="w-3 h-3 text-brasa" />
                  ) : (
                    <ArrowDown className="w-3 h-3 text-brasa" />
                  )
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sensor Cards */}
      {paginatedSensors.length > 0 ? (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {paginatedSensors.map((sensor, i) => {
              const statusStyle = SENSOR_STATUS_COLORS[sensor.status];
              const linkedFurnace = furnaces.find((f) => f.sensorIds?.includes(sensor.id));

              return (
                <motion.div
                  key={sensor.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                  className="bg-superficie rounded-2xl border border-madeira/50 p-5 hover:border-madeira-clara hover:bg-superficie-elevada/50 transition-all flex flex-col justify-between shadow-sm"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50">
                          <Cpu className="w-5 h-5 text-texto-secundario" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-texto">{sensor.name}</h3>
                          <p className="text-[11px] text-texto-secundario">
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

                    {/* Details */}
                    <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-sm mb-4">
                      <div>
                        <p className="text-[10px] uppercase text-texto-secundario font-bold">
                          Fabricante / Modelo
                        </p>
                        <p className="text-xs text-texto font-medium">
                          {sensor.manufacturer || "—"} / {sensor.model || "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase text-texto-secundario font-bold">Unidade</p>
                        <p className="text-xs text-texto font-medium">{sensor.unit}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase text-texto-secundario font-bold">Forno Vinculado</p>
                        <p
                          className={cn(
                            "text-xs font-semibold",
                            linkedFurnace ? "text-brasa" : "text-texto-secundario"
                          )}
                        >
                          {linkedFurnace ? linkedFurnace.name : "Nenhum (Pátio)"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase text-texto-secundario font-bold">Última Leitura</p>
                        <p className="text-xs text-texto font-bold flex items-center gap-1">
                          {sensor.status === "active" ? (
                            <Wifi className="w-3 h-3 text-verde-ambiental" />
                          ) : (
                            <WifiOff className="w-3 h-3 text-red-400" />
                          )}
                          {sensor.lastReading !== null ? `${sensor.lastReading}${sensor.unit}` : "—"}
                        </p>
                      </div>
                    </div>

                    {/* Calibração Metrológica Pill */}
                    <div className="flex items-center justify-between p-2 rounded-xl bg-superficie-elevada/60 border border-madeira/30 text-[11px] mb-4">
                      <span className="text-texto-secundario flex items-center gap-1">
                        <SlidersHorizontal className="w-3 h-3 text-ambar" />
                        Offset:{" "}
                        <strong className="text-texto">
                          {(sensor.tempOffset ?? 0) > 0 ? `+${sensor.tempOffset}` : sensor.tempOffset ?? 0}°C
                        </strong>
                      </span>
                      <span className="text-texto-secundario truncate max-w-[130px]" title={sensor.calibrationCertificate}>
                        Laudo:{" "}
                        <strong className="text-sky-400">
                          {sensor.calibrationCertificate || "Pendente"}
                        </strong>
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-3 border-t border-madeira/30">
                    <button
                      type="button"
                      onClick={() => openCalibrationModal(sensor)}
                      className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-superficie-elevada text-xs font-semibold text-amber-400 hover:bg-amber-400/10 border border-amber-400/20 transition-all cursor-pointer"
                      title="Calibração metrológica de curva"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" /> Calibrar
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(sensor)}
                      className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-superficie-elevada text-xs font-bold text-texto hover:bg-madeira/20 transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" /> Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(sensor.id)}
                      className="flex items-center justify-center px-2.5 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer"
                      title="Desativar sensor"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <ServerPagination
            currentPage={currentPage}
            totalPages={Math.ceil(sortedSensors.length / pageSize) || 1}
            totalItems={sortedSensors.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
          />
        </div>
      ) : (
        <EmptyState
          title="Nenhum sensor encontrado"
          description={
            search
              ? "Tente buscar com outros termos."
              : "Cadastre seu primeiro sensor IoT para começar a monitorar os fornos."
          }
          actionLabel="Cadastrar Sensor"
          onAction={openNewModal}
        />
      )}

      {/* Modal CRUD Geral */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-superficie rounded-3xl shadow-2xl border border-madeira/50 p-6 sm:p-8 space-y-4"
            >
              <h2 className="text-xl font-bold text-texto">
                {editingSensor ? "Editar Sensor IoT" : "Novo Sensor de Telemetria"}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1.5 block">
                    Nome do Sensor *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto"
                    placeholder="Ex: Termopar Cúpula Forno 01"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1.5 block">
                    Código do Sensor *
                  </label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto"
                    placeholder="Ex: SEN-TC-001"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1.5 block">
                    Tipo / Protocolo
                  </label>
                  <input
                    type="text"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto"
                    placeholder="Ex: Termopar Tipo K (0 a 1200°C)"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1.5 block">
                    Status Operacional
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as SensorStatus })}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto"
                  >
                    {Object.entries(SENSOR_STATUS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1.5 block">
                    Fabricante
                  </label>
                  <input
                    type="text"
                    value={formData.manufacturer}
                    onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1.5 block">
                    Modelo do Transmissor
                  </label>
                  <input
                    type="text"
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1.5 block">
                    Unidade de Medida
                  </label>
                  <input
                    type="text"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1.5 block">
                    Número de Série (Hardware)
                  </label>
                  <input
                    type="text"
                    value={formData.serialNumber}
                    onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto"
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-madeira/30">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-superficie border border-madeira/50 text-sm font-semibold text-texto-secundario hover:text-texto transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-6 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-sm font-bold shadow-lg shadow-brasa/20 hover:bg-brasa/90 transition-all cursor-pointer"
                >
                  Salvar Sensor
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Calibração Metrológica */}
      <AnimatePresence>
        {isCalibModalOpen && calibratingSensor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-superficie rounded-3xl shadow-2xl border border-madeira/80 p-6 space-y-4"
            >
              <div className="flex items-center gap-2 border-b border-madeira/30 pb-3">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-texto">
                  Calibração Metrológica RBC
                </h3>
              </div>

              <p className="text-xs text-texto-secundario">
                Sensor: <strong className="text-texto">{calibratingSensor.name}</strong> ({calibratingSensor.code}).
                Insira o offset de correção de temperatura obtido em bancada de calibração.
              </p>

              <form onSubmit={handleApplyCalibration} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Offset de Correção (°C) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={calibForm.offset}
                    onChange={(e) => setCalibForm({ ...calibForm, offset: e.target.value })}
                    placeholder="Ex: -1.5 ou +2.0"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    required
                  />
                  <span className="text-[10px] text-texto-secundario mt-1 block">
                    Será somado a todas as leituras brutas recebidas pelo gateway IoT.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Número do Certificado / Laudo RBC *
                  </label>
                  <input
                    type="text"
                    value={calibForm.certificate}
                    onChange={(e) => setCalibForm({ ...calibForm, certificate: e.target.value })}
                    placeholder="Ex: RBC-LAB-2026-0881"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Data de Validade da Calibração *
                  </label>
                  <input
                    type="date"
                    value={calibForm.dueDate}
                    onChange={(e) => setCalibForm({ ...calibForm, dueDate: e.target.value })}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    required
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsCalibModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-texto-secundario hover:text-texto bg-superficie-elevada cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isCalibrating}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-400 text-carvao-profundo hover:bg-amber-300 transition-all shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isCalibrating ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CheckCircle className="w-3.5 h-3.5" />
                    )}
                    Salvar Laudo e Offset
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
