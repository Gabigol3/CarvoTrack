"use client";

import { useState, useEffect, useRef } from "react";
import { Bell, ChevronDown, Menu, Check, Factory, Building2, MapPin } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useSidebar } from "@/contexts/sidebar-context";
import { showToast } from "@/lib/toast";
import { getUnitsAction, type UnitDetailDTO } from "@/actions/companies";
import { cn } from "@/lib/utils";

export function Header() {
  const { user, updateUser } = useAuth();
  const { toggleSidebar } = useSidebar();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUnitDropdown, setShowUnitDropdown] = useState(false);
  const [units, setUnits] = useState<UnitDetailDTO[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  // Fecha dropdowns ao clicar fora
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowUnitDropdown(false);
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
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                if (!showNotifications) {
                  showToast("Notificações atualizadas", "info");
                }
              }}
              type="button"
              className="relative rounded-full bg-superficie p-2.5 text-texto-secundario hover:text-texto hover:bg-superficie-elevada transition-colors border border-madeira/50 cursor-pointer"
              aria-label="Ver notificações"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              <span className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-brasa" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-superficie border border-madeira/70 p-4 shadow-2xl z-50">
                <div className="flex items-center justify-between border-b border-madeira/40 pb-2 mb-3">
                  <span className="text-xs font-bold text-texto uppercase tracking-wider">Notificações</span>
                  <span className="text-[10px] bg-brasa/20 text-brasa px-2 py-0.5 rounded-full font-bold">1 Nova</span>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="p-2.5 rounded-lg bg-superficie-elevada border border-madeira/30 text-xs">
                    <div className="flex items-center justify-between font-semibold text-texto mb-1">
                      <span>Ciclo em andamento</span>
                      <span className="text-[10px] text-texto-secundario">Agora</span>
                    </div>
                    <p className="text-texto-secundario text-[11px]">Sistema de telemetria operacional ativo e monitorando.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications(false);
                    showToast("Todas as notificações foram marcadas como lidas.", "success");
                  }}
                  className="mt-3 w-full py-1.5 text-xs text-center text-brasa hover:bg-brasa/10 rounded-lg font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  Marcar como lidas
                </button>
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
