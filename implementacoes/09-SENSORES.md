# Módulo de Gestão de Sensores IoT & Telemetria
**Documento:** `09-SENSORES.md`  
**Data:** 21/10/2026  
**Status:** MÓDULO CONCLUÍDO E HOMOLOGADO (Ingestão HTTP REST, Calibração Metrológica RBC, Heartbeats e Soft Delete)  

---

## 1. Diagnóstico do Módulo

* **Existe:** SIM (`src/app/(dashboard)/sensores/page.tsx` e `/api/v1/telemetria/leitura`).
* **Está completo:** CONCLUÍDO (Ingestão pública em lote, calibração por offset térmico, auditoria metrológica, paginação e soft delete).

### Matriz de Operações:
* ✔ **CREATE:** Cadastro de sensor com código, nome, tipo (Termopar K, PT100, etc.), número de série, precisão e unidade.
* ✔ **READ:** Cards e tabela com status (Ativo, Inativo, Manutenção, Defeituoso), última leitura, data de comunicação e offset metrológico.
* ✔ **UPDATE:** Edição de dados cadastrais, forno vinculado e status operacional.
* ✔ **DELETE:** Soft Delete universal com preservação histórica no PostgreSQL (`deletadoEm = new Date()`).
* ✔ **Paginação:** Paginação padronizada server-side via componente `<ServerPagination />`.
* ✔ **Busca:** Pesquisa textual instantânea por código, nome ou número de série.
* ✔ **Ordenação:** Ordenação dinâmica bidirecional por Código, Leitura e Data da Última Comunicação.
* ✔ **Filtros:** Filtro por status do sensor (Todos, Ativo, Inativo, Manutenção, Defeituoso).
* ✔ **Confirmação de Exclusão:** Modal interativo com trava de segurança.
* ✔ **Soft Delete:** A deleção é lógica com `deletadoEm = new Date()`.
* ✔ **Auditoria de Calibração:** Registro completo do número de laudo RBC, data de validade e offset metrológico em °C.

---

## 2. Melhorias Industriais Implementadas

1. **Endpoint de Ingestão de Telemetria IoT (`/api/v1/telemetria/leitura`):**  
   * Rota de API REST (`POST`) protegida por chave `X-Sensor-Token`.
   * Suporte a payloads em lote com medições simultâneas de múltiplos termopares.
   * Aplicação automática do offset metrológico de calibração (`temperaturaCalibrada = leituraBruta + offset`).
   * Atualização em tempo real da tabela analítica `medicoes_sensores`, da última leitura do sensor e da temperatura do forno acoplado.
2. **Gestão Metrológica RBC e Calibração por Offset:**  
   * Criado modal de **Calibração Metrológica RBC** em `src/app/(dashboard)/sensores/page.tsx` com Server Action `calibrateSensorAction()`.
   * Permite que engenheiros apliquem compensações de desgaste de termopares e registrem laudos oficiais de calibração.
3. **Detecção Automática de Queda de Sinal (Heartbeat Timeout):**  
   * Criada Server Action `checkSensorHeartbeatsAction()` e botão de varredura no cabeçalho da página de sensores.
   * Sensores sem comunicação recente são automaticamente marcados como inativos e sinalizam desconexão no forno.
4. **Soft Delete Universal & Paginação:**  
   * Ação `deleteSensorAction()` migrada de hard delete para soft delete (`deletadoEm`), preservando o histórico de medições.

