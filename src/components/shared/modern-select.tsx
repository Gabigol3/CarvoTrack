"use client";

import React, { useState, useRef, useEffect, useId } from "react";
import { ChevronDown, Check, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export interface ModernSelectOption<T extends string = string> {
  value: T;
  label: string;
  sublabel?: string;
  badge?: string;
  badgeColor?: string;
  icon?: React.ComponentType<{ className?: string }>;
  disabled?: boolean;
}

export interface ModernSelectProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: ModernSelectOption<T>[];
  placeholder?: string;
  label?: string;
  error?: string;
  helperText?: string;
  searchable?: boolean;
  disabled?: boolean;
  className?: string;
  id?: string;
  size?: "sm" | "md";
}

export function ModernSelect<T extends string = string>({
  value,
  onChange,
  options,
  placeholder = "Selecione uma opção...",
  label,
  error,
  helperText,
  searchable = false,
  disabled = false,
  className,
  id,
  size = "md",
}: ModernSelectProps<T>) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  // Fecha o dropdown ao clicar fora
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Foca no input de busca ao abrir
  useEffect(() => {
    if (isOpen && searchable && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
    if (!isOpen) {
      setSearchQuery("");
    }
  }, [isOpen, searchable]);

  const filteredOptions = options.filter((opt) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      opt.label.toLowerCase().includes(q) ||
      (opt.sublabel && opt.sublabel.toLowerCase().includes(q)) ||
      (opt.badge && opt.badge.toLowerCase().includes(q))
    );
  });

  const handleSelect = (optionValue: T) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div className={cn("relative flex flex-col gap-1.5 w-full", className)} ref={containerRef}>
      {label && (
        <label
          htmlFor={selectId}
          className="text-xs font-semibold uppercase tracking-wider text-texto-secundario flex items-center justify-between"
        >
          <span>{label}</span>
        </label>
      )}

      {/* Botão Trigger */}
      <button
        id={selectId}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={cn(
          "w-full flex items-center justify-between gap-2.5 transition-all text-left font-medium cursor-pointer",
          size === "sm" ? "px-3 py-1.5 rounded-lg text-xs" : "px-4 py-2.5 rounded-xl text-sm",
          "bg-superficie border border-madeira/50 hover:border-madeira hover:bg-superficie-elevada/60",
          "focus:outline-none focus:ring-2 focus:ring-brasa/20 focus:border-brasa",
          isOpen && "border-brasa shadow-lg shadow-brasa/5 bg-superficie-elevada/90",
          error && "border-red-500 focus:border-red-500 focus:ring-red-500/20",
          disabled && "opacity-50 cursor-not-allowed bg-superficie/40 hover:bg-superficie/40 hover:border-madeira/50"
        )}
      >
        <div className="flex items-center gap-2.5 truncate flex-1 min-w-0">
          {selectedOption ? (
            <>
              {selectedOption.icon && (
                <selectedOption.icon className="w-4 h-4 text-brasa shrink-0" />
              )}
              <span className="text-texto truncate font-semibold">{selectedOption.label}</span>
              {selectedOption.badge && (
                <span
                  className={cn(
                    "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0",
                    selectedOption.badgeColor || "bg-brasa/15 text-brasa border border-brasa/30"
                  )}
                >
                  {selectedOption.badge}
                </span>
              )}
            </>
          ) : (
            <span className="text-texto-secundario/70 truncate">{placeholder}</span>
          )}
        </div>

        <ChevronDown
          className={cn(
            "w-4 h-4 text-texto-secundario shrink-0 transition-transform duration-200",
            isOpen && "rotate-180 text-brasa"
          )}
        />
      </button>

      {/* Dropdown Menu Flutuante */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-xl bg-superficie border border-madeira shadow-2xl overflow-hidden backdrop-blur-md flex flex-col max-h-72"
          >
            {/* Campo de Busca Interno */}
            {searchable && (
              <div className="p-2.5 border-b border-madeira/40 flex items-center gap-2 bg-superficie-elevada/40">
                <Search className="w-4 h-4 text-texto-secundario shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Pesquisar..."
                  className="w-full bg-transparent text-xs text-texto placeholder:text-texto-secundario/60 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="p-1 hover:text-texto text-texto-secundario rounded-md"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            {/* Lista de Opções */}
            <div className="overflow-y-auto py-1 custom-scrollbar flex flex-col">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((opt) => {
                  const isSelected = opt.value === value;
                  const Icon = opt.icon;

                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={opt.disabled}
                      onClick={() => !opt.disabled && handleSelect(opt.value)}
                      className={cn(
                        "w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs text-left transition-colors",
                        "hover:bg-superficie-elevada hover:text-texto",
                        isSelected
                          ? "bg-brasa/15 text-brasa font-bold"
                          : "text-texto-secundario",
                        opt.disabled && "opacity-40 cursor-not-allowed hover:bg-transparent"
                      )}
                    >
                      <div className="flex items-center gap-2.5 truncate flex-1 min-w-0">
                        {Icon && (
                          <Icon className={cn("w-4 h-4 shrink-0", isSelected ? "text-brasa" : "text-texto-secundario")} />
                        )}
                        <div className="flex flex-col truncate">
                          <span className={cn("truncate", isSelected && "text-texto font-semibold")}>
                            {opt.label}
                          </span>
                          {opt.sublabel && (
                            <span className="text-[10px] text-texto-secundario/70 truncate">
                              {opt.sublabel}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {opt.badge && (
                          <span
                            className={cn(
                              "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                              opt.badgeColor || "bg-superficie-elevada text-texto-secundario"
                            )}
                          >
                            {opt.badge}
                          </span>
                        )}
                        {isSelected && <Check className="w-4 h-4 text-brasa shrink-0" />}
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="py-6 px-4 text-center text-xs text-texto-secundario">
                  Nenhuma opção encontrada.
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && <p className="text-xs text-red-400 mt-0.5">{error}</p>}
      {helperText && !error && (
        <p className="text-[11px] text-texto-secundario/70 mt-0.5">{helperText}</p>
      )}
    </div>
  );
}
