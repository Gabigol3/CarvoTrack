"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, TreePine, Trash2, Edit2, CheckCircle2, XCircle, X, Save } from "lucide-react";
import { showToast } from "@/lib/toast";
import { ModernSelect } from "@/components/shared/modern-select";

export interface WoodSpecies {
  id: string;
  name: string;
  species: string;
  density: string;
  moisture: string;
  status: "ativo" | "inativo";
}

const STORAGE_KEY = "carvotrack_woods_list_v1";

const DEFAULT_WOODS: WoodSpecies[] = [
  {
    id: "wood_1",
    name: "Eucalipto Grandis",
    species: "Eucalyptus grandis",
    density: "0.58 g/cm³",
    moisture: "20%",
    status: "ativo",
  },
  {
    id: "wood_2",
    name: "Eucalipto Urograndis (Clone)",
    species: "E. grandis x E. urophylla",
    density: "0.65 g/cm³",
    moisture: "18%",
    status: "ativo",
  },
  {
    id: "wood_3",
    name: "Eucalipto Camaldulensis",
    species: "Eucalyptus camaldulensis",
    density: "0.62 g/cm³",
    moisture: "22%",
    status: "ativo",
  },
];

export function MadeiraTab() {
  const [woods, setWoods] = useState<WoodSpecies[]>(DEFAULT_WOODS);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setWoods(JSON.parse(stored));
      }
    } catch {
      // Ignorar
    }
  }, []);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWood, setEditingWood] = useState<WoodSpecies | null>(null);
  const [form, setForm] = useState({
    name: "",
    species: "",
    density: "",
    moisture: "",
    status: "ativo" as "ativo" | "inativo",
  });

  const saveWoods = (nextWoods: WoodSpecies[]) => {
    setWoods(nextWoods);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextWoods));
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("carvotrack_settings_updated"));
      }
    } catch {
      // Ignorar
    }
  };

  const handleOpenAdd = () => {
    setEditingWood(null);
    setForm({ name: "", species: "", density: "0.50 g/cm³", moisture: "25%", status: "ativo" });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (wood: WoodSpecies) => {
    setEditingWood(wood);
    setForm({
      name: wood.name,
      species: wood.species,
      density: wood.density,
      moisture: wood.moisture,
      status: wood.status,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string, name: string) => {
    const updated = woods.filter((w) => w.id !== id);
    saveWoods(updated);
    showToast(`Espécie "${name}" excluída.`, "success");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast("O nome da madeira é obrigatório.", "warning");
      return;
    }

    if (editingWood) {
      const updated = woods.map((w) =>
        w.id === editingWood.id ? { ...w, ...form } : w
      );
      saveWoods(updated);
      showToast(`Madeira "${form.name}" atualizada.`, "success");
    } else {
      const newWood: WoodSpecies = {
        id: `wood_${Date.now()}`,
        name: form.name.trim(),
        species: form.species.trim() || "Espécie florestal",
        density: form.density.trim() || "0.50 g/cm³",
        moisture: form.moisture.trim() || "25%",
        status: form.status,
      };
      saveWoods([...woods, newWood]);
      showToast(`Madeira "${form.name}" cadastrada.`, "success");
    }
    setIsModalOpen(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-texto">Tipos de Madeira e Biomassa</h2>
          <p className="text-sm text-texto-secundario mt-1">
            Gerencie os clones, espécies e parâmetros de umidade aceitos para carbonização.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 bg-brasa text-carvao-profundo font-bold px-4 py-2.5 rounded-xl hover:bg-brasa/90 transition-all shadow-md active:scale-98"
        >
          <Plus className="w-4 h-4" />
          Novo Tipo
        </button>
      </div>

      <div className="bg-superficie-elevada border border-madeira/30 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-carvao-profundo/50 border-b border-madeira/30 text-xs text-texto-secundario uppercase">
                <th className="px-4 py-3 font-semibold">Nome Vulgar / Clone</th>
                <th className="px-4 py-3 font-semibold">Espécie Científica</th>
                <th className="px-4 py-3 font-semibold">Densidade</th>
                <th className="px-4 py-3 font-semibold">Umidade Média</th>
                <th className="px-4 py-3 font-semibold text-center">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-madeira/30">
              {woods.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-texto-secundario">
                    Nenhum tipo de madeira cadastrado no momento.
                  </td>
                </tr>
              ) : (
                woods.map((wood) => (
                  <tr key={wood.id} className="hover:bg-superficie/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <TreePine className="w-4 h-4 text-verde-ambiental" />
                        <span className="font-semibold text-sm text-texto">{wood.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-texto-secundario italic">{wood.species}</td>
                    <td className="px-4 py-3 text-sm text-texto-secundario">{wood.density}</td>
                    <td className="px-4 py-3 text-sm text-texto-secundario">{wood.moisture}</td>
                    <td className="px-4 py-3 text-center">
                      {wood.status === "ativo" ? (
                        <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-verde-ambiental bg-verde-ambiental/10 px-2 py-1 rounded-full">
                          <CheckCircle2 className="w-3 h-3" /> Ativo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-texto-secundario bg-texto-secundario/10 px-2 py-1 rounded-full">
                          <XCircle className="w-3 h-3" /> Inativo
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(wood)}
                          className="p-1.5 hover:bg-superficie rounded-lg text-texto-secundario hover:text-texto transition-colors"
                          title="Editar espécie"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(wood.id, wood.name)}
                          className="p-1.5 hover:bg-red-500/10 rounded-lg text-texto-secundario hover:text-red-500 transition-colors"
                          title="Excluir espécie"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Cadastro/Edição */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-superficie border border-madeira/80 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/40 pb-3">
                <h3 className="text-lg font-bold text-texto">
                  {editingWood ? "Editar Tipo de Madeira" : "Novo Tipo de Madeira"}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 text-texto-secundario hover:text-texto rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Nome Vulgar / Clone *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ex: Eucalipto Urograndis (Clone GG100)"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Espécie Científica
                  </label>
                  <input
                    type="text"
                    value={form.species}
                    onChange={(e) => setForm({ ...form, species: e.target.value })}
                    placeholder="Ex: Eucalyptus grandis x urophylla"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Densidade Básica
                    </label>
                    <input
                      type="text"
                      value={form.density}
                      onChange={(e) => setForm({ ...form, density: e.target.value })}
                      placeholder="Ex: 0.52 g/cm³"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Umidade Típica
                    </label>
                    <input
                      type="text"
                      value={form.moisture}
                      onChange={(e) => setForm({ ...form, moisture: e.target.value })}
                      placeholder="Ex: 28%"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <ModernSelect<"ativo" | "inativo">
                    label="Status"
                    size="sm"
                    value={form.status}
                    onChange={(val) => setForm({ ...form, status: val })}
                    options={[
                      { value: "ativo", label: "Ativo", badge: "Disponível", badgeColor: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
                      { value: "inativo", label: "Inativo", badge: "Indisponível", badgeColor: "bg-zinc-500/20 text-zinc-400 border-zinc-500/30" },
                    ]}
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-texto-secundario hover:text-texto bg-superficie-elevada hover:bg-superficie"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-brasa text-carvao-profundo hover:bg-brasa/90 shadow-md"
                  >
                    <Save className="w-4 h-4" />
                    Salvar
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


