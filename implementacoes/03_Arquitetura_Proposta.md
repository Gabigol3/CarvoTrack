# 03 — Arquitetura Proposta para o CarvoTrack (SOLID & Clean Architecture)

> **Documento:** `03_Arquitetura_Proposta.md`  
> **Natureza:** Proposta Técnica e Diretrizes de Reorganização Arquitetural  
> **Foco:** Desacoplamento, Clean Architecture, Single Responsibility Principle e Domain-Driven Design (DDD).

---

## 1. Princípios Norteadores da Nova Arquitetura

Para resolver os problemas de sobreposição de responsabilidades, acoplamento e código duplicado identificados no diagnóstico, a futura refatoração do CarvoTrack deve ser regida por **quatro princípios fundamentais**:

1. **Single Responsibility Principle (SRP) no Nível de Tela e Módulo:**  
   Cada página deve existir para resolver **exatamente um problema de negócio**. Telas de ativos (como Fornos) não operam processos industriais. Telas de monitoramento não executam mutações cadastrais.
2. **Separação Rigorosa de Camadas (Clean Architecture):**  
   A interface visual (React) não deve conter cálculos termodinâmicos, fórmulas gravimétricas nem lógicas de transição de status industriais. Essas regras pertencem a **Serviços de Domínio**.
3. **Monitoramento como Núcleo de Consolidação (CORE Observability):**  
   A tela de Monitoramento atua como o console central de telemetria (SCADA). Ela **apenas consome e projeta** o estado consolidado dos demais módulos para supervisão em tempo real, sem duplicar botões ou rotinas operacionais dos módulos de origem.
4. **Descentralização do Estado Global (Feature-First Architecture):**  
   Substituição do "God Context" (`data-context.tsx`) por **Hooks de Domínio Modulares**, permitindo que uma alteração em sensores afete apenas os componentes inscritos em sensores, eliminando re-renderizações desnecessárias.

---

## 2. Visão Geral da Arquitetura em Camadas

A estrutura proposta organiza o código em **4 camadas bem definidas**:

```
┌────────────────────────────────────────────────────────────────────────┐
│                   1. CAMADA DE APRESENTAÇÃO (UI / Next.js)              │
│  App Router (Páginas Finas)  •  Componentes de Feature  •  Shared UI   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ (chama)
┌───────────────────────────────────▼────────────────────────────────────┐
│              2. CAMADA DE APLICAÇÃO (Casos de Uso / Orquestração)       │
│  Server Actions Modulares (`actions/`)  •  Hooks Reativos de Feature   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ (executa regras de)
┌───────────────────────────────────▼────────────────────────────────────┐
│                3. CAMADA DE DOMÍNIO (Regras de Negócio Puras)           │
│  Engenharia de Pirólise  •  Cálculo Gravimétrico  •  Balanço Carbono   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ (persiste / transmite via)
┌───────────────────────────────────▼────────────────────────────────────┐
│              4. CAMADA DE INFRAESTRUTURA (Persistência & I/O)           │
│  Prisma ORM (PostgreSQL Neon)  •  SSE Stream  •  PDF/XLSX Builders     │
└────────────────────────────────────────────────────────────────────────┘
```

### Detalhamento das Camadas:

#### A. Camada de Apresentação (`src/app/` e `src/components/features/`)
- As páginas (`page.tsx`) tornam-se **controladores visuais leves** (menos de 150 linhas).
- Sua única função é compor os componentes daquela tela, receber parâmetros de rota e delegar eventos para hooks ou ações de servidor.
- Nenhum cálculo matemático ou mutação inline deve residir dentro das páginas.

#### B. Camada de Aplicação (`src/actions/` e `src/hooks/`)
- Implementa os fluxos operacionais específicos (ex: `startFurnaceBatch`, `weighTruckEntry`, `conductInventoryAudit`).
- Valida permissões do usuário (RBAC) através do cookie de sessão seguro.
- Garante atomicidade em transações de banco de dados (`prisma.$transaction`).

#### C. Camada de Domínio (`src/domain/`)
- Módulos de lógica pura em TypeScript (sem dependência de React ou DOM):
  - `carbonization-engine.ts`: fases da queima, cálculo de curva ideal de aquecimento e limites térmicos.
  - `gravimetric-calculator.ts`: conversão de volume estéreo (st) para m³, correção por umidade e rendimento ponderado.
  - `carbon-balance.ts`: cálculo padronizado de CO₂ evitado e emissões de pirólise.
  - `stock-rules.ts`: regras de risco térmico (> 50°C em silos) e quebra de carvão.

#### D. Camada de Infraestrutura (`src/lib/` e `src/infrastructure/`)
- Conexão e pooling com PostgreSQL Neon via Prisma ORM.
- Rotas de streaming em tempo real via Server-Sent Events (SSE).
- Geradores de arquivos para download (PDF, XLSX, CSV).

---

## 3. Proposta de Nova Estrutura de Diretórios

Para eliminar arquivos gigantes e isolar o código por domínio de negócio, recomenda-se a seguinte estrutura:

```
src/
├── app/                              # Next.js App Router (Rotas e Páginas Finas)
│   ├── (auth)/                       # Autenticação e Registro
│   └── (dashboard)/                  # Telas Operacionais
│       ├── visao-geral/              # Dashboard Executivo / Sala de Controle
│       ├── fornos/                   # Gestão de Ativos Físicos (Fornos)
│       │   ├── [id]/                 # Ficha Técnica e Histórico do Forno
│       │   └── novo/                 # Cadastro de Forno
│       ├── lotes/                    # Rastreabilidade de Matéria-Prima (Lenha)
│       │   └── novo/                 # Entrada de Biomassa Florestal
│       ├── producao/                 # Ciclos de Carbonização & Fornadas
│       │   └── [id]/                 # Detalhes da Batelada e Rendimento
│       ├── monitoramento/            # CORE: Telemetria SCADA em Tempo Real
│       ├── estoque/                  # Gestão de Silos e Pátios de Carvão
│       ├── logistica/                # Balança Rodoviária e Transporte
│       ├── sensores/                 # Instrumentação e Calibração RBC
│       ├── empresas/                 # Multi-tenant e Unidades Industriais
│       ├── usuarios/                 # Gestão de Equipe e Permissões
│       ├── encomendas/               # Carteira Comercial de Pedidos
│       ├── sustentabilidade/         # Créditos de Carbono & Auditoria ESG
│       ├── relatorios/               # Central de Emissão de Documentos
│       └── configuracoes/            # Parâmetros Gerais e Limites da Usina
│
├── domain/                           # Regras de Negócio Puras (Zero React)
│   ├── carbonization/                # Ciclos de queima, estágios e parâmetros
│   ├── biomass/                      # Fórmulas de volume, umidade e espécies
│   ├── logistics/                    # Cálculos de pesagem (tara/bruto/líquido)
│   └── carbon/                       # Metodologia de balanço de carbono
│
├── actions/                          # Server Actions (Casos de Uso / Backend)
│   ├── furnaces.actions.ts
│   ├── lots.actions.ts
│   ├── production.actions.ts
│   ├── monitoring.actions.ts
│   ├── stocks.actions.ts
│   ├── transport.actions.ts
│   ├── sensors.actions.ts
│   └── reports.actions.ts
│
├── components/                       # Componentes de Interface
│   ├── shared/                       # Componentes Genéricos e Reutilizáveis
│   │   ├── page-header.tsx
│   │   ├── metric-card.tsx
│   │   ├── status-badge.tsx
│   │   ├── pagination.tsx
│   │   ├── empty-state.tsx
│   │   ├── data-table/               # Tabela avançada com filtros e ordenação
│   │   ├── combobox/                 # Selects inteligentes pesquisáveis
│   │   └── date-range-picker/        # Seletor de período avançado
│   │
│   ├── features/                     # Componentes Específicos por Módulo
│   │   ├── furnaces/                 # Cards de forno, ficha técnica
│   │   ├── lots/                     # Tabela de lotes, card florestal
│   │   ├── production/               # Apontamento de batelada, diário de turno
│   │   ├── monitoring/               # Mapa sinóptico, painel de alarmes ISA
│   │   ├── stocks/                   # Card de silo, modal de inventário
│   │   ├── transport/                # Ticket de balança, checklist de expedição
│   │   └── dashboard/                # Ribbon executivo, núcleo orbital
│   │
│   └── layout/                       # Estrutura do Layout (Header, Sidebar, TV)
│
└── lib/                              # Utilitários e Infraestrutura
    ├── prisma.ts                     # Conexão com PostgreSQL Neon
    ├── permissions.ts                # Sistema RBAC
    ├── toast.ts                      # Sistema de feedback visual
    └── reports/                      # Motores de exportação PDF/Excel
```

---

## 4. Classificação de Componentes: Específicos vs. Reutilizáveis

Para manter a interface limpa e produtiva, os componentes devem ser categorizados rigidamente:

### 4.1. Componentes Reutilizáveis Universais (`src/components/shared/`)
Esses componentes **não conhecem o negócio** da carvoaria diretamente; eles recebem dados genéricos via props:
- `<DataTable<T>>`: Tabela com ordenação em múltiplas colunas, busca integrada, paginação configurável e renderização customizada de células.
- `<ComboboxSearch>`: Select pesquisável com busca assíncrona, debounce, badges visuais e suporte a grandes listas.
- `<MetricCard>`: Card estatístico com suporte a ícone, valor formatado, indicador de tendência (+/-) e subtexto explicativo.
- `<StatusBadge>`: Pílula semântica com indicador visual (ponto pulsante ou cor sólida) para estados como Ativo, Alerta, Concluído.
- `<ConfirmModal>`: Modal universal para operações críticas (excluir forno, abortar processo, estornar lote).
- `<DateRangePicker>`: Seletor de período com atalhos ("Hoje", "Últimos 7 dias", "Mês Atual", "Personalizado").

### 4.2. Componentes Específicos por Tela / Domínio (`src/components/features/`)
Esses componentes são fortemente tipados com as entidades de negócio e pertencem **exclusivamente ao seu módulo**:
- `furnaces/`:
  - `<FurnaceTechnicalCard>`: Visualização compacta dos parâmetros físicos do forno.
  - `<FurnaceDimensionsViewer>`: Esquema das dimensões (diâmetro, altura, volume útil).
- `production/`:
  - `<BatchLifecycleTimeline>`: Linha do tempo das 4 etapas de pirólise daquela fornada.
  - `<ShiftHandoverModal>`: Modal de passagem de turno com checklist operacional.
  - `<YieldCalculatorWidget>`: Calculadora interativa de rendimento madeira x carvão.
- `monitoring/`:
  - `<SynopticBatteryMap>`: Representação gráfica da carvoaria (Bateria Norte e Sul).
  - `<LiveThermalGauge>`: Mostrador circular de temperatura com zonas de alerta térmico.
  - `<AlarmAcknowledgementPanel>`: Painel de reconhecimento de alarmes com justificativa.
- `transport/`:
  - `<WeighingScaleForm>`: Formulário de entrada da balança rodoviária (tara, bruto e líquido).
  - `<WeighingTicketPrintView>`: Visualização e impressão do ticket de pesagem fiscal.

---

## 5. Estratégia de Transição e Benefícios Arquiteturais

A adoção desta arquitetura proposta traz benefícios práticos imediatos:

1. **Facilidade de Manutenção:** Ao receber um chamado como *"ajustar o cálculo do rendimento"*, o desenvolvedor sabe exatamente que deve editar `src/domain/gravimetric-calculator.ts` sem risco de afetar telas de cadastro ou balança.
2. **Zero Regressão:** Testes automatizados podem ser escritos diretamente para a camada de domínio puro, validando cálculos industriais sem precisar instanciar componentes React.
3. **Escalabilidade da Equipe:** Múltiplos desenvolvedores podem atuar simultaneamente no módulo de `transporte` e no módulo de `fornos` sem conflitos de merge em arquivos compartilhados gigantes.

O detalhamento de responsabilidades de cada módulo individual está descrito no documento `04_Modulos_do_Sistema.md`.
