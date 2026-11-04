"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Building2,
  Factory,
  Plus,
  Search,
  MapPin,
  Users,
  Flame,
  CheckCircle2,
  Trash2,
  Edit2,
  X,
  Save,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/toast";
import {
  getCompaniesAction,
  createCompanyAction,
  deleteCompanyAction,
  getUnitsAction,
  createUnitAction,
  deleteUnitAction,
  type CompanyDTO,
  type UnitDetailDTO,
} from "@/actions/companies";
import { ServerPagination } from "@/components/shared/pagination";
import { useAuth } from "@/contexts/auth-context";
import { canManageCompanies } from "@/lib/permissions";
import { ShieldCheck, Lock } from "lucide-react";
import { ModernSelect } from "@/components/shared/modern-select";

export default function EmpresasPage() {
  const { user } = useAuth();
  const isAdmin = canManageCompanies(user?.role);
  const [activeTab, setActiveTab] = useState<"unidades" | "empresas">("unidades");
  const [companies, setCompanies] = useState<CompanyDTO[]>([]);
  const [units, setUnits] = useState<UnitDetailDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Modais
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [isUnitModalOpen, setIsUnitModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Forms
  const [companyForm, setCompanyForm] = useState({
    name: "",
    corporateName: "",
    cnpj: "",
  });

  const [unitForm, setUnitForm] = useState({
    companyId: "",
    name: "",
    code: "",
    city: "",
    state: "MG",
    latitude: "",
    longitude: "",
  });

  // Paginação
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  async function loadData() {
    setIsLoading(true);
    try {
      const [comps, unies] = await Promise.all([getCompaniesAction(), getUnitsAction()]);
      setCompanies(comps);
      setUnits(unies);
      if (comps.length > 0 && !unitForm.companyId) {
        setUnitForm((prev) => ({ ...prev, companyId: comps[0].id }));
      }
    } catch (err) {
      console.error("Erro ao carregar empresas e unidades:", err);
      showToast("Erro ao carregar dados do banco.", "error");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredCompanies = companies.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.corporateName.toLowerCase().includes(search.toLowerCase()) ||
      c.cnpj.includes(search)
  );

  const filteredUnits = units.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.code.toLowerCase().includes(search.toLowerCase()) ||
      u.city.toLowerCase().includes(search.toLowerCase()) ||
      u.companyName.toLowerCase().includes(search.toLowerCase())
  );

  const paginatedUnits = filteredUnits.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const paginatedCompanies = filteredCompanies.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      showToast("Acesso Negado: Apenas Administradores (ADMIN) podem cadastrar novas empresas.", "error");
      return;
    }
    if (!companyForm.name.trim()) {
      showToast("Informe o nome da empresa.", "warning");
      return;
    }

    setIsSaving(true);
    try {
      const res = await createCompanyAction({
        name: companyForm.name,
        corporateName: companyForm.corporateName,
        cnpj: companyForm.cnpj,
      });

      if (res.success && res.company) {
        showToast(`Empresa "${res.company.name}" cadastrada com sucesso!`, "success");
        setIsCompanyModalOpen(false);
        setCompanyForm({ name: "", corporateName: "", cnpj: "" });
        await loadData();
      } else {
        showToast(res.error || "Erro ao criar empresa.", "error");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCompany = async (id: string, name: string) => {
    if (!isAdmin) {
      showToast("Acesso Negado: Apenas Administradores podem excluir empresas.", "error");
      return;
    }
    if (confirm(`Deseja realmente desativar a empresa "${name}"?`)) {
      const res = await deleteCompanyAction(id);
      if (res.success) {
        showToast(`Empresa "${name}" desativada.`, "success");
        await loadData();
      } else {
        showToast(res.error || "Erro ao desativar empresa.", "error");
      }
    }
  };

  const handleCreateUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      showToast("Acesso Negado: Apenas Administradores (ADMIN) podem cadastrar unidades industriais.", "error");
      return;
    }
    if (!unitForm.name.trim() || !unitForm.code.trim()) {
      showToast("Preencha o nome e o código da unidade.", "warning");
      return;
    }

    const targetCompanyId = unitForm.companyId || (companies[0] ? companies[0].id : "");
    if (!targetCompanyId) {
      showToast("Cadastre uma empresa antes de criar uma unidade.", "warning");
      return;
    }

    setIsSaving(true);
    try {
      const res = await createUnitAction({
        companyId: targetCompanyId,
        name: unitForm.name,
        code: unitForm.code,
        city: unitForm.city,
        state: unitForm.state,
        latitude: unitForm.latitude ? Number(unitForm.latitude) : undefined,
        longitude: unitForm.longitude ? Number(unitForm.longitude) : undefined,
      });

      if (res.success && res.unit) {
        showToast(`Unidade "${res.unit.name}" criada com sucesso!`, "success");
        setIsUnitModalOpen(false);
        setUnitForm({
          companyId: targetCompanyId,
          name: "",
          code: "",
          city: "",
          state: "MG",
          latitude: "",
          longitude: "",
        });
        await loadData();
      } else {
        showToast(res.error || "Erro ao criar unidade.", "error");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteUnit = async (id: string, name: string) => {
    if (!isAdmin) {
      showToast("Acesso Negado: Apenas Administradores podem excluir unidades industriais.", "error");
      return;
    }
    if (confirm(`Deseja realmente desativar a unidade industrial "${name}"?`)) {
      const res = await deleteUnitAction(id);
      if (res.success) {
        showToast(`Unidade "${name}" desativada com sucesso.`, "success");
        await loadData();
      } else {
        showToast(res.error || "Erro ao desativar unidade.", "error");
      }
    }
  };

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Empresas & Unidades Industriais"
          description="Gestão de matriz empresarial, filiais carbonizadoras e unidades operacionais."
        />
        <div className="flex items-center gap-2.5">
          {isAdmin ? (
            <>
              <button
                onClick={() => setIsCompanyModalOpen(true)}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-superficie border border-madeira/50 hover:bg-superficie-elevada text-xs font-semibold text-texto transition-all cursor-pointer"
              >
                <Building2 className="w-4 h-4 text-ambar" />
                Nova Empresa
              </button>
              <button
                onClick={() => setIsUnitModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold hover:bg-brasa/90 shadow-md transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Nova Planta / Unidade
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-superficie-elevada/60 border border-madeira/40 text-texto-secundario text-xs font-medium">
              <Lock className="w-3.5 h-3.5 text-ambar" />
              <span>Cadastro restrito a Administradores</span>
            </div>
          )}
        </div>
      </div>

      {/* Tabs and Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 border-b border-madeira/30 pb-1">
          <button
            onClick={() => {
              setActiveTab("unidades");
              setCurrentPage(1);
            }}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer",
              activeTab === "unidades"
                ? "bg-brasa text-carvao-profundo shadow-sm"
                : "text-texto-secundario hover:text-texto bg-superficie border border-madeira/40"
            )}
          >
            <Factory className="w-4 h-4" />
            Plantas Industriais ({units.length})
          </button>

          <button
            onClick={() => {
              setActiveTab("empresas");
              setCurrentPage(1);
            }}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer",
              activeTab === "empresas"
                ? "bg-brasa text-carvao-profundo shadow-sm"
                : "text-texto-secundario hover:text-texto bg-superficie border border-madeira/40"
            )}
          >
            <Building2 className="w-4 h-4" />
            Empresas ({companies.length})
          </button>
        </div>

        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-texto-secundario" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder={
              activeTab === "unidades"
                ? "Buscar por planta, código ou cidade..."
                : "Buscar por empresa ou CNPJ..."
            }
            className="w-full bg-superficie border border-madeira/50 rounded-xl pl-10 pr-4 py-2 text-xs text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors"
          />
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center items-center py-24">
          <Loader2 className="w-8 h-8 text-brasa animate-spin" />
        </div>
      ) : activeTab === "unidades" ? (
        paginatedUnits.length > 0 ? (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {paginatedUnits.map((unit) => (
                <div
                  key={unit.id}
                  className="flex flex-col justify-between p-5 rounded-2xl bg-superficie border border-madeira/50 hover:border-madeira-clara transition-all group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50 text-brasa">
                          <Factory className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-texto group-hover:text-brasa transition-colors">
                            {unit.name}
                          </h3>
                          <span className="px-2 py-0.5 rounded-md bg-superficie-elevada border border-madeira/50 text-[10px] font-mono font-bold text-texto-secundario">
                            {unit.code}
                          </span>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] text-verde-ambiental font-semibold bg-verde-ambiental/10 px-2 py-0.5 rounded-full border border-verde-ambiental/20">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Ativa
                      </span>
                    </div>

                    <div className="bg-superficie-elevada/40 p-3 rounded-xl border border-madeira/30 mb-3 space-y-1.5 text-xs text-texto-secundario">
                      <div className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-ambar" />
                        <span className="text-texto font-semibold">{unit.companyName}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-madeira-clara" />
                        <span>
                          {unit.city} - {unit.state}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-superficie-elevada/30 border border-madeira/20 flex flex-col">
                        <span className="text-[10px] uppercase font-semibold text-texto-secundario flex items-center gap-1">
                          <Flame className="w-3 h-3 text-brasa" /> Fornos
                        </span>
                        <strong className="text-base text-texto font-bold mt-0.5">
                          {unit.furnacesCount}
                        </strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-superficie-elevada/30 border border-madeira/20 flex flex-col">
                        <span className="text-[10px] uppercase font-semibold text-texto-secundario flex items-center gap-1">
                          <Users className="w-3 h-3 text-sky-400" /> Operadores
                        </span>
                        <strong className="text-base text-texto font-bold mt-0.5">
                          {unit.usersCount}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-madeira/30 flex items-center justify-between text-xs text-texto-secundario">
                    <span>Criado em: {unit.createdAt}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteUnit(unit.id, unit.name)}
                      className="p-1.5 hover:bg-red-500/10 rounded-lg text-texto-secundario hover:text-red-400 transition-colors cursor-pointer"
                      title="Desativar planta"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <ServerPagination
              currentPage={currentPage}
              totalPages={Math.ceil(filteredUnits.length / pageSize) || 1}
              totalItems={filteredUnits.length}
              pageSize={pageSize}
              onPageChange={(p) => setCurrentPage(p)}
              onPageSizeChange={(ps) => {
                setPageSize(ps);
                setCurrentPage(1);
              }}
              pageSizeOptions={[6, 12, 24]}
            />
          </div>
        ) : (
          <EmptyState
            title="Nenhuma unidade fabril encontrada"
            description="Cadastre a primeira planta industrial para começar a alocar fornos e operadores."
            actionLabel="Nova Planta"
            onAction={() => setIsUnitModalOpen(true)}
          />
        )
      ) : paginatedCompanies.length > 0 ? (
        <div className="flex flex-col gap-6">
          <div className="overflow-x-auto bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-madeira/40 text-texto-secundario font-semibold uppercase tracking-wider">
                <tr>
                  <th className="pb-3">Empresa</th>
                  <th className="pb-3">Razão Social</th>
                  <th className="pb-3">CNPJ</th>
                  <th className="pb-3">Plantas Ativas</th>
                  <th className="pb-3">Colaboradores</th>
                  <th className="pb-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-madeira/20">
                {paginatedCompanies.map((comp) => (
                  <tr key={comp.id} className="hover:bg-superficie-elevada/40 transition-colors">
                    <td className="py-3.5 font-bold text-texto flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-ambar shrink-0" />
                      {comp.name}
                    </td>
                    <td className="py-3.5 text-texto-secundario">{comp.corporateName}</td>
                    <td className="py-3.5 font-mono text-texto-secundario">{comp.cnpj}</td>
                    <td className="py-3.5">
                      <span className="font-bold text-texto">{comp.unitsCount}</span> unidade(s)
                    </td>
                    <td className="py-3.5">
                      <span className="font-bold text-texto">{comp.usersCount}</span> usuário(s)
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteCompany(comp.id, comp.name)}
                        className="p-1.5 hover:bg-red-500/10 rounded-lg text-texto-secundario hover:text-red-400 transition-colors cursor-pointer"
                        title="Desativar empresa"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ServerPagination
            currentPage={currentPage}
            totalPages={Math.ceil(filteredCompanies.length / pageSize) || 1}
            totalItems={filteredCompanies.length}
            pageSize={pageSize}
            onPageChange={(p) => setCurrentPage(p)}
            onPageSizeChange={(ps) => {
              setPageSize(ps);
              setCurrentPage(1);
            }}
            pageSizeOptions={[6, 12, 24]}
          />
        </div>
      ) : (
        <EmptyState
          title="Nenhuma empresa cadastrada"
          description="Cadastre a empresa controladora."
          actionLabel="Nova Empresa"
          onAction={() => setIsCompanyModalOpen(true)}
        />
      )}

      {/* Modal Nova Empresa */}
      <AnimatePresence>
        {isCompanyModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-superficie border border-madeira/80 rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/40 pb-3">
                <h3 className="text-lg font-bold text-texto flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-ambar" />
                  Cadastrar Nova Empresa
                </h3>
                <button
                  type="button"
                  onClick={() => setIsCompanyModalOpen(false)}
                  className="p-1 text-texto-secundario hover:text-texto rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateCompany} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Nome Fantasia *
                  </label>
                  <input
                    type="text"
                    required
                    value={companyForm.name}
                    onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                    placeholder="Ex: BioCarvão Siderúrgica"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Razão Social
                  </label>
                  <input
                    type="text"
                    value={companyForm.corporateName}
                    onChange={(e) =>
                      setCompanyForm({ ...companyForm, corporateName: e.target.value })
                    }
                    placeholder="Ex: BioCarvão Indústria e Comércio Ltda"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    CNPJ
                  </label>
                  <input
                    type="text"
                    value={companyForm.cnpj}
                    onChange={(e) => setCompanyForm({ ...companyForm, cnpj: e.target.value })}
                    placeholder="Ex: 12.345.678/0001-90"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none font-mono"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsCompanyModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-texto-secundario hover:text-texto bg-superficie-elevada cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-brasa text-carvao-profundo hover:bg-brasa/90 shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Salvar Empresa
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Nova Unidade */}
      <AnimatePresence>
        {isUnitModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-superficie border border-madeira/80 rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/40 pb-3">
                <h3 className="text-lg font-bold text-texto flex items-center gap-2">
                  <Factory className="w-5 h-5 text-brasa" />
                  Cadastrar Nova Planta / Unidade
                </h3>
                <button
                  type="button"
                  onClick={() => setIsUnitModalOpen(false)}
                  className="p-1 text-texto-secundario hover:text-texto rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateUnit} className="space-y-3.5">
                <div>
                  <ModernSelect
                    label="Empresa Controladora *"
                    value={unitForm.companyId}
                    onChange={(val) => setUnitForm({ ...unitForm, companyId: val })}
                    searchable
                    placeholder="Selecione a empresa controladora..."
                    options={companies.map((c) => ({
                      value: c.id,
                      label: c.name,
                      sublabel: c.cnpj,
                    }))}
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Nome da Planta *
                    </label>
                    <input
                      type="text"
                      required
                      value={unitForm.name}
                      onChange={(e) => setUnitForm({ ...unitForm, name: e.target.value })}
                      placeholder="Ex: Planta Curvelo - Bateria 1"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Código *
                    </label>
                    <input
                      type="text"
                      required
                      value={unitForm.code}
                      onChange={(e) => setUnitForm({ ...unitForm, code: e.target.value })}
                      placeholder="UNI-002"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none uppercase"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Cidade
                    </label>
                    <input
                      type="text"
                      value={unitForm.city}
                      onChange={(e) => setUnitForm({ ...unitForm, city: e.target.value })}
                      placeholder="Ex: Curvelo"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Estado (UF)
                    </label>
                    <input
                      type="text"
                      maxLength={2}
                      value={unitForm.state}
                      onChange={(e) => setUnitForm({ ...unitForm, state: e.target.value.toUpperCase() })}
                      placeholder="MG"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none uppercase"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Latitude (GPS)
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      value={unitForm.latitude}
                      onChange={(e) => setUnitForm({ ...unitForm, latitude: e.target.value })}
                      placeholder="-18.7564"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Longitude (GPS)
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      value={unitForm.longitude}
                      onChange={(e) => setUnitForm({ ...unitForm, longitude: e.target.value })}
                      placeholder="-44.4312"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsUnitModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-texto-secundario hover:text-texto bg-superficie-elevada cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-brasa text-carvao-profundo hover:bg-brasa/90 shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Salvar Planta Industrial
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
