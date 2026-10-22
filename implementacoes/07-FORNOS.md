# Módulo de Gestão de Fornos de Carbonização
**Documento:** `07-FORNOS.md`  
**Data:** 21/10/2026  
**Status:** MÓDULO CONCLUÍDO E HOMOLOGADO (Modularização, Curva Mestra, Manutenção Preventiva e Protocolo de Abafamento)  

---

## 1. Diagnóstico do Módulo

* **Existe:** SIM (`src/app/(dashboard)/fornos/page.tsx` e `/fornos/[id]`).
* **Está completo:** CONCLUÍDO (CRUD completo, soft delete, paginação server-side, telemetria, controles de dampers e auditoria de manutenção).

### Matriz de Operações:
* ✔ **CREATE:** Cadastra forno com código, nome, modelo, capacidade em kg e localização.
* ✔ **READ:** Listagem em cards com barra de progresso, status operacional e detalhe individual com gráficos térmicos.
* ✔ **UPDATE:** Edição de dados cadastrais e atualização de temperatura alvo.
* ✔ **DELETE:** Soft Delete universal com preservação histórica no PostgreSQL (`deletadoEm = new Date()`).
* ✔ **Paginação:** Paginação padronizada server-side via componente `<ServerPagination />`.
* ✔ **Busca:** Pesquisa textual por código ou nome.
* ✔ **Ordenação:** Ordenação por código, temperatura e progresso.
* ✔ **Filtros:** Filtro por status (Livre, Carregando, Secagem, Carbonização, Produzindo, Resfriamento, etc.).
* ✔ **Confirmação de Exclusão:** Modal interativo com trava de segurança de perfil.
* ✔ **Soft Delete:** A deleção é lógica com `deletadoEm = new Date()`.
* ✔ **Auditoria & Eventos:** Registra manutenções e ocorrências de segurança no PostgreSQL via `EventoForno`.

---

## 2. Melhorias Industriais Implementadas

1. **Modularização e Refatoração de Componentes:**  
   * Criado [FurnaceValveControls](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/src/components/furnaces/furnace-valve-controls.tsx) para controle de vazão de ar primário (tatu), secundário (cúpula) e tiragem de chaminé.
   * Criado [FurnaceSafetyChecklist](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/src/components/furnaces/furnace-safety-checklist.tsx) com conformidade das normas NR-12 e NR-13.
   * Criado [FurnaceMaintenanceModal](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/src/components/furnaces/furnace-maintenance-modal.tsx) para registro de manutenções preventivas e vedações de argila.
2. **Curva Mestra de Pirólise (Ideal vs Real):**  
   * O componente [TemperatureChart](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/src/components/furnaces/temperature-chart.tsx) sobrepõe em tempo real a curva padrão ideal com os valores reais medidos pelos termopares.
3. **Protocolo de Abafamento de Emergência & Fuga Térmica:**  
   * Implementada Server Action `emergencySmotherFurnaceAction()` que zera a admissão de ar, fecha chaminés, altera o estado operacional para resfriamento e registra o alerta crítico na base de dados.
   * Alerta visual destacado na interface sempre que a temperatura atinge ou supera 550°C.
4. **Apontamento de Manutenções Preventivas e Vedações:**  
   * Implementada Server Action `recordFurnaceMaintenanceAction()` gravando serviços técnicos de substituição de refratários, calafetação e ensaios de estanqueidade.

