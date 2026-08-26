"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useData } from "@/contexts/data-context";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Search, Plus, Wifi, WifiOff, Settings2, Trash2, Edit2, AlertCircle, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Sensor, SensorStatus } from "@/types/sensor";
import { SENSOR_STATUS_COLORS, SENSOR_STATUS_LABELS } from "@/types/sensor";

export default function SensoresPage() {
  const { sensors, furnaces, addSensor, updateSensor, deleteSensor } = useData();
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSensor, setEditingSensor] = useState<Sensor | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Sensor>>({
    name: "", code: "", type: "Temperatura", manufacturer: "", model: "",
    serialNumber: "", unit: "°C", precision: "", status: "active", notes: ""
  });

  const filteredSensors = sensors.filter(s => 
    !search || 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.code.toLowerCase().includes(search.toLowerCase())
  );

  const openNewModal = () => {
    setEditingSensor(null);
    setFormData({
      name: "", code: "", type: "Temperatura", manufacturer: "", model: "",
      serialNumber: "", unit: "°C", precision: "", status: "active", notes: ""
    });
    setIsModalOpen(true);
  };

  const openEditModal = (sensor: Sensor) => {
    setEditingSensor(sensor);
    setFormData(sensor);
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.code) return;

    if (editingSensor) {
      updateSensor(editingSensor.id, formData);
    } else {
      addSensor({
        ...(formData as Sensor),
        id: `sens_${Date.now()}`,
        furnaceId: null,
        lastReading: null,
        lastCommunication: null,
        createdAt: new Date().toISOString(),
      });
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja remover este sensor? Ele será desvinculado de qualquer forno.")) {
      deleteSensor(id);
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
          title="Gestão de Sensores IoT"
          description="Gerencie os sensores de temperatura e integridade da sua planta"
        />
        <button
          onClick={openNewModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-white text-sm font-semibold hover:bg-brasa/90 transition-all shadow-lg shadow-brasa/20 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Novo Sensor
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total", value: sensors.length, color: "text-texto", bg: "bg-superficie-elevada" },
          { label: "Ativos", value: sensors.filter(s => s.status === "active").length, color: "text-verde-ambiental", bg: "bg-verde-ambiental/10" },
          { label: "Em Manutenção", value: sensors.filter(s => s.status === "maintenance").length, color: "text-ambar", bg: "bg-ambar/10" },
          { label: "Defeituosos", value: sensors.filter(s => s.status === "defect").length, color: "text-red-500", bg: "bg-red-500/10" },
        ].map((stat) => (
          <div key={stat.label} className={cn("flex flex-col gap-1 rounded-2xl border border-madeira/50 p-4 shadow-sm", stat.bg)}>
            <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-bold">{stat.label}</span>
            <span className={cn("text-2xl font-black", stat.color)}>{stat.value}</span>
          </div>
        ))}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-texto-secundario" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar sensores por nome ou código..."
          className="w-full bg-superficie border border-madeira/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors"
        />
      </div>

      {filteredSensors.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredSensors.map((sensor, i) => {
            const statusStyle = SENSOR_STATUS_COLORS[sensor.status];
            const linkedFurnace = furnaces.find(f => f.sensorIds?.includes(sensor.id));

            return (
              <motion.div
                key={sensor.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="bg-superficie rounded-2xl border border-madeira/50 p-5 hover:border-madeira-clara hover:bg-superficie-elevada/50 transition-all flex flex-col group relative"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50">
                      <Cpu className="w-5 h-5 text-texto-secundario" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-texto">{sensor.name}</h3>
                      <p className="text-[11px] text-texto-secundario">{sensor.code} • {sensor.type}</p>
                    </div>
                  </div>
                  
                  <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border border-current/20", statusStyle.bg, statusStyle.text)}>
                    <span className={cn("h-1.5 w-1.5 rounded-full", statusStyle.dot, sensor.status === "active" && "animate-pulse")} />
                    {SENSOR_STATUS_LABELS[sensor.status]}
                  </span>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-sm mb-5 flex-1">
                  <div>
                    <p className="text-[10px] uppercase text-texto-secundario font-bold">Fabricante / Modelo</p>
                    <p className="text-xs text-texto font-medium">{sensor.manufacturer || "—"} / {sensor.model || "—"}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-texto-secundario font-bold">Unidade</p>
                    <p className="text-xs text-texto font-medium">{sensor.unit}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-texto-secundario font-bold">Forno Vinculado</p>
                    <p className={cn("text-xs font-medium", linkedFurnace ? "text-brasa" : "text-texto-secundario")}>
                      {linkedFurnace ? linkedFurnace.name : "Nenhum"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-texto-secundario font-bold">Última Leitura</p>
                    <p className="text-xs text-texto font-medium flex items-center gap-1">
                      {sensor.status === 'active' ? <Wifi className="w-3 h-3 text-verde-ambiental" /> : <WifiOff className="w-3 h-3 text-red-400" />}
                      {sensor.lastReading !== null ? `${sensor.lastReading}${sensor.unit}` : "—"}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t border-madeira/30">
                  <button onClick={() => openEditModal(sensor)} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-superficie-elevada text-xs font-bold text-texto hover:bg-madeira/20 transition-colors">
                    <Edit2 className="w-3.5 h-3.5" /> Editar
                  </button>
                  <button onClick={() => handleDelete(sensor.id)} className="flex items-center justify-center px-3 py-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="Nenhum sensor encontrado"
          description={search ? "Tente buscar com outros termos." : "Cadastre seu primeiro sensor IoT para começar a monitorar os fornos."}
          actionLabel="Cadastrar Sensor"
          onAction={openNewModal}
        />
      )}

      {/* Modal CRUD */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-2xl bg-superficie rounded-3xl shadow-2xl border border-madeira/50 p-6 sm:p-8">
              <h2 className="text-xl font-bold text-texto mb-6">{editingSensor ? "Editar Sensor" : "Novo Sensor"}</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1.5 block">Nome do Sensor *</label>
                  <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto" placeholder="Ex: Sensor Interno 01" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1.5 block">Código do Sensor *</label>
                  <input type="text" value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value })} className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto" placeholder="Ex: SENS-001" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1.5 block">Tipo</label>
                  <input type="text" value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto" placeholder="Ex: Temperatura" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1.5 block">Status</label>
                  <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value as SensorStatus })} className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto">
                    {Object.entries(SENSOR_STATUS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1.5 block">Fabricante</label>
                  <input type="text" value={formData.manufacturer} onChange={e => setFormData({ ...formData, manufacturer: e.target.value })} className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1.5 block">Modelo</label>
                  <input type="text" value={formData.model} onChange={e => setFormData({ ...formData, model: e.target.value })} className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1.5 block">Unidade de Medida</label>
                  <input type="text" value={formData.unit} onChange={e => setFormData({ ...formData, unit: e.target.value })} className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-texto-secundario mb-1.5 block">Número de Série</label>
                  <input type="text" value={formData.serialNumber} onChange={e => setFormData({ ...formData, serialNumber: e.target.value })} className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto" />
                </div>
              </div>

              <div className="flex gap-3 justify-end">
                <button onClick={() => setIsModalOpen(false)} className="px-4 py-2.5 rounded-xl bg-superficie border border-madeira/50 text-sm font-semibold text-texto-secundario hover:text-texto transition-all">Cancelar</button>
                <button onClick={handleSave} className="px-6 py-2.5 rounded-xl bg-brasa text-white text-sm font-bold shadow-lg shadow-brasa/20 hover:bg-brasa/90 transition-all">Salvar Sensor</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
