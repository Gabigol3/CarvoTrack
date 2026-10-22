# Módulo de Gestão de Estoque & Armazenamento
**Documento:** `12-ESTOQUE.md`  
**Data:** 21/10/2026  
**Status:** ✅ Concluído (100% Implementado)  

---

## 1. Diagnóstico do Módulo

* **Existe:** SIM (`src/app/(dashboard)/estoques/page.tsx`).
* **Está completo:** SIM (100% implementado; movimentações transacionais no PostgreSQL, auditoria de inventário físico com cálculo de quebra/sobra, monitoramento de autocombustão térmica em silos e rastreabilidade FIFO).

### Matriz de Operações:
* ✔ **CREATE:** Cadastro de silo/item e lançamento de movimentação de entrada/saída direto no PostgreSQL.
* ✔ **READ:** Saldo consolidado em kg e lista de movimentações recentes com histórico auditável.
* ✔ **UPDATE:** Atualização atômica de quantidade estocada no PostgreSQL.
* ✔ **DELETE:** Exclusão lógica com soft delete (`deletadoEm`).
* ✔ **Paginação:** Implementada na tabela de movimentações recentes.
* ✔ **Busca:** Pesquisa por nome do produto ou localização física do pátio.
* ✔ **Ordenação:** Seletor de ordenação por maior volume (t), maior ocupação (%), maior valor (R$) e nível de risco.
* ✔ **Filtros:** Filtro por categoria (Todos, A Granel, Ensacados, Subprodutos & Finos).
* ✔ **Confirmação de Exclusão:** Modal com alerta e proteção de integridade.
* ✔ **Soft Delete:** Implementado com coluna `deletadoEm`.
* ✔ **Auditoria de Inventário Físico:** Modal dedicado de contagem física/balanço cego, cálculo de variação de saldo (kg e R$) e justificativa contábil.

---

## 2. Entregas Realizadas

1. **Movimentações Transacionais no PostgreSQL (`src/actions/stocks.ts`):**
   * Server Action `recordStockMovementAction` com validação de saldo de saída e gravação de histórico de auditoria.
   * Eliminação de dependência de `localStorage` para a persistência principal.

2. **Inventário Físico & Balanço Cego:**
   * Modal interativo "Inventário Físico & Balanço Cego" em `src/app/(dashboard)/estoques/page.tsx`.
   * Cálculo em tempo real da diferença entre saldo contábil e físico aferido (kg e R$).
   * Server Action `conductInventoryAuditAction` com registro do motivo do ajuste (Perda por Quebra, Umidade, Sobra Operacional).

3. **Cadastro e Gestão de Novos Silos e Pátios:**
   * Modal "Novo Silo / Pátio" com capacidade volumétrica (m³), estoque inicial e categoria industrial.
   * Inicialização automática dos silos padrão da carvoaria caso a base esteja vazia.

4. **Monitoramento Térmico de Silos (Prevenção de Autocombustão):**
   * Monitoramento da temperatura das pilhas de armazenamento com badges de segurança:
     * `< 40°C`: Normal / Seguro.
     * `40°C - 50°C`: Atenção Aeração.
     * `> 50°C`: ALERTA CRÍTICO DE FOGO NA PILHA (pulsante).

5. **Rastreabilidade Florestal (FIFO):**
   * Exibição dos lotes florestais vinculados a cada silo no modal de detalhes.

