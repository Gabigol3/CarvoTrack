"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  Menu,
  Check,
  Factory,
  MapPin,
  Flame,
  Package,
  Wrench,
  AlertTriangle,
  FileText,
  CheckCircle2,
  Trash2,
  Search,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useData } from "@/contexts/data-context";
import { useSidebar } from "@/contexts/sidebar-context";
import { showToast } from "@/lib/toast";
import {
  getNotifications,
  pushNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  clearNotifications,
  NOTIFICATIONS_UPDATED_EVENT,
  type SystemNotification,
} from "@/lib/notifications";
import { getUnitsAction, type UnitDetailDTO } from "@/actions/companies";
import { cn } from "@/lib/utils";

function formatRelativeTime(isoDate: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000));
  if (diffSec < 60) return "Agora";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `há ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `há ${diffHours}h`;
  return new Date(isoDate).toLocaleDateString("pt-BR");
}

function NotificationIcon({ category, severity }: { category: SystemNotification["category"]; severity: SystemNotification["severity"] }) {
  const colorClass =
    severity === "error"
      ? "text-red-400 bg-red-500/15 border-red-500/30"
      : severity === "warning"
        ? "text-amber-400 bg-amber-500/15 border-amber-500/30"
        : severity === "success"
          ? "text-emerald-400 bg-emerald-500/15 border-emerald-500/30"
          : "text-brasa bg-brasa/15 border-brasa/30";

  const Icon =
    category === "forno"
      ? Flame
      : category === "lote"
        ? Package
        : category === "manutencao"
          ? Wrench
          : category === "alerta"
            ? AlertTriangle
            : category === "relatorio"
              ? FileText
              : category === "cadastro"
                ? CheckCircle2
                : Bell;

  return (
    <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border", colorClass)}>
      <Icon className="w-4 h-4" />
    </div>
  );
}

export function Header() {
  const router = useRouter();
  const { user, updateUser } = useAuth();
  const { furnaces } = useData();
  const { toggleSidebar } = useSidebar();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [notifSearch, setNotifSearch] = useState("");
  const [showNotifSearch, setShowNotifSearch] = useState(false);
  const [notifCategoryFilter, setNotifCategoryFilter] = useState<string>("all");
  const [showUnitDropdown, setShowUnitDropdown] = useState(false);
  const [units, setUnits] = useState<UnitDetailDTO[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const notifListRef = useRef<HTMLDivElement>(null);
  const alertedFurnacesRef = useRef<Set<string>>(new Set());

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredNotifications = notifications.filter((n) => {
    const matchesCategory =
      notifCategoryFilter === "all" ||
      (notifCategoryFilter === "cadastros"
        ? n.category === "cadastro" || n.category === "relatorio"
        : n.category === notifCategoryFilter);
    const q = notifSearch.trim().toLowerCase();
    const matchesSearch =
      !q || n.title.toLowerCase().includes(q) || n.message.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  // Detecta problemas críticos em fornos (alerta / sobreaquecimento) e registra na central
  useEffect(() => {
    furnaces.forEach((f) => {
      const isProblem = f.status === "alert" || (f.currentTemperature !== null && f.currentTemperature >= 520);
      if (isProblem && !alertedFurnacesRef.current.has(f.id)) {
        alertedFurnacesRef.current.add(f.id);
        pushNotification({
          title: `Alerta no Forno ${f.name}`,
          message:
            f.currentTemperature !== null && f.currentTemperature >= 520
              ? `Temperatura crítica detectada: ${f.currentTemperature}°C (${f.code}).`
              : `Forno ${f.code} entrou em estado de alerta operacional.`,
          category: "alerta",
          severity: "error",
          href: `/fornos/${f.id}`,
        });
      } else if (!isProblem && alertedFurnacesRef.current.has(f.id)) {
        alertedFurnacesRef.current.delete(f.id);
      }
    });
  }, [furnaces]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Bom dia";
    if (hour < 18) return "Boa tarde";
    return "Boa noite";
  };

  useEffect(() => {
    async function loadUnits() {
      try {
        const list = await getUnitsAction();
        setUnits(list);
      } catch (err) {
        console.error("Erro ao carregar unidades no header:", err);
      }
    }
    loadUnits();
  }, []);

  // Sincroniza notificações em tempo real
  useEffect(() => {
    const sync = () => setNotifications(getNotifications());
    sync();
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  // Fecha dropdowns ao clicar fora
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowUnitDropdown(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectUnit = async (unit: UnitDetailDTO) => {
    setShowUnitDropdown(false);
    if (user && user.unitId !== unit.id) {
      const updatedUser = {
        ...user,
        unitId: unit.id,
        unitName: unit.name,
      };
      await updateUser(updatedUser);
      showToast(`Contexto alterado para ${unit.name} (${unit.code})`, "success");
    } else {
      showToast(`Unidade atual: ${unit.name}`, "info");
    }
  };

  return (
    <header className="sticky top-0 z-40 flex h-20 shrink-0 items-center gap-x-4 border-b border-madeira bg-carvao-profundo/80 backdrop-blur-md px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
      <button
        onClick={toggleSidebar}
        type="button"
        className="-m-2.5 p-2.5 text-texto-secundario hover:text-texto lg:hidden transition-colors rounded-lg cursor-pointer"
        aria-label="Alternar menu de navegação"
      >
        <Menu className="h-6 w-6" aria-hidden="true" />
      </button>

      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <div className="flex flex-1 flex-col justify-center">
          <h1 className="text-xl font-bold text-texto tracking-tight hidden sm:block" suppressHydrationWarning>
            {getGreeting()}, {user?.name?.split(" ")[0] ?? "Usuário"}
          </h1>
          <p className="text-sm text-texto-secundario hidden sm:block">
            Acompanhe em tempo real a sua operação
          </p>
        </div>

        <div className="flex items-center gap-x-4 lg:gap-x-6">
          {/* Seletor Global de Unidade Fabril */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setShowUnitDropdown(!showUnitDropdown)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-superficie border border-madeira/50 cursor-pointer hover:bg-superficie-elevada transition-colors"
              title="Clique para alternar a unidade industrial ativa"
            >
              <Factory className="w-4 h-4 text-brasa shrink-0" />
              <span className="text-xs sm:text-sm font-semibold text-texto max-w-[150px] sm:max-w-[200px] truncate">
                {user?.unitName ?? (units[0]?.name || "Unidade Matriz")}
              </span>
              <ChevronDown className="h-4 w-4 text-texto-secundario shrink-0" />
            </button>

            {showUnitDropdown && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-superficie border border-madeira/80 p-3 shadow-2xl z-50 flex flex-col gap-1.5 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-2 py-1.5 border-b border-madeira/30 mb-1 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-texto-secundario">
                    Alternar Planta Industrial
                  </span>
                  <span className="text-[10px] bg-brasa/20 text-brasa px-1.5 py-0.2 rounded font-bold">
                    {units.length} Plantas
                  </span>
                </div>

                <div className="max-h-60 overflow-y-auto space-y-1">
                  {units.map((unit) => {
                    const isSelected = user?.unitName === unit.name || user?.unitId === unit.id;
                    return (
                      <button
                        key={unit.id}
                        type="button"
                        onClick={() => handleSelectUnit(unit)}
                        className={cn(
                          "w-full flex items-start justify-between p-2.5 rounded-xl text-left text-xs transition-colors cursor-pointer",
                          isSelected
                            ? "bg-brasa/10 border border-brasa/40 text-texto"
                            : "hover:bg-superficie-elevada text-texto-secundario hover:text-texto"
                        )}
                      >
                        <div className="flex flex-col gap-0.5">
                          <strong className="text-texto font-bold flex items-center gap-1.5">
                            <Factory className="w-3.5 h-3.5 text-brasa shrink-0" />
                            {unit.name}
                          </strong>
                          <span className="text-[10px] text-texto-secundario flex items-center gap-1 pl-5">
                            <MapPin className="w-3 h-3 text-madeira-clara" />
                            {unit.city} - {unit.state} • {unit.code}
                          </span>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-brasa shrink-0 mt-0.5" />}
                      </button>
                    );
                  })}
                  {units.length === 0 && (
                    <div className="py-4 text-center text-xs text-texto-secundario">
                      Nenhuma outra unidade cadastrada.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Notificações */}
          <div className="relative" ref={notificationsRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              type="button"
              className="relative rounded-full bg-superficie p-2.5 text-texto-secundario hover:text-texto hover:bg-superficie-elevada transition-colors border border-madeira/50 cursor-pointer"
              aria-label="Ver notificações"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-brasa text-carvao-profundo text-[10px] font-black flex items-center justify-center shadow-sm">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-superficie border border-madeira/70 p-4 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between border-b border-madeira/40 pb-2.5 mb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-texto uppercase tracking-wider">Notificações</span>
                    {unreadCount > 0 && (
                      <span className="text-[10px] bg-brasa/20 text-brasa px-2 py-0.5 rounded-full font-bold">
                        {unreadCount} {unreadCount === 1 ? "Nova" : "Novas"}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {notifications.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowNotifSearch((prev) => !prev);
                          if (showNotifSearch) setNotifSearch("");
                        }}
                        className={cn(
                          "p-1 rounded-lg transition-colors cursor-pointer",
                          showNotifSearch
                            ? "bg-brasa/20 text-brasa"
                            : "text-texto-secundario hover:text-texto hover:bg-superficie-elevada"
                        )}
                        title="Pesquisar notificações"
                        aria-label="Pesquisar notificações"
                      >
                        <Search className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        type="button"
                        onClick={() => clearNotifications()}
                        className="text-[11px] text-texto-secundario hover:text-red-400 flex items-center gap-1 transition-colors cursor-pointer"
                        title="Limpar histórico de notificações"
                      >
                        <Trash2 className="w-3 h-3" />
                        Limpar
                      </button>
                    )}
                  </div>
                </div>

                {/* Barra de pesquisa e filtros quando houver notificações */}
                {notifications.length > 0 && (
                  <div className="flex flex-col gap-2 mb-2.5">
                    {showNotifSearch && (
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-texto-secundario absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={notifSearch}
                          onChange={(e) => setNotifSearch(e.target.value)}
                          placeholder="Buscar por forno, lote, manutenção..."
                          autoFocus
                          className="w-full bg-superficie-elevada border border-madeira/50 rounded-lg pl-8 pr-7 py-1.5 text-xs text-texto placeholder:text-texto-secundario/60 focus:outline-none focus:border-brasa"
                        />
                        {notifSearch && (
                          <button
                            type="button"
                            onClick={() => setNotifSearch("")}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-texto-secundario hover:text-texto cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-1 overflow-x-auto pb-0.5 custom-scrollbar">
                      {[
                        { id: "all", label: "Todas" },
                        { id: "forno", label: "Fornos" },
                        { id: "manutencao", label: "Manutenção" },
                        { id: "alerta", label: "Alertas" },
                        { id: "lote", label: "Lotes" },
                        { id: "cadastros", label: "Cad./Notas" },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setNotifCategoryFilter(tab.id)}
                          className={cn(
                            "px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap transition-colors cursor-pointer",
                            notifCategoryFilter === tab.id
                              ? "bg-brasa text-carvao-profundo font-bold"
                              : "bg-superficie-elevada text-texto-secundario hover:text-texto"
                          )}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {filteredNotifications.length === 0 ? (
                  <div className="py-8 text-center">
                    <Bell className="w-8 h-8 text-texto-secundario/30 mx-auto mb-2" />
                    <p className="text-xs text-texto-secundario">
                      {notifications.length === 0
                        ? "Nenhuma notificação registrada."
                        : "Nenhuma notificação corresponde ao filtro."}
                    </p>
                    <p className="text-[11px] text-texto-secundario/70 mt-0.5">
                      {notifications.length === 0
                        ? "Eventos de fornos, lotes, manutenção e notas aparecerão aqui."
                        : "Tente limpar a pesquisa ou selecionar outro filtro."}
                    </p>
                  </div>
                ) : (
                  <div className="relative">
                    <div
                      ref={notifListRef}
                      className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1 custom-scrollbar"
                    >
                      {filteredNotifications.map((notif) => (
                        <button
                          key={notif.id}
                          type="button"
                          onClick={() => {
                            markNotificationAsRead(notif.id);
                            if (notif.href) {
                              setShowNotifications(false);
                              router.push(notif.href);
                            }
                          }}
                          className={cn(
                            "w-full text-left p-2.5 rounded-xl border transition-colors flex items-start gap-2.5 cursor-pointer",
                            notif.read
                              ? "bg-superficie-elevada/40 border-madeira/25 opacity-75 hover:opacity-100"
                              : "bg-superficie-elevada border-brasa/35 hover:border-brasa/60"
                          )}
                        >
                          <NotificationIcon category={notif.category} severity={notif.severity} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 mb-0.5">
                              <span className="text-xs font-bold text-texto truncate">{notif.title}</span>
                              <span className="text-[10px] text-texto-secundario shrink-0">
                                {formatRelativeTime(notif.createdAt)}
                              </span>
                            </div>
                            <p className="text-[11px] text-texto-secundario leading-snug break-words">
                              {notif.message}
                            </p>
                          </div>
                          {!notif.read && <span className="w-2 h-2 rounded-full bg-brasa shrink-0 mt-1.5" />}
                        </button>
                      ))}
                    </div>

                    {filteredNotifications.length > 4 && (
                      <button
                        type="button"
                        onClick={() =>
                          notifListRef.current?.scrollBy({ top: 140, behavior: "smooth" })
                        }
                        className="mt-1.5 w-full py-1 rounded-lg bg-superficie-elevada/70 hover:bg-superficie-elevada text-[10px] font-semibold text-texto-secundario hover:text-texto flex items-center justify-center gap-1 transition-colors cursor-pointer"
                        title="Rolar para ver mais notificações"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                        Ver mais notificações ({filteredNotifications.length})
                      </button>
                    )}
                  </div>
                )}

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      markAllNotificationsAsRead();
                      showToast("Todas as notificações foram marcadas como lidas.", "success");
                    }}
                    className="mt-3 w-full py-1.5 text-xs text-center text-brasa hover:bg-brasa/10 rounded-lg font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer border-t border-madeira/25 pt-2.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Marcar todas como lidas
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-madeira" aria-hidden="true" />

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-superficie/50 border border-verde-ambiental/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-verde-ambiental opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-verde-ambiental"></span>
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-verde-ambiental">
              Ao vivo
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
