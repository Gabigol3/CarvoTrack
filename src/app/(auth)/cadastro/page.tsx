"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, UserPlus, Loader2, ChevronDown } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { USER_ROLE_LABELS, type UserRole } from "@/types/user";
import { motion } from "framer-motion";
import { showToast } from "@/lib/toast";

const AVAILABLE_ROLES: UserRole[] = ["operador", "gestor", "engenheiro", "logistica", "visualizador"];

export default function CadastroPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<UserRole>("operador");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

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
      const res = await register(name, email, password, role);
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
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-texto tracking-tight">
          Criar conta
        </h1>
        <p className="text-sm text-texto-secundario mt-1">
          Cadastre-se para acessar o sistema
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Name */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="register-name" className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
            Nome completo
          </label>
          <input
            id="register-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Maria Oliveira"
            autoComplete="name"
            className={fieldClass("name")}
          />
          {errors.name && <span className="text-xs text-red-400">{errors.name}</span>}
        </div>

        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="register-email" className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
            E-mail
          </label>
          <input
            id="register-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            autoComplete="email"
            className={fieldClass("email")}
          />
          {errors.email && <span className="text-xs text-red-400">{errors.email}</span>}
        </div>

        {/* Role */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="register-role" className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
            Função / Cargo
          </label>
          <div className="relative">
            <select
              id="register-role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full appearance-none bg-superficie border border-madeira/50 rounded-xl px-4 py-3 pr-10 text-sm text-texto focus:outline-none focus:border-brasa focus:ring-1 focus:ring-brasa/30 transition-colors cursor-pointer"
            >
              {AVAILABLE_ROLES.map((r) => (
                <option key={r} value={r}>
                  {USER_ROLE_LABELS[r]}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-texto-secundario pointer-events-none" />
          </div>
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="register-password" className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
            Senha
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

        {/* Confirm Password */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="register-confirm" className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
            Confirmar senha
          </label>
          <input
            id="register-confirm"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repita a senha"
            autoComplete="new-password"
            className={fieldClass("confirmPassword")}
          />
          {errors.confirmPassword && <span className="text-xs text-red-400">{errors.confirmPassword}</span>}
        </div>

        {/* Form-level error */}
        {errors.form && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2"
          >
            {errors.form}
          </motion.p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className="flex items-center justify-center gap-2 w-full bg-brasa hover:bg-brasa/90 text-carvao-profundo font-bold rounded-xl px-4 py-3 text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-1 cursor-pointer shadow-md"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <UserPlus className="h-4 w-4" />
          )}
          {isLoading ? "Criando conta..." : "Criar conta"}
        </button>
      </form>

      <p className="text-center text-sm text-texto-secundario mt-8">
        Já possui conta?{" "}
        <Link href="/login" className="text-brasa hover:text-ambar font-semibold transition-colors">
          Fazer login
        </Link>
      </p>
    </motion.div>
  );
}
