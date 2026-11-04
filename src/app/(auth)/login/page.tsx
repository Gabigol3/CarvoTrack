"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, LogIn, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { motion } from "framer-motion";
import { showToast } from "@/lib/toast";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Informe o e-mail.");
      return;
    }
    if (!password.trim()) {
      setError("Informe a senha.");
      return;
    }

    setIsLoading(true);
    try {
      const success = await login(email, password);
      if (success) {
        showToast("Login realizado com sucesso!", "success");
        let defaultHome = "/visao-geral";
        try {
          const storedAuth = localStorage.getItem("carvotrack_auth");
          if (storedAuth) {
            const parsed = JSON.parse(storedAuth);
            if (parsed.role === "logistica") {
              defaultHome = "/encomendas";
            }
          }
        } catch {
          // ignore
        }

        const redirectParam = searchParams.get("redirect");
        const destination = redirectParam && redirectParam.startsWith("/") ? redirectParam : defaultHome;
        router.push(destination);
      } else {
        setError("Credenciais inválidas. Verifique seu e-mail e senha.");
      }
    } catch {
      setError("Erro ao conectar com o servidor. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full"
    >
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-texto tracking-tight">
          Bem-vindo de volta
        </h1>
        <p className="text-sm text-texto-secundario mt-1">
          Acesse sua conta para gerenciar a operação
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="login-email" className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
            E-mail
          </label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            autoComplete="email"
            className="w-full bg-superficie border border-madeira/50 rounded-xl px-4 py-3 text-sm text-texto placeholder:text-texto-secundario/50 focus:outline-none focus:border-brasa focus:ring-1 focus:ring-brasa/30 transition-colors"
          />
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
              Senha
            </label>
            <button
              type="button"
              onClick={() => showToast("Link de recuperação enviado para o e-mail cadastrado.", "info")}
              className="text-xs text-brasa hover:text-ambar transition-colors cursor-pointer"
              tabIndex={-1}
            >
              Esqueci minha senha
            </button>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              className="w-full bg-superficie border border-madeira/50 rounded-xl px-4 py-3 pr-11 text-sm text-texto placeholder:text-texto-secundario/50 focus:outline-none focus:border-brasa focus:ring-1 focus:ring-brasa/30 transition-colors"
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
        </div>

        {/* Error */}
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2"
          >
            {error}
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
            <LogIn className="h-4 w-4" />
          )}
          {isLoading ? "Entrando..." : "Entrar"}
        </button>
      </form>

      {/* Atalhos de Acesso Rápido */}
      <div className="mt-6 pt-5 border-t border-madeira/40 flex flex-col gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-texto-secundario text-center">
          Acesso Rápido para Demonstração
        </span>
        <div className="grid grid-cols-2 gap-2 mt-1">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => {
              setEmail("pedrosilveira@carvotrack.com");
              setPassword("123456");
            }}
            className="flex flex-col items-start p-2 rounded-lg bg-superficie hover:bg-superficie-elevada border border-madeira/50 hover:border-brasa/50 transition-all text-left cursor-pointer"
          >
            <span className="text-xs font-semibold text-brasa">👑 Administrador</span>
            <span className="text-[10px] text-texto-secundario truncate w-full">pedrosilveira@carvotrack.com</span>
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => {
              setEmail("vinicius@carvotrack.com");
              setPassword("123456");
            }}
            className="flex flex-col items-start p-2 rounded-lg bg-superficie hover:bg-superficie-elevada border border-madeira/50 hover:border-brasa/50 transition-all text-left cursor-pointer"
          >
            <span className="text-xs font-semibold text-emerald-400">🚚 Logística</span>
            <span className="text-[10px] text-texto-secundario truncate w-full">vinicius@carvotrack.com</span>
          </button>
        </div>
      </div>

      {/* Register link */}
      <p className="text-center text-sm text-texto-secundario mt-6">
        Não possui conta?{" "}
        <Link href="/cadastro" className="text-brasa hover:text-ambar font-semibold transition-colors">
          Criar conta
        </Link>
      </p>
    </motion.div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center py-12">
          <Loader2 className="w-8 h-8 text-brasa animate-spin" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
