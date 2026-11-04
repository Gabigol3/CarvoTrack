# CarvoTrack — Backlog Estruturado de Refatoração Arquitetural
**Documento 07 — Roteiro Sequencial, Fases de Execução e Critérios de Aceitação (DoD)**  
**Data:** 28 de Outubro de 2026  
**Status:** Proposta Arquitetural (Sem Implementação)  
**Auditoria de Arquitetura:** Antigravity Architecture Team

---

## 1. Estratégia de Execução: *Strangler Fig Pattern*

Para garantir que a futura refatoração do CarvoTrack ocorra com segurança máxima, sem indisponibilidade e sem interrupção das operações industriais, a migração deve seguir o padrão de estrangulamento (*Strangler Fig Pattern*):
1. **Nenhum *Big Bang*:** Não tentar reescrever o sistema inteiro de uma só vez.
2. **Evolução de Baixo para Cima (Bottom-Up):** Primeiro isolar as regras de domínio puras sem efeitos colaterais; depois especializar as Server Actions; por fim, refatorar as telas e componentes visuais.
3. **Validação Contínua de Integridade:** Cada fase deve manter o comando `npm run build` e os testes passando com zero regressões.

---

## 2. Fases do Backlog de Refatoração

```
FASE 0: Domínio Puro & Regras Matemáticas
   │
   ▼
FASE 1: Especialização do Módulo Fornos (Remoção de Lotes e Queima)
   │
   ▼
FASE 2: Unificação de Produção e Absorção de Rendimento
   │
   ▼
FASE 3: Consolidação do Monitoramento como CORE Sinóptico
   │
   ▼
FASE 4: Decomposição dos Monólitos de Estoque e Transporte
   │
   ▼
FASE 5: Fatiamento do God Context (DataProvider)
   │
   ▼
FASE 6: Modernização de UI/UX (Comboboxes Inteligentes e DataTables)
```

---

## 3. Detalhamento das Tarefas por Fase

### Fase 0 — Camada de Domínio Puro & Eliminação de Números Mágicos
> **Objetivo:** Extrair a inteligência matemática e regras físicas para funções puras em TypeScript, eliminando o código duplicado entre `fornos/`, `monitoramento/` e `furnace-detail-client.tsx`.

- [ ] **REF-001 | Máquina de Estados de Pirólise Centralizada:**
  - Criar `src/domain/pyrolysis/pyrolysis-state-machine.ts`.
  - Migrar os thresholds empíricos de temperatura (`<25% -> 40%/240°C`, `<55% -> 70%/465°C`, `<85% -> 90%/140°C`) para constantes tipadas e imutáveis.
  - Implementar função pura `calculatePyrolysisStage(readings: TemperatureReading[]): PyrolysisStageResult`.
- [ ] **REF-002 | Motor de Rendimento Gravimétrico e Balanço de Massa:**
  - Criar `src/domain/production/gravimetric-yield-calculator.ts`.
  - Isolar cálculos de massa seca de madeira, rendimento gravimétrico real vs. teórico e consumo específico ($m^3/\text{t}$).
- [ ] **REF-003 | Testes Unitários de Domínio:**
  - Implementar cobertura de testes para os motores de pirólise e rendimento com dados extremos (sensores negativos, termopar rompido, madeira saturada).

---

### Fase 1 — Especialização do Módulo Fornos (SRP Rígido)
> **Objetivo:** Devolver a identidade original ao módulo de Fornos, transformando-o exclusivamente em cadastro e controle de integridade física dos ativos industriais.

- [ ] **REF-101 | Remoção de Lotes e Queima de `fornos/page.tsx`:**
  - Excluir botões manuais de avanço de pirólise (`handleAdvanceStage`) da tela de Fornos.
  - Excluir combobox de vinculação de lotes de madeira de dentro da listagem de fornos.
- [ ] **REF-102 | Decomposição do Monólito `furnace-detail-client.tsx` (1.204 linhas):**
  - Fatiar o arquivo em 4 subcomponentes especializados:
    - `FurnaceSpecsCard.tsx` (Dados civis, geometria, dimensões, capacidade nominal estática).
    - `FurnaceStatusCard.tsx` (Estado físico do ativo: Livre, Em Manutenção, Operacional, Inativo).
    - `FurnaceMaintenanceHistory.tsx` (Histórico de reformas refratárias e alvenaria).
    - `FurnaceCampaignHistory.tsx` (Ciclos totais e horas acumuladas de vida útil).
  - Transferir os gráficos de telemetria em tempo real para o módulo de Monitoramento.
- [ ] **REF-103 | Ajuste da Server Action de Fornos:**
  - Refatorar `src/actions/furnaces.ts` para tratar estritamente criação, atualização e manutenção física de fornos.

---

### Fase 2 — Unificação de Produção e Extinção da Redundância de Rendimento
> **Objetivo:** Eliminar a página duplicada `/rendimento`, consolidando todas as métricas de balanço de massa dentro de `/producao`.

- [ ] **REF-201 | Absorção do Módulo Rendimento por Produção:**
  - Mover os gráficos de eficiência gravimétrica e dispersão de umidade de `src/app/(dashboard)/rendimento/` para `src/app/(dashboard)/producao/tabs/rendimento-analitico-tab.tsx`.
  - Criar redirecionamento automático (HTTP 301 / `redirect("/producao")`) na rota `/rendimento`.
  - Remover item redundante do menu lateral em `src/components/app-sidebar.tsx`.
- [ ] **REF-202 | Correção do Débito ESLint em `producao-tab.tsx`:**
  - Corrigir a chamada de `setState` dentro de `useEffect` sem dependências adequadas que causava *cascading renders*.

---

### Fase 3 — Especialização do Monitoramento como CORE de Observabilidade
> **Objetivo:** Consolidar a tela `/monitoramento` como a Sala de Controle (SCADA) oficial do CarvoTrack.

- [ ] **REF-301 | Centralização dos Comandos Supervisionados de Ciclo:**
  - Transferir os fluxos operacionais de queima (*Iniciar Fila*, *Registrar Ignição*, *Abafar Forno*, *Confirmar Desfornamento*) com exclusividade para o cockpit de monitoramento.
- [ ] **REF-302 | Visão Agregada Sinóptica por Referência:**
  - Montar ViewModel consolidada que consome Fornos (cadastrados), Lotes (vinculados) e Sensores (telemetria ao vivo) sem acoplar os formulários de cadastro desses módulos.
- [ ] **REF-303 | Alertas Visuais e Sonoros de Sobreaquecimento (Norma ISA-18.2):**
  - Implementar painel de alarmes com reconhecimento obrigatório do operador (*Acknowledge Alarm*).

---

### Fase 4 — Decomposição dos Monólitos de Pátio e Logística
> **Objetivo:** Fatiar arquivos gigantescos com mais de 1.000 linhas em componentes modulares com responsabilidade única.

- [ ] **REF-401 | Decomposição de `estoques/page.tsx` (1.083 linhas):**
  - Extrair para `src/components/features/inventory/`:
    - `WoodYardInventory.tsx` (Estoque de madeira verde e seca por espécie e umidade).
    - `CharcoalSiloInventory.tsx` (Estoque de carvão a granel e ensacado).
    - `StockMovementLedger.tsx` (Histórico de movimentações / Kardex).
    - `StockAdjustmentModal.tsx` (Modal isolado de ajuste físico com auditoria).
- [ ] **REF-402 | Decomposição de `transporte/page.tsx` (1.040 linhas):**
  - Extrair para `src/components/features/logistics/`:
    - `WeighbridgeStepper.tsx` (Fluxo de pesagem rodoviária em etapas: Tara $\rightarrow$ Bruto $\rightarrow$ Conferência $\rightarrow$ Emissão de Ticket).
    - `FleetQueueTable.tsx` (Fila de carretas na portaria industrial).
    - `TripDetailsDrawer.tsx` (Drawer lateral para visualização de DOF e manifesto).
    - `ProofOfDeliveryModal.tsx` (Canhoto e comprovação de entrega).

---

### Fase 5 — Descentralização da Camada de Estado Global (DataProvider)
> **Objetivo:** Eliminar o God Context que causa re-renderização generalizada na aplicação inteira a cada pulso de sensor IoT.

- [ ] **REF-501 | Criação de Hooks de Domínio Especializados:**
  - Implementar `useFurnaces()` com cache e invalidação seletiva via React Query / SWR ou Server Actions revalidadas.
  - Implementar `useWoodBatches()` isolado.
  - Implementar `useLiveTelemetry(furnaceId)` isolando a recepção de dados de sensores apenas no card que está sendo exibido.
- [ ] **REF-502 | Aposentadoria Gradual do `DataProvider` Monolítico:**
  - Reduzir o escopo do provider até que ele contenha apenas o contexto da unidade ativa e preferências de sessão do operador.

---

### Fase 6 — Adoção de Componentes Modernos de UI/UX
> **Objetivo:** Elevar o nível estético e operacional da carvoaria com componentes de alta produtividade.

- [ ] **REF-601 | Implementação do `SearchableCombobox` Virtualizado:**
  - Substituir `<select>` nativos nas telas de seleção de lotes e fornos por combobox pesquisável com suporte a milhares de itens.
- [ ] **REF-602 | Padronização das Enterprise Data Tables:**
  - Implementar ordenação multi-coluna, colunas congeladas (*sticky*) e filtros em linha nas listagens operacionais.
- [ ] **REF-603 | Substituição de Modais Centralizados por Drawers Laterais (`Sheet`):**
  - Migrar painéis de edição secundários para gavetas laterais deslizantes.

---

## 4. Critérios de Aceitação e Definição de Concluído (DoD)

Para que qualquer etapa da futura refatoração seja considerada concluída, as seguintes regras obrigatórias devem ser validadas:

1. **Adesão ao SRP (Single Responsibility Principle):**
   - O arquivo de página (`page.tsx`) deve conter no máximo 250 linhas, atuando apenas como orquestrador de layout e chamadas assíncronas.
   - Nenhum botão ou formulário de um módulo pode manipular tabelas de outro módulo sem passar por uma ação de orquestração explícita.
2. **Botões Sempre Funcionais (Regra Imutável do Projeto):**
   - Todo botão criado deve possuir manipulador `onClick` ou `formAction` totalmente amarrado à regra de negócio correspondente. É proibido introduzir botões decorativos ou "mortos".
3. **Dados Reais e Tipagem Estrita (Regra Imutável do Projeto):**
   - Proibido introduzir mocks estáticos ou arrays fictícios no código final; as telas devem consultar os dados reais do banco PostgreSQL via Prisma.
   - Zero erros no compilador TypeScript (`npx tsc --noEmit`).
   - Zero erros bloqueantes no linter (`npx eslint .`).
4. **Build de Produção Verde:**
   - O comando `npm run build` deve compilar todas as rotas estáticas e dinâmicas com sucesso.
5. **Revisão Regressiva:**
   - Antes de iniciar uma nova fase, a fase anterior deve ser testada e homologada; ao concluir a fase seguinte, deve-se revisar a fase anterior para garantir que não houve regressões.

---

## 5. Resumo Executivo da Ordem de Ação

| Prioridade | Fase | Risco | Benefício Principal |
| :--- | :--- | :--- | :--- |
| **P0** | **Fase 0: Domínio Puro** | Quase Nulo | Elimina números mágicos e unifica lógica de pirólise. |
| **P1** | **Fase 1: Módulo Fornos** | Baixo | Fornos deixa de ser um "monstro" e volta a ser cadastro de ativo. |
| **P2** | **Fase 2: Produção & Rendimento** | Baixo | Elimina uma tela inteira redundante no menu do sistema. |
| **P3** | **Fase 3: Monitoramento CORE** | Médio | Cria o cockpit SCADA industrial consolidado da planta. |
| **P4** | **Fase 4: Decomposição Monólitos**| Médio | Permite manutenção fácil em Estoques e Balança Rodoviária. |
| **P5** | **Fase 5: Fatiamento do Contexto** | Médio | Performance e fluidez sem re-renders na tela inteira. |
| **P6** | **Fase 6: Modernização UI/UX** | Baixo | Experiência premium, combobox inteligente e alta usabilidade. |
