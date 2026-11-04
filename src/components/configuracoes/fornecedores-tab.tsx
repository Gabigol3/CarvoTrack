"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Building2, Trash2, Edit2, CheckCircle2, XCircle, X, Save } from "lucide-react";
import { showToast } from "@/lib/toast";
import { ModernSelect } from "@/components/shared/modern-select";

export interface Supplier {
  id: string;
  name: string;
  cnpj: string;
  contact: string;
  city: string;
  status: "ativo" | "inativo";
}

const STORAGE_KEY = "carvotrack_suppliers_list_v1";

const DEFAULT_SUPPLIERS: Supplier[] = [
  {
    id: "sup_1",
    name: "Florestas do Cerrado Ltda",
    cnpj: "18.293.001/0001-44",
    contact: "(38) 9988-1122",
    city: "Curvelo / MG",
    status: "ativo",
  },
  {
    id: "sup_2",
    name: "Madeireira Rio Doce S/A",
    cnpj: "22.109.840/0002-19",
    contact: "(31) 9876-5432",
    city: "Governador Valadares / MG",
    status: "ativo",
  },
  {
    id: "sup_3",
    name: "Silvicultura Planalto Verde",
    cnpj: "09.432.110/0001-88",
    contact: "(37) 9912-3344",
    city: "Bom Despacho / MG",
    status: "ativo",
  },
];

export function FornecedoresTab() {
  const [suppliers, setSuppliers] = useState<Supplier[]>(DEFAULT_SUPPLIERS);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setSuppliers(JSON.parse(stored));
      }
    } catch {
      // Ignorar erro
    }
  }, []);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [form, setForm] = useState({
    name: "",
    cnpj: "",
    contact: "",
    city: "",
    status: "ativo" as "ativo" | "inativo",
  });

  const saveSuppliers = (nextSuppliers: Supplier[]) => {
    setSuppliers(nextSuppliers);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSuppliers));
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("carvotrack_settings_updated"));
      }
    } catch {
      // Ignorar erros de quota
    }
  };

  const handleOpenAdd = () => {
    setEditingSupplier(null);
    setForm({ name: "", cnpj: "", contact: "", city: "", status: "ativo" });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sup: Supplier) => {
    setEditingSupplier(sup);
    setForm({
      name: sup.name,
      cnpj: sup.cnpj,
      contact: sup.contact,
      city: sup.city,
      status: sup.status,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string, name: string) => {
    const updated = suppliers.filter((s) => s.id !== id);
    saveSuppliers(updated);
    showToast(`Fornecedor "${name}" excluído com sucesso.`, "success");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast("O nome do fornecedor é obrigatório.", "warning");
      return;
    }

    if (editingSupplier) {
      const updated = suppliers.map((s) =>
        s.id === editingSupplier.id ? { ...s, ...form } : s
      );
      saveSuppliers(updated);
      showToast(`Fornecedor "${form.name}" atualizado.`, "success");
    } else {
      const newSup: Supplier = {
        id: `sup_${Date.now()}`,
        name: form.name.trim(),
        cnpj: form.cnpj.trim() || "Não informado",
        contact: form.contact.trim() || "Não informado",
        city: form.city.trim() || "Não informada",
        status: form.status,
      };
      saveSuppliers([...suppliers, newSup]);
      showToast(`Fornecedor "${form.name}" cadastrado.`, "success");
    }
    setIsModalOpen(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-texto">Gestão de Fornecedores</h2>
          <p className="text-sm text-texto-secundario mt-1">
            Gerencie os fornecedores de madeira, biomassa e insumos florestais.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 bg-brasa text-carvao-profundo font-bold px-4 py-2.5 rounded-xl hover:bg-brasa/90 transition-all shadow-md active:scale-98"
        >
          <Plus className="w-4 h-4" />
          Novo Fornecedor
        </button>
      </div>

      <div className="bg-superficie-elevada border border-madeira/30 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-carvao-profundo/50 border-b border-madeira/30 text-xs text-texto-secundario uppercase">
                <th className="px-4 py-3 font-semibold">Fornecedor</th>
                <th className="px-4 py-3 font-semibold">CNPJ</th>
                <th className="px-4 py-3 font-semibold">Contato</th>
                <th className="px-4 py-3 font-semibold">Localização</th>
                <th className="px-4 py-3 font-semibold text-center">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-madeira/30">
              {suppliers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-texto-secundario">
                    Nenhum fornecedor cadastrado no momento.
                  </td>
                </tr>
              ) : (
                suppliers.map((supplier) => (
                  <tr key={supplier.id} className="hover:bg-superficie/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-texto-secundario" />
                        <span className="font-semibold text-sm text-texto">{supplier.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-texto-secundario">{supplier.cnpj}</td>
                    <td className="px-4 py-3 text-sm text-texto-secundario">{supplier.contact}</td>
                    <td className="px-4 py-3 text-sm text-texto-secundario">{supplier.city}</td>
                    <td className="px-4 py-3 text-center">
                      {supplier.status === "ativo" ? (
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
                          onClick={() => handleOpenEdit(supplier)}
                          className="p-1.5 hover:bg-superficie rounded-lg text-texto-secundario hover:text-texto transition-colors"
                          title="Editar fornecedor"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(supplier.id, supplier.name)}
                          className="p-1.5 hover:bg-red-500/10 rounded-lg text-texto-secundario hover:text-red-500 transition-colors"
                          title="Excluir fornecedor"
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
                  {editingSupplier ? "Editar Fornecedor" : "Novo Fornecedor"}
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
                    Razão Social / Nome Fantasia *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ex: Florestal Minas Ltda"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    CNPJ / Documento
                  </label>
                  <input
                    type="text"
                    value={form.cnpj}
                    onChange={(e) => setForm({ ...form, cnpj: e.target.value })}
                    placeholder="Ex: 00.000.000/0001-00"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Telefone / Contato
                    </label>
                    <input
                      type="text"
                      value={form.contact}
                      onChange={(e) => setForm({ ...form, contact: e.target.value })}
                      placeholder="(00) 00000-0000"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Cidade / UF
                    </label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="Ex: Sete Lagoas - MG"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <ModernSelect<"ativo" | "inativo">
                    label="Status Operacional"
                    size="sm"
                    value={form.status}
                    onChange={(val) => setForm({ ...form, status: val })}
                    options={[
                      { value: "ativo", label: "Ativo", badge: "Homologado", badgeColor: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
                      { value: "inativo", label: "Inativo", badge: "Suspenso", badgeColor: "bg-zinc-500/20 text-zinc-400 border-zinc-500/30" },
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


