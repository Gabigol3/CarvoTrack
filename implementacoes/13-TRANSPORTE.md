# Módulo de Gestão de Transporte, Frotas & Expedição
**Documento:** `13-TRANSPORTE.md`  
**Data:** 21/10/2026  
**Status:** ✅ Concluído (100% Implementado)  

---

## 1. Diagnóstico do Módulo

* **Existe:** SIM (`src/app/(dashboard)/transporte/page.tsx`).
* **Está completo:** SIM (100% implementado; pesagem em balança rodoviária com cálculo de Tara e Bruto, emissão e visualização de MDF-e fiscal/DOF, webhook GPS real para telemetria e comprovante de entrega digital POD).

### Matriz de Operações:
* ✔ **CREATE:** Cadastro de despacho com placa do cavalo, motorista, transportadora, destino, MDF-e e DOF florestal no PostgreSQL.
* ✔ **READ:** Listagem de viagens ativas com barra de progresso, status, telemetria satelital e dados de balança.
* ✔ **UPDATE:** Atualização atômica de status (`em_transito`, `entregue`) e gravação de pesagens no banco.
* ✔ **DELETE:** Exclusão lógica com soft delete (`deletadoEm`).
* ✔ **Paginação:** Implementada com `ServerPagination`.
* ✔ **Busca:** Pesquisa por placa, motorista, destino ou chave de MDF-e.
* ✔ **Ordenação:** Seletor de ordenação por mais recentes, maior peso (toneladas) e status/prioridade.
* ✔ **Filtros:** Filtro por status (Todas, Em Trânsito, Carregando, Entregues).
* ✔ **Confirmação de Exclusão:** Modal com alerta e proteção de integridade.
* ✔ **Soft Delete:** Implementado com coluna `deletadoEm`.
* ✔ **Auditoria de Portaria:** Eventos operacionais gravados com operador responsável pela balança e despacho.

---

## 2. Entregas Realizadas

1. **Módulo de Balança Rodoviária Integrada (`src/actions/transport.ts` & `src/app/(dashboard)/transporte/page.tsx`):**
   * Interface de pesagem industrial de caminhões:
     * 1ª Pesagem: Caminhão vazio -> **Tara (kg)**.
     * 2ª Pesagem: Caminhão carregado -> **Peso Bruto (kg)**.
     * Cálculo automático e atômico do **Peso Líquido** (`Bruto - Tara`).
   * Emissão e impressão direta do **Ticket de Balança Rodoviária** (`TKT-BAL-...`).

2. **Webhook de Rastreamento de Frotas via GPS (`src/app/api/v1/transportes/webhook-gps/route.ts`):**
   * Endpoint REST `POST /api/v1/transportes/webhook-gps` recebendo coordenadas `{ placa, lat, lng, velocidade, ignicao, dataHora }`.
   * Atualização contínua e em tempo real da posição dos caminhões no banco de dados.

3. **Emissão e Visualização Fiscal de MDF-e & DOF:**
   * Modal fiscal completo para visualização do Documento Auxiliar do MDF-e (DAMDFE).
   * Chave de Acesso SEFAZ de 44 dígitos, Documento de Origem Florestal (DOF/IBAMA), dados da transportadora e peso líquido oficial.
   * Suporte para impressão direta.

4. **Comprovante Digital de Entrega (POD - Proof of Delivery):**
   * Modal de confirmação de entrega com registro do recebedor na siderúrgica, documento/matrícula e observações de conformidade da carga.
   * Conclusão atômica da viagem e baixa do status para `ENTREGUE`.

