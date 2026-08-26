"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Building2, Trash2, Edit2, CheckCircle2, XCircle } from "lucide-react";

export function FornecedoresTab() {
  const [suppliers] = useState([
    { id: 1, name: "Madeireira Silva", cnpj: "12.345.678/0001-90", contact: "(38) 9999-1111", city: "Curvelo - MG", status: "ativo" },
    { id: 2, name: "Agroflorestal Minas", cnpj: "98.765.432/0001-10", contact: "(31) 8888-2222", city: "Belo Horizonte - MG", status: "ativo" },
    { id: 3, name: "Transmadeira Souza", cnpj: "45.123.890/0002-44", contact: "(38) 7777-3333", city: "Três Marias - MG", status: "inativo" },
  ]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-texto">Gestão de Fornecedores</h2>
          <p className="text-sm text-texto-secundario mt-1">Gerencie os fornecedores de madeira e biomassa.</p>
        </div>
        <button className="flex items-center justify-center gap-2 bg-brasa text-fundo font-bold px-4 py-2.5 rounded-xl hover:bg-brasa/90 transition-all">
          <Plus className="w-4 h-4" />
          Novo Fornecedor
        </button>
      </div>

      <div className="bg-superficie-elevada border border-madeira/30 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-fundo/50 border-b border-madeira/30 text-xs text-texto-secundario uppercase">
                <th className="px-4 py-3 font-semibold">Fornecedor</th>
                <th className="px-4 py-3 font-semibold">CNPJ</th>
                <th className="px-4 py-3 font-semibold">Contato</th>
                <th className="px-4 py-3 font-semibold">Localização</th>
                <th className="px-4 py-3 font-semibold text-center">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-madeira/30">
              {suppliers.map((supplier) => (
                <tr key={supplier.id} className="hover:bg-fundo/20 transition-colors">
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
                      <button className="p-1.5 hover:bg-superficie rounded-lg text-texto-secundario hover:text-texto transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 hover:bg-red-500/10 rounded-lg text-texto-secundario hover:text-red-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
