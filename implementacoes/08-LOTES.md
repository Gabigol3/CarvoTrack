# Módulo de Gestão de Lotes de Madeira (Matéria-Prima)
**Documento:** `08-LOTES.md`  
**Data:** 21/10/2026  
**Status:** MÓDULO CONCLUÍDO E HOMOLOGADO (Cubicagem Estéreo vs m³, Matéria-Seca, Conformidade DOF e Fracionamento)  

---

## 1. Diagnóstico do Módulo

* **Existe:** SIM (`src/app/(dashboard)/lotes/page.tsx` e `/lotes/novo`).
* **Está completo:** CONCLUÍDO (Cálculos florestais em tempo real, rastreabilidade legal ambiental, ordenação, paginação e soft delete).

### Matriz de Operações:
* ✔ **CREATE:** Cadastro de lote com calculadora florestal integrada (opção m³ sólido ou estéreo `st` com fator de empilhamento), campos de DOF e NF-e.
* ✔ **READ:** Cards e tabela com indicadores de matéria-prima, densidade básica aparente (`kg/m³`), matéria-seca e saldo restante no pátio.
* ✔ **UPDATE:** Edição e consumo gradual de lenha por baterias de fornos.
* ✔ **DELETE:** Soft Delete universal com preservação histórica no PostgreSQL (`deletadoEm = new Date()`).
* ✔ **Paginação:** Paginação padronizada server-side via componente `<ServerPagination />`.
* ✔ **Busca:** Pesquisa por código do lote, fornecedor, espécie ou fazenda de origem.
* ✔ **Ordenação:** Ordenação dinâmica bidirecional por Data de Entrada, Peso Inicial, Volume m³ e Código.
* ✔ **Filtros:** Filtro por status (Disponível, Em Carbonização, Finalizado, Cancelado) e por espécie de madeira ativa.
* ✔ **Confirmação de Exclusão:** Modal interativo com trava de permissões.
* ✔ **Soft Delete:** A deleção é lógica com `deletadoEm = new Date()`.
* ✔ **Auditoria:** Registro do operador responsável pela pesagem na balança.

---

## 2. Melhorias Florestais Implementadas

1. **Calculadora Automática de Cubicagem Florestal:**  
   * No formulário de novo lote (`/lotes/novo`), implementado alternador entre **Volume Sólido (m³)** e **Volume Estéreo Empilhado (st)**.
   * Conversão automática com Fator de Empilhamento florestal configurável (padrão `0.68`).
   * Cálculo automático de **Densidade Aparente da Madeira** (`kg/m³`) e **Rendimento Gravimétrico Teórico** ajustado por umidade.
2. **Correção de Matéria-Seca por Umidade:**  
   * Exibição em tempo real do peso em matéria-seca equivalente (`pesoSeco = pesoInicial * (1 - umidade / 100)`), permitindo controle preciso da água expelida na secagem.
3. **Conformidade Florestal & Rastreabilidade Legal:**  
   * Adicionados campos de rastreabilidade: **Número do DOF (Documento de Origem Florestal / IBAMA)**, **Nota Fiscal de Entrada (NF-e)**, **Talhão Florestal / Gleba** e **Data de Corte / Abate** da árvore.
   * Exibição do identificador de conformidade (DOF/NF-e) diretamente nos cards do pátio de madeira.
4. **Fracionamento de Lotes para Múltiplas Fornadas:**  
   * Criada Server Action `consumeLotWeightAction()` que consome o peso de madeira gradualmente conforme os fornos são abastecidos, mantendo o saldo de pátio atualizado e finalizando o lote apenas quando o estoque zerar.
5. **Soft Delete e Preservação Fiscal:**  
   * Ação `deleteLotAction()` opera com deleção lógica (`deletadoEm`), preservando o histórico de compras e rendimentos para os relatórios florestais.

