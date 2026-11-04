# CarvoTrack — Fluxo de Dados e Relação entre Módulos
**Documento 05 — Orquestração de Processos Industriais e Integração Desacoplada**  
**Data:** 28 de Outubro de 2026  
**Status:** Proposta Arquitetural (Sem Implementação)  
**Auditoria de Arquitetura:** Antigravity Architecture Team

---

## 1. Visão Geral da Integração Desacoplada

Para respeitar o **Single Responsibility Principle (SRP)** e evitar o acoplamento espaguete identificado no estado atual do CarvoTrack, a integração entre módulos segue três premissas fundamentais:

1. **Relações Baseadas em Identificadores (IDs):** Nenhum módulo manipula o estado interno ou acopla o código-fonte de outro módulo. A ligação ocorre exclusivamente por chaves estrangeiras ou identificadores de referência (`furnaceId`, `batchId`, `ticketId`).
2. **Monitoramento como Agregador Sinóptico (CORE):** A tela de Monitoramento atua como o *cockpit* de supervisão em tempo real. Ela lê o estado consolidado dos ativos (fornos), da matéria-prima (lotes) e dos fluxos telemétricos (sensores) sem absorver os formulários ou mutações administrativas desses módulos.
3. **Fluxo Orientado a Eventos Industriais (Domain Events):** As transições de estado no chão de fábrica disparam eventos que notificam os módulos interessados de forma assíncrona ou por ações de serviço especializadas.

---

## 2. Mapa Geral de Orquestração Industrial

O ciclo produtivo da carvoaria integra 6 grandes fluxos operacionais:

```
[ FLORESTA / FORNECEDOR ]
           │
           ▼
┌────────────────────────────────────────┐
│ 1. LOGÍSTICA & BALANÇA (Entrada)      │
│    Pesagem 1 (Bruto) ➔ Ticket Inicial  │
└──────────────────┬─────────────────────┘
                   │ Biomassa descarregada
                   ▼
┌────────────────────────────────────────┐
│ 2. ESTOQUES & LOTES DE MADEIRA         │
│    Pátio de Secagem ➔ Medição Umidade  │
└──────────────────┬─────────────────────┘
                   │ Lote Apto (<25% umidade)
                   ▼
┌────────────────────────────────────────┐     ┌───────────────────────────────────┐
│ 3. ENFORNAMENTO (Alocação de Ativo)    │ ◄── │ MÓDULO FORNOS                     │
│    Forno Livre ➔ Carregamento de Lote  │     │ Cadastro e prontidão física       │
└──────────────────┬─────────────────────┘     └───────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│ 4. MONITORAMENTO (CORE OPERACIONAL)                                             │
│    Supervisão em Tempo Real | Curva Térmica | Alarmes | Supervisão da Queima    │
│    (Integra: Forno Ativo + Lote Vinculado + Leituras de Sensores IoT)            │
└──────────────────┬───────────────────────────────────────────────────────────────┘
                   │ Resfriamento Concluído (<60°C) e Descarga
                   ▼
┌────────────────────────────────────────┐     ┌───────────────────────────────────┐
│ 5. APURAÇÃO DE PRODUÇÃO (Fornada)      │ ──► │ SUSTENTABILIDADE & EMISSÕES       │
│    Balanço de Massa ➔ Rendimento Grav. │     │ Inventário CO2e e Flare           │
└──────────────────┬─────────────────────┘     └───────────────────────────────────┘
                   │ Carvão estocado no Silo
                   ▼
┌────────────────────────────────────────┐     ┌───────────────────────────────────┐
│ 6. EXPEDIÇÃO & BALANÇA (Saída)         │ ◄── │ ENCOMENDAS (Vendas)               │
│    Tara ➔ Carregamento ➔ Peso Líquido  │     │ Pedido de Fornecimento Siderúrgico│
└──────────────────┬─────────────────────┘     └───────────────────────────────────┘
                   │ Ticket Final + DOF Emitido
                   ▼
           [ CLIENTE SIDERÚRGICO ]
```

---

## 3. Detalhamento dos Fluxos Intermodulares

### Fluxo 1: Recepção de Biomassa e Formação de Lote
- **Módulos Envolvidos:** `Logística (Balança)` $\rightarrow$ `Estoques (Pátio)` $\rightarrow$ `Lotes de Madeira`.
- **Passo a Passo:**
  1. O caminhão florestal chega na portaria industrial da carvoaria.
  2. O operador da **Logística** registra a placa, motorista e Documento de Origem Florestal (DOF).
  3. O caminhão passa pela **Balança Rodoviária**, registrando o *Peso Bruto (Pesagem 1)*.
  4. A carga é descarregada no Pátio de Madeira Verde. O caminhão retorna à balança para registro da *Tara (Pesagem 2)*. O sistema de logística emite o *Ticket de Pesagem* com o Peso Líquido de madeira recebida.
  5. O módulo de **Estoques** incrementa o saldo volumétrico do Pátio de Madeira Verde.
  6. O técnico florestal no módulo de **Lotes** formaliza a criação do lote industrial (código, espécie, estéreos cubados e umidade de entrada).
- **Contrato de Dados:**
  ```typescript
  interface WoodBatchCreatedEvent {
    batchId: string;
    batchNumber: string;
    species: string;
    grossVolumeStere: number;
    initialMoisturePercentage: number;
    arrivalTicketId: string; // Referência ao ticket de balança
    storageYardId: string;   // Referência ao pátio de estoque
  }
  ```

---

### Fluxo 2: Alocação de Carga e Enfornamento
- **Módulos Envolvidos:** `Lotes` $\rightarrow$ `Fornos` $\rightarrow$ `Produção (Abertura de Fornada)`.
- **Passo a Passo:**
  1. No módulo de **Lotes**, o lote atinge a umidade ideal de processamento após o período de secagem e é marcado como `APTO_PARA_QUEIMA`.
  2. O encarregado de pátio seleciona um forno no módulo de **Fornos** que esteja com status físico `LIVRE_DISPONIVEL`.
  3. Uma **Ordem de Enfornamento** vincula o `batchId` ao `furnaceId`.
  4. O estado do ativo no módulo de **Fornos** é atualizado para `EM_OPERACAO` (bloqueado para manutenção civil).
  5. O estado do lote no módulo de **Lotes** é atualizado para `ENFORNADO` (bloqueado para alocação dupla).
  6. É criada uma nova instância de `ProductionBatch` (Fornada) em estado de `CARGA_CONCLUIDA`.

---

### Fluxo 3: Supervisão em Tempo Real — O Papel do Monitoramento CORE
- **Módulos Envolvidos:** `Monitoramento (CORE)` $\leftarrow$ [`Fornos`, `Lotes`, `Sensores IoT`].
- **Arquitetura de Consumo:**
  - O **Monitoramento** não possui dados próprios persistidos para cadastro; ele atua como uma visão agregadora (*Read Projection / ViewModel*).
  - Ele consulta o serviço de telemetria em tempo real (via SSE ou WebSocket) e mapeia os sensores ativos de cada forno em operação.
- **Passo a Passo:**
  1. A tela de **Monitoramento** carrega o sinóptico de todas as baterias de fornos.
  2. Ao inspecionar o Forno 04, a tela busca de forma desacoplada:
     - Dados do Ativo: Forno 04, modelo alvenaria cilíndrico, cúpula 4.5m (de `Fornos`).
     - Dados da Carga: Lote LOT-2026-089, Eucalipto urograndis, 120 estéreos, umidade 18.2% (de `Lotes`).
     - Leituras Instantâneas: TC-01 (Topo): 420°C, TC-02 (Meio): 380°C, TC-03 (Base): 290°C, TC-04 (Chaminé): 160°C (do serviço de telemetria de `Sensores`).
  3. A máquina de estados de pirólise do **Domínio Central** avalia a leitura ponderada e plota a fase: *Pirólise Exotérmica Ativa*.
  4. O operador visualiza se a taxa de aquecimento (°C/h) está dentro da curva padrão.
  5. Se o sensor da cúpula ultrapassar 550°C, o **Monitoramento** aciona um alerta visual e sonoro de *Risco de Embalamento Térmico*, instruindo o operador a vedar os orifícios inferiores de ar.
- **Contrato de Dados Consolidado (Read DTO):**
  ```typescript
  interface LiveFurnaceTelemetrySnapshot {
    furnace: {
      id: string;
      tag: string;
      capacityStere: number;
    };
    currentBatch: {
      id: string;
      batchNumber: string;
      species: string;
      moisturePercentage: number;
    };
    operation: {
      productionBatchId: string;
      currentStage: "DRYING" | "IGNITION" | "CARBONIZATION" | "COOLING";
      startedAt: Date;
      elapsedHours: number;
      estimatedRemainingHours: number;
    };
    sensors: Array<{
      sensorTag: string;
      position: "CUPOLA" | "MIDDLE" | "BASE" | "CHIMNEY";
      currentTemperature: number;
      variationPerHour: number;
      status: "ONLINE" | "ALARM" | "OFFLINE";
    }>;
  }
  ```

---

### Fluxo 4: Encerramento do Ciclo, Resfriamento e Descarga
- **Módulos Envolvidos:** `Monitoramento` $\rightarrow$ `Fornos` $\rightarrow$ `Produção` $\rightarrow$ `Estoques`.
- **Passo a Passo:**
  1. Quando a temperatura da chaminé e da cúpula cai abaixo de 60°C de forma homogênea, o ciclo de resfriamento é considerado tecnicamente finalizado.
  2. O supervisor clica em *Confirmar Desfornamento / Encerramento Térmico* no console de operação.
  3. O módulo de **Fornos** atualiza o status do ativo físico para `LIVRE_DISPONIVEL` (ou `INSPECAO_PENDENTE`).
  4. O lote no módulo de **Lotes** é marcado como `PROCESSADO_CARBONIZADO`.
  5. A fornada no módulo de **Produção** recebe o carimbo de data/hora final de ciclo térmico.
  6. O carvão vegetal é descarregado e transportado em pás carregadeiras até o Silo de Armazenamento. O módulo de **Estoques** dá entrada provisória no estoque de carvão vegetal a granel.

---

### Fluxo 5: Apuração Técnica de Rendimento e Balanço de Massa
- **Módulos Envolvidos:** `Produção` $\leftarrow$ [`Lotes`, `Logística/Balança`, `Sustentabilidade`].
- **Passo a Passo:**
  1. No módulo de **Produção**, o engenheiro de processos acessa a fornada finalizada.
  2. O sistema recupera a massa seca de madeira original do lote ($M_{seca}$) e o peso do carvão apurado na pesagem.
  3. O motor de cálculo de domínio executa as fórmulas estequiométricas:
     - Rendimento Gravimétrico em Base Seca: $RG = (M_{carv\tilde{a}o} / M_{lenha\_seca}) \times 100$.
     - Consumo Específico de Madeira: $m^3 \text{ de lenha} / \text{tonelada de carvão}$.
  4. Os dados consolidados de tempo de queima de fumaça são transmitidos para o módulo de **Sustentabilidade**, que computa o metano ($CH_4$) destruído no queimador de gases e registra as toneladas de $CO_2e$ evitadas.

---

### Fluxo 6: Venda, Expedição e Balança Rodoviária de Saída
- **Módulos Envolvidos:** `Encomendas (Vendas)` $\rightarrow$ `Logística (Balança)` $\rightarrow$ `Estoques`.
- **Passo a Passo:**
  1. Uma siderúrgica emite um pedido de compra no módulo de **Encomendas** para fornecimento de 150 toneladas de carvão vegetal.
  2. A carreta transportadora chega na unidade para carregar.
  3. No módulo de **Logística**, o caminhão vazio passa pela balança para pesagem da *Tara*.
  4. O veículo é carregado no Silo de Carvão com produto peneirado. O módulo de **Estoques** baixa a reserva de carvão a granel.
  5. O caminhão retorna à balança para o registro do *Peso Bruto Carregado*.
  6. O sistema de logística emite o *Ticket Final de Pesagem* contendo o Peso Líquido expedido e vincula ao pedido de **Encomendas**.
  7. O saldo a expedir da encomenda comercial é abatido automaticamente.

---

## 4. Contratos de Fronteira e Matriz de Dependência

A tabela abaixo define como cada módulo consome dados de outros módulos sem acoplamento direto:

| Módulo Requisitante | Consome Dados De | Modo de Integração | Tipo de Dado Trafegado |
| :--- | :--- | :--- | :--- |
| **Monitoramento (CORE)** | `Fornos` | Leitura (Query) | Tag do forno, capacidade, geometria. |
| **Monitoramento (CORE)** | `Lotes` | Leitura (Query) | Código do lote, espécie, umidade de entrada. |
| **Monitoramento (CORE)** | `Sensores` | Streaming (SSE / Polling) | Leituras de temperatura, RSSI, status do sensor. |
| **Produção** | `Lotes` | Leitura (Query) | Volume de lenha e umidade para balanço de massa. |
| **Produção** | `Logística` | Leitura (Query) | Tickets de pesagem para apurar peso líquido. |
| **Sustentabilidade** | `Produção` | Evento / Job | Duração da pirólise e queima de gases. |
| **Estoques** | `Logística` | Evento / Transação | Pesagens de balança para alimentar o Kardex. |
| **Encomendas** | `Logística` | Leitura (Query) | Tickets de expedição para faturamento de carga. |
| **Relatórios** | *Todos* | Leitura Imutável (Read-Only) | Snapshots históricos para composição de laudos. |

---

## 5. Garantia Arquitetural Contra Acoplamento

Para assegurar que o sistema mantenha essa segregação durante futuras manutenções:
1. **Páginas não importam Actions de outros domínios:** A página `/fornos` nunca importa funções de `src/actions/wood-batches.ts` ou `src/actions/sensors.ts`.
2. **Contexto Central Desmembrado:** Substituição progressiva do `DataProvider` monolítico por hooks de consulta dedicados (`useFurnaces()`, `useBatches()`, `useLiveTelemetry()`), isolando o ciclo de renderização de cada tela.
3. **Imutabilidade em Telas de Consulta:** O módulo de Monitoramento possui controles apenas sobre o ciclo de queima da fornada ativa, sendo tecnicamente impossível editar o cadastro do forno ou do caminhão a partir dele.
