"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageHeader } from "@/components/shared/page-header";
import {
  User as UserIcon,
  Mail,
  Phone,
  Clock,
  Briefcase,
  Shield,
  Calendar,
  Building2,
  Award,
  Sparkles,
  Camera,
  Edit3,
  Save,
  X,
  CheckCircle2,
  Flame,
  FileText,
  Cpu,
  Truck,
  ShieldAlert,
  ArrowRightLeft,
  Upload,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { USER_ROLE_LABELS, type User, type UserRole } from "@/types/user";
import { ROLE_DETAILS } from "@/lib/permissions";
import { showToast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Lock, KeyRound, Loader2 } from "lucide-react";
import { changePasswordAction } from "@/actions/users";

const ROLE_ICONS: Record<UserRole, React.ElementType> = {
  admin: ShieldAlert,
  gestor: FileText,
  engenheiro: Cpu,
  operador: Flame,
  logistica: Truck,
  visualizador: UserIcon,
};

const PRESET_AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80",
];

type GenderOption = "Masculino" | "Feminino" | "Não-binário" | "Outro" | "Prefiro não informar";

export default function PerfilPage() {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Modal Alterar Senha
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Form State
  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    phone: string;
    age: number;
    gender: GenderOption;
    workShift: string;
    description: string;
    avatarUrl: string;
    unitName: string;
    admissionDate: string;
  }>({
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "(38) 99841-2030",
    age: user?.age ?? 32,
    gender: (user?.gender ?? "Masculino") as GenderOption,
    workShift: user?.workShift ?? "Administrativo Integral (08h às 18h)",
    description:
      user?.description ??
      "Colaborador industrial na CarvoTrack com atuação no monitoramento e governança de produção sustentável.",
    avatarUrl: user?.avatarUrl ?? "",
    unitName: user?.unitName ?? "Unidade Matriz (Curvelo/MG)",
    admissionDate: user?.admissionDate ?? "15/01/2023",
  });

  // Sync with current user when user changes
  const handleStartEdit = () => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        phone: user.phone || "(38) 99841-2030",
        age: user.age || 32,
        gender: (user.gender || "Masculino") as GenderOption,
        workShift: user.workShift || "Administrativo Integral (08h às 18h)",
        description:
          user.description ||
          "Colaborador industrial na CarvoTrack com atuação no monitoramento e governança de produção sustentável.",
        avatarUrl: user.avatarUrl || "",
        unitName: user.unitName,
        admissionDate: user.admissionDate || "15/01/2023",
      });
    }
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!formData.name.trim() || !formData.email.trim()) {
      showToast("Nome e e-mail são obrigatórios.", "warning");
      return;
    }

    const initials = formData.name
      .split(" ")
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("")
      .slice(0, 2) || "CT";

    const updatedUser: User = {
      ...user,
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      age: Number(formData.age) || user.age || 30,
      gender: formData.gender as User["gender"],
      workShift: formData.workShift.trim(),
      description: formData.description.trim(),
      avatarUrl: formData.avatarUrl.trim() || undefined,
      avatarInitials: initials,
      unitName: formData.unitName.trim(),
      admissionDate: formData.admissionDate.trim(),
    };

    const res = await updateUser(updatedUser);
    if (res.success) {
      setIsEditing(false);
      showToast("Perfil atualizado no banco de dados com sucesso!", "success");
    } else {
      showToast(res.error || "Erro ao atualizar perfil no banco de dados.", "error");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast("A imagem deve ter no máximo 2MB.", "warning");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setFormData((prev) => ({ ...prev, avatarUrl: base64 }));
        showToast("Foto carregada para o preview!", "info");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordForm.currentPassword) {
      showToast("Informe a senha atual.", "warning");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      showToast("A nova senha deve ter no mínimo 6 caracteres.", "warning");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast("A confirmação da nova senha não confere.", "warning");
      return;
    }

    setIsChangingPassword(true);
    try {
      const res = await changePasswordAction(
        passwordForm.currentPassword,
        passwordForm.newPassword
      );
      if (res.success) {
        showToast("Senha alterada com sucesso!", "success");
        setIsPasswordModalOpen(false);
        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        showToast(res.error || "Erro ao alterar senha.", "error");
      }
    } finally {
      setIsChangingPassword(false);
    }
  };

  const roleMeta = ROLE_DETAILS[user?.role || "operador"];
  const RoleIcon = ROLE_ICONS[user?.role || "operador"] || UserIcon;

  return (
    <motion.div
      className="flex flex-col gap-8 pb-16 max-w-5xl mx-auto"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Portfólio & Perfil do Colaborador"
          description="Informações cadastrais, escala de trabalho, histórico funcional e competências industriais."
        />
        <div className="flex items-center gap-2">
          <Link
            href="/usuarios"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-superficie border border-madeira/50 text-texto hover:text-brasa hover:bg-superficie-elevada text-xs font-bold transition-all"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            Gestão de Usuários
          </Link>
          <button
            type="button"
            onClick={() => setIsPasswordModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-superficie border border-madeira/50 hover:bg-superficie-elevada text-xs font-bold text-texto transition-all cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-ambar" />
            Alterar Senha
          </button>
          {!isEditing ? (
            <button
              onClick={handleStartEdit}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brasa text-carvao-profundo font-bold text-xs shadow-md hover:bg-brasa/90 transition-all cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              Editar Portfólio
            </button>
          ) : (
            <button
              onClick={() => setIsEditing(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-superficie border border-madeira/50 text-texto-secundario hover:text-texto text-xs font-bold transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
              Cancelar
            </button>
          )}
        </div>
      </div>

      {/* Main Profile Header Hero Card */}
      <div className="relative overflow-hidden rounded-3xl bg-superficie border border-madeira/50 shadow-xl">
        {/* Cover Background */}
        <div className="h-36 sm:h-44 w-full bg-gradient-to-r from-madeira-escura via-superficie-elevada to-madeira-escura relative">
          <div className="absolute inset-0 bg-[radial-gradient(#e05a1e_1px,transparent_1px)] [background-size:16px_16px] opacity-15" />
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-carvao-profundo/80 backdrop-blur-md border border-verde-ambiental/30 text-verde-ambiental text-[11px] font-bold flex items-center gap-1.5 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-verde-ambiental animate-pulse" />
              {user?.status === "active" ? "Acesso Ativo" : "Acesso Inativo"}
            </span>
          </div>
        </div>

        {/* Profile Details Bar */}
        <div className="px-6 sm:px-8 pb-8 pt-0 relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-5 -mt-16 sm:-mt-20 mb-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
              {/* Avatar / Photo with Glow */}
              <div className="relative group">
                <div className="h-28 w-28 sm:h-32 sm:w-32 rounded-3xl bg-carvao border-4 border-superficie overflow-hidden shadow-2xl flex items-center justify-center text-3xl font-black text-brasa relative">
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="tracking-wider">{user?.avatarInitials ?? "CT"}</span>
                  )}
                </div>
                {isEditing && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 rounded-3xl bg-carvao/80 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-xs font-bold gap-1"
                    title="Trocar Foto"
                  >
                    <Camera className="w-5 h-5 text-brasa" />
                    Alterar Foto
                  </button>
                )}
              </div>

              {/* Identity & Role */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-black text-texto tracking-tight">
                    {user?.name ?? "Colaborador"}
                  </h1>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shadow-sm",
                      roleMeta.badgeBg,
                      roleMeta.badgeColor,
                      roleMeta.badgeBorder
                    )}
                  >
                    <RoleIcon className="w-3.5 h-3.5 shrink-0" />
                    {user ? USER_ROLE_LABELS[user.role] : "Operador"}
                  </span>
                </div>
                <p className="text-sm text-texto-secundario flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-madeira-clara" />
                  {user?.unitName ?? "Unidade Matriz (Curvelo/MG)"}
                </p>
              </div>
            </div>

            {/* Quick Summary Pill */}
            <div className="flex items-center gap-3 bg-superficie-elevada/80 p-3 rounded-2xl border border-madeira/40 text-xs text-texto-secundario">
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-texto-secundario">
                  Escala de Trabalho
                </span>
                <span className="font-bold text-texto flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-ambar" />
                  {user?.workShift ?? "12x36 — Diurno"}
                </span>
              </div>
            </div>
          </div>

          {/* Edit Form OR Portfolio Display */}
          <AnimatePresence mode="wait">
            {isEditing ? (
              <motion.form
                key="edit-form"
                onSubmit={handleSave}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col gap-6 pt-4 border-t border-madeira/30"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  className="hidden"
                />

                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-texto uppercase tracking-wider flex items-center gap-2">
                    <Edit3 className="w-4 h-4 text-brasa" />
                    Editar Informações do Portfólio
                  </h3>
                  <span className="text-xs text-texto-secundario">
                    * Todos os campos são sincronizados com o sistema
                  </span>
                </div>

                {/* Preset Avatars or Custom URL */}
                <div className="p-4 rounded-2xl bg-superficie-elevada border border-madeira/40 flex flex-col gap-3">
                  <span className="text-xs font-bold text-texto">
                    Foto de Perfil / Avatar:
                  </span>
                  <div className="flex items-center gap-3 overflow-x-auto pb-1">
                    {PRESET_AVATARS.map((url, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, avatarUrl: url }))}
                        className={cn(
                          "h-12 w-12 rounded-xl overflow-hidden border-2 shrink-0 transition-transform hover:scale-105 cursor-pointer",
                          formData.avatarUrl === url
                            ? "border-brasa ring-2 ring-brasa/40"
                            : "border-madeira/50 opacity-70 hover:opacity-100"
                        )}
                      >
                        <img src={url} alt={`Avatar ${idx}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="h-12 px-3 rounded-xl border border-dashed border-madeira-clara hover:border-brasa bg-carvao/50 text-texto-secundario hover:text-texto text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      Upload do PC
                    </button>
                    {formData.avatarUrl && (
                      <button
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, avatarUrl: "" }))}
                        className="text-xs text-red-400 hover:underline shrink-0 cursor-pointer ml-2"
                      >
                        Remover foto
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-1.5 block">
                      Nome Completo *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto focus:border-brasa focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-1.5 block">
                      E-mail de Contato *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto focus:border-brasa focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-1.5 block">
                      Telefone de Contato *
                    </label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="(38) 99841-2030"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto focus:border-brasa focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-1.5 block">
                      Idade (anos) *
                    </label>
                    <input
                      type="number"
                      min="18"
                      max="80"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto focus:border-brasa focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-1.5 block">
                      Gênero *
                    </label>
                    <select
                      value={formData.gender}
                      onChange={(e) =>
                        setFormData({ ...formData, gender: e.target.value as GenderOption })
                      }
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto focus:border-brasa focus:outline-none cursor-pointer"
                    >
                      <option value="Masculino">Masculino</option>
                      <option value="Feminino">Feminino</option>
                      <option value="Não-binário">Não-binário</option>
                      <option value="Outro">Outro</option>
                      <option value="Prefiro não informar">Prefiro não informar</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-1.5 block">
                      Escala / Turno de Trabalho *
                    </label>
                    <input
                      type="text"
                      value={formData.workShift}
                      onChange={(e) => setFormData({ ...formData, workShift: e.target.value })}
                      placeholder="Ex: 12x36 — Diurno (07h às 19h)"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto focus:border-brasa focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-1.5 block">
                    Portfólio / Biografia Profissional *
                  </label>
                  <textarea
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Descreva sua experiência, rotina no pátio/fornos e responsabilidades industriais..."
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl p-4 text-sm text-texto focus:border-brasa focus:outline-none resize-none leading-relaxed"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold text-texto-secundario hover:text-texto bg-superficie-elevada hover:bg-superficie transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold bg-brasa text-carvao-profundo hover:bg-brasa/90 shadow-lg shadow-brasa/20 transition-all cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Salvar Alterações
                  </button>
                </div>
              </motion.form>
            ) : (
              <motion.div
                key="portfolio-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-6"
              >
                {/* Breve Portfólio / Descrição */}
                <div className="p-5 sm:p-6 rounded-2xl bg-superficie-elevada/60 border border-madeira/30">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-texto-secundario mb-2.5 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-brasa" />
                    Portfólio & Resumo de Atuação
                  </h3>
                  <p className="text-sm text-texto leading-relaxed">
                    {user?.description ??
                      "Colaborador industrial na CarvoTrack com atuação no monitoramento e governança de produção sustentável."}
                  </p>
                </div>

                {/* Grid de Informações Funcionais, Pessoais e de Contato */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Escala */}
                  <div className="p-4 rounded-2xl bg-superficie-elevada/40 border border-madeira/30 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-texto-secundario mb-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider">
                        Escala de Trabalho
                      </span>
                      <Clock className="w-4 h-4 text-ambar" />
                    </div>
                    <span className="text-sm font-bold text-texto">
                      {user?.workShift ?? "12x36 — Diurno"}
                    </span>
                    <span className="text-[10px] text-texto-secundario mt-1">Turno regular de planta</span>
                  </div>

                  {/* Cargo */}
                  <div className="p-4 rounded-2xl bg-superficie-elevada/40 border border-madeira/30 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-texto-secundario mb-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider">
                        Cargo & Função
                      </span>
                      <Briefcase className="w-4 h-4 text-brasa" />
                    </div>
                    <span className="text-sm font-bold text-texto">
                      {user ? USER_ROLE_LABELS[user.role] : "Operador"}
                    </span>
                    <span className="text-[10px] text-texto-secundario mt-1">Nível Operacional</span>
                  </div>

                  {/* Idade e Gênero */}
                  <div className="p-4 rounded-2xl bg-superficie-elevada/40 border border-madeira/30 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-texto-secundario mb-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider">
                        Idade & Gênero
                      </span>
                      <UserIcon className="w-4 h-4 text-sky-400" />
                    </div>
                    <span className="text-sm font-bold text-texto">
                      {user?.age ?? 32} anos • {user?.gender ?? "Masculino"}
                    </span>
                    <span className="text-[10px] text-texto-secundario mt-1">Dados cadastrais</span>
                  </div>

                  {/* Telefone */}
                  <div className="p-4 rounded-2xl bg-superficie-elevada/40 border border-madeira/30 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-texto-secundario mb-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider">
                        Telefone de Contato
                      </span>
                      <Phone className="w-4 h-4 text-emerald-400" />
                    </div>
                    <a
                      href={`tel:${user?.phone ?? "(38) 99841-2030"}`}
                      className="text-sm font-bold text-texto hover:text-emerald-400 transition-colors"
                    >
                      {user?.phone ?? "(38) 99841-2030"}
                    </a>
                    <span className="text-[10px] text-texto-secundario mt-1">Celular / WhatsApp</span>
                  </div>
                </div>

                {/* Segunda Linha: E-mail, Unidade, Data de Admissão, Segurança */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Email */}
                  <div className="p-4 rounded-2xl bg-superficie-elevada/40 border border-madeira/30 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-texto-secundario mb-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider">
                        E-mail Corporativo
                      </span>
                      <Mail className="w-4 h-4 text-purple-400" />
                    </div>
                    <a
                      href={`mailto:${user?.email ?? "usuario@carvotrack.com"}`}
                      className="text-sm font-bold text-texto hover:text-brasa transition-colors truncate"
                    >
                      {user?.email ?? "usuario@carvotrack.com"}
                    </a>
                    <span className="text-[10px] text-texto-secundario mt-1">Acesso ao portal</span>
                  </div>

                  {/* Unidade */}
                  <div className="p-4 rounded-2xl bg-superficie-elevada/40 border border-madeira/30 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-texto-secundario mb-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider">
                        Unidade Industrial
                      </span>
                      <Building2 className="w-4 h-4 text-madeira-clara" />
                    </div>
                    <span className="text-sm font-bold text-texto truncate">
                      {user?.unitName ?? "Unidade Matriz"}
                    </span>
                    <span className="text-[10px] text-texto-secundario mt-1">Lotação operacional</span>
                  </div>

                  {/* Admissão */}
                  <div className="p-4 rounded-2xl bg-superficie-elevada/40 border border-madeira/30 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-texto-secundario mb-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider">
                        Tempo de Empresa
                      </span>
                      <Calendar className="w-4 h-4 text-amber-400" />
                    </div>
                    <span className="text-sm font-bold text-texto">
                      Desde {user?.admissionDate ?? "15/01/2023"}
                    </span>
                    <span className="text-[10px] text-verde-ambiental font-semibold mt-1">Colaborador Ativo</span>
                  </div>
                </div>

                {/* Habilidades e Certificações */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                  <div className="p-5 rounded-2xl bg-superficie-elevada/40 border border-madeira/30 flex flex-col gap-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-texto-secundario flex items-center gap-2">
                      <Award className="w-4 h-4 text-brasa" />
                      Competências & Habilidades Principais
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {(user?.skills ?? [
                        "Operação de Fornos",
                        "Controle de Pirólise",
                        "Segurança Industrial",
                        "Recebimento de Madeira",
                      ]).map((skill, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 rounded-xl bg-superficie border border-madeira/40 text-xs font-semibold text-texto shadow-xs"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-superficie-elevada/40 border border-madeira/30 flex flex-col gap-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-texto-secundario flex items-center gap-2">
                      <Shield className="w-4 h-4 text-verde-ambiental" />
                      Certificações & Normas Regulamentadoras
                    </h4>
                    <div className="flex flex-col gap-1.5">
                      {(user?.certifications ?? [
                        "NR-12 Segurança em Máquinas",
                        "NR-33 Espaço Confinado",
                        "Brigada de Incêndio Industrial",
                      ]).map((cert, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-texto font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 text-verde-ambiental shrink-0" />
                          <span>{cert}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Modal Alterar Senha */}
      <AnimatePresence>
        {isPasswordModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-superficie border border-madeira/80 rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/40 pb-3">
                <h3 className="text-lg font-bold text-texto flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-ambar" />
                  Alterar Senha de Acesso
                </h3>
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="p-1 text-texto-secundario hover:text-texto rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Senha Atual *
                  </label>
                  <input
                    type="password"
                    required
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                    }
                    placeholder="••••••••"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Nova Senha (mín. 6 dígitos) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                    }
                    placeholder="••••••••"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Confirmar Nova Senha *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                    }
                    placeholder="••••••••"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsPasswordModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-texto-secundario hover:text-texto bg-superficie-elevada cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isChangingPassword}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-brasa text-carvao-profundo hover:bg-brasa/90 shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {isChangingPassword ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Salvar Nova Senha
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
