"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  UserPlus,
  Loader2,
  ChevronDown,
  Check,
  Flame,
  FileText,
  Cpu,
  Truck,
  Users,
  Building2,
  MapPin,
  Shield,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { USER_ROLE_LABELS, type UserRole } from "@/types/user";
import { getUnitsAction, type UnitDTO } from "@/actions/unit";
import { motion, AnimatePresence } from "framer-motion";
import { showToast } from "@/lib/toast";

interface RoleOption {
  role: UserRole;
  label: string;
  badge: string;
  description: string;
  icon: React.ElementType;
  colorClass: string;
  badgeClass: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    role: "operador",
    label: "Operador de Bateria",
    badge: "Chão de Fábrica",
    description: "Controle de carbonização, abastecimento e abertura de fornos.",
    icon: Flame,
    colorClass: "text-amber-500 bg-amber-500/10 border-amber-500/30",
    badgeClass: "bg-amber-500/20 text-amber-300",
  },
  {
    role: "gestor",
    label: "Gestor Industrial",
    badge: "Gestão & Decisão",
    description: "Visão estratégica, custos de produção e relatórios executivos.",
    icon: FileText,
    colorClass: "text-blue-400 bg-blue-500/10 border-blue-500/30",
    badgeClass: "bg-blue-500/20 text-blue-300",
  },
  {
    role: "engenheiro",
    label: "Engenheiro de Processos",
    badge: "Técnico & IoT",
    description: "Curvas térmicas, sensores de temperatura e rendimento gravimétrico.",
    icon: Cpu,
    colorClass: "text-purple-400 bg-purple-500/10 border-purple-500/30",
    badgeClass: "bg-purple-500/20 text-purple-300",
  },
  {
    role: "logistica",
    label: "Analista de Logística",
    badge: "Expedição",
    description: "Gestão de estoques, cargas para siderurgia e rastreamento de frotas.",
    icon: Truck,
    colorClass: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
    badgeClass: "bg-emerald-500/20 text-emerald-300",
  },
  {
    role: "visualizador",
    label: "Auditor / Visualizador",
    badge: "Somente Leitura",
    description: "Acompanhamento de conformidade ESG e auditorias operacionais.",
    icon: Users,
    colorClass: "text-zinc-400 bg-zinc-500/10 border-zinc-500/30",
    badgeClass: "bg-zinc-500/20 text-zinc-300",
  },
];

export default function CadastroPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<UserRole>("operador");
  const [selectedUnit, setSelectedUnit] = useState<UnitDTO | null>(null);
  const [units, setUnits] = useState<UnitDTO[]>([]);

  const [isRoleOpen, setIsRoleOpen] = useState(false);
  const [isUnitOpen, setIsUnitOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const roleDropdownRef = useRef<HTMLDivElement>(null);
  const unitDropdownRef = useRef<HTMLDivElement>(null);

  // Carrega unidades industriais do PostgreSQL
  useEffect(() => {
    async function loadUnits() {
      try {
        const list = await getUnitsAction();
        setUnits(list);
        if (list.length > 0) {
          setSelectedUnit(list[0]);
        }
      } catch (err) {
        console.error("Erro ao carregar unidades:", err);
      }
    }
    loadUnits();
  }, []);

  // Fechar dropdowns ao clicar fora
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (roleDropdownRef.current && !roleDropdownRef.current.contains(e.target as Node)) {
        setIsRoleOpen(false);
      }
      if (unitDropdownRef.current && !unitDropdownRef.current.contains(e.target as Node)) {
        setIsUnitOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!name.trim()) errs.name = "Informe o nome completo.";
    else if (name.trim().length < 3) errs.name = "Nome deve ter pelo menos 3 caracteres.";

    if (!email.trim()) errs.email = "Informe o e-mail.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "E-mail inválido.";

    if (!password) errs.password = "Informe a senha.";
    else if (password.length < 6) errs.password = "Senha deve ter pelo menos 6 caracteres.";

    if (!confirmPassword) errs.confirmPassword = "Confirme a senha.";
    else if (password !== confirmPassword) errs.confirmPassword = "As senhas não coincidem.";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      const res = await register(
        name,
        email,
        password,
        role,
        selectedUnit?.id,
        selectedUnit?.name
      );
      if (res.success) {
        showToast(`Conta criada com sucesso! Bem-vindo ao CarvoTrack, ${name}.`, "success");
        router.push("/visao-geral");
      } else {
        setErrors({ form: res.error || "Erro ao criar conta no banco de dados." });
        showToast(res.error || "Erro ao cadastrar usuário.", "error");
      }
    } catch {
      setErrors({ form: "Erro de conexão ao banco. Tente novamente." });
    } finally {
      setIsLoading(false);
    }
  };

  const currentRoleOption = ROLE_OPTIONS.find((r) => r.role === role) || ROLE_OPTIONS[0];
  const CurrentRoleIcon = currentRoleOption.icon;

  const fieldClass = (field: string) =>
    `w-full bg-superficie border rounded-xl px-4 py-3 text-sm text-texto placeholder:text-texto-secundario/50 focus:outline-none focus:ring-1 transition-colors ${
      errors[field]
        ? "border-red-500/60 focus:border-red-500 focus:ring-red-500/30"
        : "border-madeira/50 focus:border-brasa focus:ring-brasa/30"
    }`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full"
    >
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-texto tracking-tight">
          Criar conta no CarvoTrack
        </h1>
        <p className="text-sm text-texto-secundario mt-1">
          Acesse a plataforma industrial de biocarbono e telemetria
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Nome */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="register-name" className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
            Nome completo
          </label>
          <input
            id="register-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Carlos Eduardo de Oliveira"
            autoComplete="name"
            className={fieldClass("name")}
          />
          {errors.name && <span className="text-xs text-red-400">{errors.name}</span>}
        </div>

        {/* E-mail */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="register-email" className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
            E-mail profissional
          </label>
          <input
            id="register-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu.nome@empresa.com"
            autoComplete="email"
            className={fieldClass("email")}
          />
          {errors.email && <span className="text-xs text-red-400">{errors.email}</span>}
        </div>

        {/* Dropdown Profissional: Função / Cargo */}
        <div className="flex flex-col gap-1.5 relative" ref={roleDropdownRef}>
          <label className="text-xs font-semibold uppercase tracking-wider text-texto-secundario flex items-center justify-between">
            <span>Função Operacional</span>
            <span className="text-[10px] text-texto-secundario font-normal lowercase">permissões vinculadas</span>
          </label>

          <button
            type="button"
            onClick={() => {
              setIsRoleOpen(!isRoleOpen);
              setIsUnitOpen(false);
            }}
            className={`w-full flex items-center justify-between bg-superficie border rounded-xl px-3.5 py-2.5 text-sm text-left transition-all cursor-pointer ${
              isRoleOpen
                ? "border-brasa ring-1 ring-brasa/30 shadow-md"
                : "border-madeira/50 hover:border-madeira hover:bg-superficie-elevada"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className={`p-2 rounded-lg border ${currentRoleOption.colorClass}`}>
                <CurrentRoleIcon className="w-4 h-4" />
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-texto text-sm truncate">
                    {currentRoleOption.label}
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${currentRoleOption.badgeClass}`}>
                    {currentRoleOption.badge}
                  </span>
                </div>
                <span className="text-xs text-texto-secundario truncate">
                  {currentRoleOption.description}
                </span>
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-texto-secundario transition-transform duration-200 shrink-0 ml-2 ${
                isRoleOpen ? "rotate-180 text-brasa" : ""
              }`}
            />
          </button>

          {/* Menu Dropdown Flutuante */}
          <AnimatePresence>
            {isRoleOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="absolute z-50 top-full left-0 right-0 mt-1.5 bg-carvao border border-madeira/60 rounded-2xl shadow-2xl backdrop-blur-xl overflow-hidden p-1.5 flex flex-col gap-1 max-h-80 overflow-y-auto"
              >
                {ROLE_OPTIONS.map((item) => {
                  const Icon = item.icon;
                  const isSelected = role === item.role;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => {
                        setRole(item.role);
                        setIsRoleOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all cursor-pointer ${
                        isSelected
                          ? "bg-brasa/10 border border-brasa/30 text-texto"
                          : "hover:bg-superficie border border-transparent text-texto-secundario hover:text-texto"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`p-2 rounded-lg border ${item.colorClass}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`text-sm font-semibold ${isSelected ? "text-brasa" : "text-texto"}`}>
                              {item.label}
                            </span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${item.badgeClass}`}>
                              {item.badge}
                            </span>
                          </div>
                          <span className="text-xs text-texto-secundario mt-0.5 line-clamp-1">
                            {item.description}
                          </span>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="p-1 rounded-full bg-brasa text-carvao-profundo shrink-0 ml-2">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Dropdown Profissional: Unidade Industrial */}
        {units.length > 0 && (
          <div className="flex flex-col gap-1.5 relative" ref={unitDropdownRef}>
            <label className="text-xs font-semibold uppercase tracking-wider text-texto-secundario flex items-center justify-between">
              <span>Unidade Fabril</span>
              <span className="text-[10px] text-texto-secundario font-normal lowercase">planta de alocação</span>
            </label>

            <button
              type="button"
              onClick={() => {
                setIsUnitOpen(!isUnitOpen);
                setIsRoleOpen(false);
              }}
              className={`w-full flex items-center justify-between bg-superficie border rounded-xl px-3.5 py-2.5 text-sm text-left transition-all cursor-pointer ${
                isUnitOpen
                  ? "border-brasa ring-1 ring-brasa/30 shadow-md"
                  : "border-madeira/50 hover:border-madeira hover:bg-superficie-elevada"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                  <Building2 className="w-4 h-4" />
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-texto text-sm truncate">
                      {selectedUnit?.name || "Selecione uma unidade"}
                    </span>
                    {selectedUnit && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono">
                        {selectedUnit.code}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-texto-secundario truncate flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-texto-secundario/70 inline" />
                    {selectedUnit?.city && selectedUnit?.state
                      ? `${selectedUnit.city} - ${selectedUnit.state}`
                      : selectedUnit?.companyName || "CarvoTrack Industrial"}
                  </span>
                </div>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-texto-secundario transition-transform duration-200 shrink-0 ml-2 ${
                  isUnitOpen ? "rotate-180 text-brasa" : ""
                }`}
              />
            </button>

            {/* Menu Dropdown de Unidades */}
            <AnimatePresence>
              {isUnitOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute z-50 top-full left-0 right-0 mt-1.5 bg-carvao border border-madeira/60 rounded-2xl shadow-2xl backdrop-blur-xl overflow-hidden p-1.5 flex flex-col gap-1 max-h-60 overflow-y-auto"
                >
                  {units.map((u) => {
                    const isSelected = selectedUnit?.id === u.id;
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          setSelectedUnit(u);
                          setIsUnitOpen(false);
                        }}
                        className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all cursor-pointer ${
                          isSelected
                            ? "bg-emerald-500/10 border border-emerald-500/30 text-texto"
                            : "hover:bg-superficie border border-transparent text-texto-secundario hover:text-texto"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                            <Building2 className="w-4 h-4" />
                          </div>
                          <div className="flex flex-col min-w-0">
                            <div className="flex items-center gap-2">
                              <span className={`text-sm font-semibold ${isSelected ? "text-emerald-400" : "text-texto"}`}>
                                {u.name}
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono bg-madeira/40 text-texto-secundario">
                                {u.code}
                              </span>
                            </div>
                            <span className="text-xs text-texto-secundario mt-0.5 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-texto-secundario/70 inline" />
                              {u.city && u.state ? `${u.city} - ${u.state}` : u.companyName}
                            </span>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="p-1 rounded-full bg-emerald-500 text-carvao-profundo shrink-0 ml-2">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Senha */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="register-password" className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
            Senha de acesso
          </label>
          <div className="relative">
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              autoComplete="new-password"
              className={`${fieldClass("password")} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-texto-secundario hover:text-texto transition-colors cursor-pointer"
              tabIndex={-1}
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <span className="text-xs text-red-400">{errors.password}</span>}
        </div>

        {/* Confirmar senha */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="register-confirm" className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
            Confirmar senha
          </label>
          <input
            id="register-confirm"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repita a senha para validação"
            autoComplete="new-password"
            className={fieldClass("confirmPassword")}
          />
          {errors.confirmPassword && <span className="text-xs text-red-400">{errors.confirmPassword}</span>}
        </div>

        {/* Mensagem de Erro Geral */}
        {errors.form && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2"
          >
            {errors.form}
          </motion.p>
        )}

        {/* Botão de Envio */}
        <button
          type="submit"
          disabled={isLoading}
          className="flex items-center justify-center gap-2 w-full bg-brasa hover:bg-brasa/90 text-carvao-profundo font-bold rounded-xl px-4 py-3 text-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed mt-2 cursor-pointer shadow-md hover:shadow-lg active:scale-[0.99]"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <UserPlus className="h-4 w-4" />
          )}
          {isLoading ? "Criando conta no banco..." : "Criar conta industrial"}
        </button>
      </form>

      <p className="text-center text-sm text-texto-secundario mt-6">
        Já possui conta ativa?{" "}
        <Link href="/login" className="text-brasa hover:text-ambar font-semibold transition-colors">
          Fazer login
        </Link>
      </p>
    </motion.div>
  );
}
