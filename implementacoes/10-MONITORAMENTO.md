# Módulo de Monitoramento Térmico em Tempo Real (SCADA)
**Documento:** `10-MONITORAMENTO.md`  
**Data:** 21/10/2026  
**Status:** MÓDULO CONCLUÍDO E HOMOLOGADO (Streaming SSE, Mapa Sinóptico SCADA, Alarmes ISA-18.2 ACK e Alerta Sonoro)  

---

## 1. Diagnóstico do Módulo

* **Existe:** SIM (`src/app/(dashboard)/monitoramento/page.tsx` e `/api/v1/monitoramento/stream`).
* **Está completo:** CONCLUÍDO (Streaming contínuo SSE, mapa sinóptico industrial, alarme sonoro Web Audio API e reconhecimento de falha ISA-18.2 com persistência no PostgreSQL).

### Matriz de Operações:
* ✔ **READ (Tempo Real):** Painel com fornos ativos, cronômetro de operação segundo a segundo, temperatura atual e etapa operacional.
* ✔ **UPDATE (Ações Rápidas):** Botões para avançar etapa, pausar ciclo ou forçar resfriamento imediato.
* ✔ **Streaming em Tempo Real (SSE):** Rota `/api/v1/monitoramento/stream` com Server-Sent Events transmitindo dados a cada 4 segundos.
* ✔ **Alertas Auditivos:** Alarme sonoro industrial sintetizado via Web Audio API com controle de silenciamento.
* ✔ **Histórico de Alarmes & ISA-18.2:** Reconhecimento obrigatório de alarme térmico (ACK) com registro de tratativa e operador no PostgreSQL via `EventoForno`.
* ✔ **Mapa Sinóptico SCADA:** Visualização topológica das baterias de fornos, dutos coletores de gases e combustor central.

---

## 2. Melhorias Industriais Implementadas

1. **Streaming Contínuo de Telemetria (Server-Sent Events - SSE):**  
   * Criada rota [route.ts](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/src/app/api/v1/monitoramento/stream/route.ts) transmitindo atualizações em tempo real dos fornos ativos e termopares, sincronizando múltiplos operadores simultaneamente sem recarregar a tela.
2. **Mapa Sinóptico Industrial da Usina:**  
   * Criado componente [SynopticMap](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/src/components/monitoring/synoptic-map.tsx) com layout físico da carvoaria (Bateria Norte e Bateria Sul), cúpulas de alvenaria e coletor central de gases de pirólise.
   * Alternador fluido entre "Visão em Cartões" e "Mapa Sinóptico SCADA".
   * Clique em qualquer forno abre drawer com leitura ao vivo e acesso rápido à operação.
3. **Gestão de Alarmes Industriais com ACK (ISA-18.2):**  
   * Barra de sobreaquecimento crítico acionada automaticamente quando a temperatura atinge ou supera 520°C.
   * Implementada Server Action `acknowledgeAlarmAction()` que exige do operador justificativa da tratativa antes de desarmar o alerta, gravando no PostgreSQL.
4. **Bip Sonoro de Emergência (Web Audio API):**  
   * Bip sonoro industrial sintetizado localmente no navegador, sem dependência de arquivos externos de áudio, com botão de mutar/desmutar na barra de ferramentas.

