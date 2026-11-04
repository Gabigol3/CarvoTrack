# 01 — Mapeamento Completo da Estrutura Atual do CarvoTrack

> **Documento:** `01_Mapeamento_Atual.md`  
> **Natureza:** Levantamento e Diagnóstico Arquitetural (Sem Alteração de Código)  
> **Objetivo:** Radiografia técnica exaustiva de todas as rotas, páginas, componentes, contextos e ações do sistema CarvoTrack.

---

## 1. Visão Geral do Sistema e Roteamento

O CarvoTrack é uma plataforma web industrial construída sobre o **Next.js 16 (App Router)** com **React 19**, **TypeScript** e **Prisma ORM v6** integrado ao **PostgreSQL (Neon)**. O sistema atende à gestão de carvoarias industriais, fornos de pirólise de biomassa, rastreabilidade florestal, pesagem rodoviária e sustentabilidade ESG.

Atualmente, a aplicação está estruturada sob dois grupos principais de rotas:
1. `(auth)`: Fluxos públicos de autenticação e registro.
2. `(dashboard)`: Painel operacional contendo 17 rotas principais protegidas por sessão e controle de acesso (RBAC).

---

## 2. Inventário Completo das Rotas e Telas

Abaixo detalha-se cada página encontrada no repositório, seu arquivo fonte, tamanho aproximado, dados consumidos e responsabilidades observadas:

| Rota | Arquivo Fonte | Tamanho | Entidades e Dados Consumidos | Ações e Operações Executadas |
|---|---|---|---|---|
| `/visao-geral` | `src/app/(dashboard)/visao-geral/page.tsx` | 5.8 KB | Fornos, Lotes, Sensores, Pedidos, Métricas globais, Configurações de produção | Seleção de período global, acionamento do Modo TV (Kiosk), navegação rápida |
| `/fornos` | `src/app/(dashboard)/fornos/page.tsx` | 18.2 KB | Fornos, Lotes disponíveis, Histórico | Busca, filtros por aba, paginação, **abertura de fornada (associação de lote), avanço de etapas de pirólise, encerramento de batelada, parada forçada** |
| `/fornos/[id]` | `src/components/furnaces/furnace-detail-client.tsx` | 49.9 KB | Forno individual, Lotes, Sensores, Leituras térmicas, Eventos do forno | **Gestão de válvulas (dampers), checklist de segurança NR-12/13, avanço de etapas, cancelamento, registro de manutenção refratária, alarmes** |
| `/fornos/novo` | `src/app/(dashboard)/fornos/novo/page.tsx` | 13.9 KB | Unidades fabris, Sensores disponíveis | Formulário de criação de forno (código, nome, capacidade, modelo, tipo, sensores) |
| `/lotes` | `src/app/(dashboard)/lotes/page.tsx` | 15.2 KB | Lotes de madeira, Espécies cadastradas | Busca, filtros de status e espécie, ordenação por peso/volume/data/código, paginação |
| `/lotes/novo` | `src/app/(dashboard)/lotes/novo/page.tsx` | 12.5 KB | Fornecedores, Espécies de madeira, Unidades | Cadastro de lote (código, espécie, fornecedor, volume m³, peso inicial, umidade, DOF) |
| `/producao` | `src/app/(dashboard)/producao/page.tsx` | 17.7 KB | Lotes, Fornos, Histórico de passagens de turno | Métricas de produção, gráfico comparativo, tabela de fornadas, **diário de bordo / passagem de turno de operadores** |
| `/rendimento` | `src/app/(dashboard)/rendimento/page.tsx` | 6.4 KB | Lotes finalizados, Métricas globais | **Cálculo de conversão lenha/carvão, gráfico de rendimento recente, exportação direta de relatório PDF e CSV** |
| `/monitoramento` | `src/app/(dashboard)/monitoramento/page.tsx` | 32.4 KB | Fornos, Lotes, Sensores, SSE Stream (`/api/v1/monitoramento/stream`) | **Mapa sinóptico 2D, bip de alarme sonoro Web Audio, reconhecimento de alarme (ACK ISA-18.2), avanço de etapas de pirólise, telemetria ao vivo** |
| `/estoques` | `src/app/(dashboard)/estoques/page.tsx` | 52.8 KB | Produtos em estoque, Movimentações de silos | **Cadastro de silos, registro de entrada/saída de carvão/madeira, auditoria física de inventário (perdas/quebra), alerta de risco térmico** |
| `/transporte` | `src/app/(dashboard)/transporte/page.tsx` | 50.2 KB | Cargas e viagens da frota | **Cadastro de viagem, balança rodoviária (tara, peso bruto, líquido, ticket impresso), MDF-e com código fiscal, comprovante de entrega (POD)** |
| `/sensores` | `src/app/(dashboard)/sensores/page.tsx` | 33.0 KB | Parque de sensores, Fornos | Cadastro e edição de sensor, calibração metrológica (RBC, offset, laudo), checagem de heartbeat |
| `/empresas` | `src/app/(dashboard)/empresas/page.tsx` | 29.9 KB | Empresas e Unidades industriais | CRUD de empresas multi-tenant, CRUD de unidades industriais (código, cidade, estado, capacidade instalada) |
| `/usuarios` | `src/app/(dashboard)/usuarios/page.tsx` | 40.3 KB | Usuários do sistema, Unidades, Sessão | CRUD de equipe, troca de senha, bloqueio/desbloqueio de acesso, simulador de perfil de permissão, atribuição de cargos |
| `/perfil` | `src/app/(dashboard)/perfil/page.tsx` | 30.1 KB | Usuário logado, Histórico de turnos | Edição de portfólio profissional, foto/avatar, contatos de emergência, histórico de certificações |
| `/encomendas` | `src/app/(dashboard)/encomendas/page.tsx` | 9.1 KB | Pedidos comerciais | Listagem, filtros por status comercial (pendente, aprovado, produzindo, entregue), criação de pedido |
| `/sustentabilidade`| `src/app/(dashboard)/sustentabilidade/page.tsx` | 14.6 KB | Lotes, Métricas de CO₂ evitado | Indicadores ESG, cálculo de créditos de carbono e árvores preservadas, gráfico de emissões, exportação de relatório |
| `/relatorios` | `src/app/(dashboard)/relatorios/page.tsx` | 21.8 KB | Todos os dados contextuais da carvoaria | Emissão dos 5 relatórios industriais (PDF, XLSX, CSV), Date Range Picker, carimbo oficial/rascunho, agendamento de e-mails |
| `/configuracoes` | `src/app/(dashboard)/configuracoes/page.tsx` | 3.5 KB (+ abas: 110 KB) | Configurações locais e parâmetros | 13 abas de configuração (espécies, fornecedores, parâmetros de fornos, metas de produção, segurança, logs, integrações) |
| `/ajuda` | `src/app/(dashboard)/ajuda/page.tsx` | 12.1 KB | Conteúdo estático de suporte | Manual de operação, procedimentos padrão (POPs), perguntas frequentes |

---

## 3. Mapeamento da Camada de Estado Global

A aplicação gerencia o estado da interface primordialmente através de **4 contextos React**:

```
                       ┌─────────────────────────┐
                       │       App Layout        │
                       └────────────┬────────────┘
                                    │
          ┌─────────────────────────┼─────────────────────────┐
          │                         │                         │
┌─────────▼──────────┐    ┌─────────▼──────────┐    ┌─────────▼──────────┐
│   AuthProvider     │    │   DataProvider     │    │  SidebarProvider   │
│ (src/contexts/     │    │ (src/contexts/     │    │ (src/contexts/     │
│  auth-context.tsx) │    │  data-context.tsx) │    │  sidebar-context)  │
└────────────────────┘    └─────────┬──────────┘    └────────────────────┘
                                    │
                                    ▼
                          ┌────────────────────┐
                          │    PostgreSQL      │
                          │   (via Prisma /    │
                          │  Server Actions)   │
                          └────────────────────┘
```

### 3.1. `DataProvider` (`src/contexts/data-context.tsx`)
Atua como um **repositório centralizado na memória do cliente**:
- Armazena arrays completos de `furnaces`, `lots`, `orders`, `history` e `sensors`.
- Persiste cópia de contingência em `localStorage` sob a chave `carvotrack_data_v5`.
- Executa a sincronização inicial via Server Action `loadInitialDataAction()`.
- Expõe métodos mutadores diretos: `addFurnace`, `updateFurnace`, `deleteFurnace`, `addLot`, `updateLot`, `deleteLot`, `addOrder`, etc.
- Calcula em tempo real o objeto `metrics` (fornos ativos, produção mensal, rendimento médio, CO₂ mitigado, sensores ativos).

### 3.2. `AuthProvider` (`src/contexts/auth-context.tsx`)
- Gerencia o usuário autenticado (`user`), lista de usuários (`users`) e status de autenticação.
- Integra-se com `src/actions/users.ts` e valida cookies HTTP-Only e sessões JWT.

### 3.3. `SidebarProvider` (`src/contexts/sidebar-context.tsx`)
- Controla o estado de colapso da barra lateral (`isCollapsed`), o menu móvel (`isMobileOpen`) e o estado da Sala de Controle (`isKioskMode`).

### 3.4. `useSystemSettings` (`src/lib/system-settings.ts`)
- Hook utilitário reativo baseado em eventos de janela (`storage` e `carvotrack_settings_updated`).
- Distribui espécies de madeira, fornecedores, parâmetros de fornos (temperaturas, tempos) e metas de produção.

---

## 4. Mapeamento das Server Actions Existentes (`src/actions/`)

O backend Next.js comunica-se diretamente com o banco relacional PostgreSQL através de Server Actions especializadas:

1. `src/actions/furnaces.ts`:
   - `getFurnacesAction`: Consulta fornos com joins de unidade e sensores.
   - `createFurnaceAction`: Cria forno vinculado à unidade.
   - `updateFurnaceAction`: Atualização pontual de status, temperatura e progresso.
   - `deleteFurnaceAction`: Soft delete (`deletadoEm`).
   - `emergencySmotherFurnaceAction`: Protocolo de abafamento e corte de oxigênio.
   - `recordFurnaceMaintenanceAction`: Registro de manutenção na tabela de eventos.
   - `getFurnaceEventsAction` / `createFurnaceEventAction`: Histórico de eventos físicos do forno.
   - `acknowledgeAlarmAction`: Reconhecimento operacional de alarme (ACK).

2. `src/actions/lots.ts`:
   - `getLotsAction`: Listagem de lotes florestais.
   - `createLotAction`: Cadastro de biomassa com cálculo gravimétrico preliminar.
   - `updateLotAction`: Atualização de status e pesos.
   - `deleteLotAction`: Soft delete de lotes.
   - `splitLotAction`: Desmembramento fracionado de lote entre múltiplos fornos.

3. `src/actions/production.ts`:
   - `startCarbonizationCycleAction`: Criação de registro em `ciclos_producao`.
   - `finalizeProductionCycleAction`: Fechamento de ciclo com cálculo de rendimento.
   - `recordShiftHandoverAction` / `getShiftHandoversAction`: Diário de bordo de turno.

4. `src/actions/stocks.ts`:
   - `getStocksAction` / `createStockAction`: Gestão de silos e pilhas.
   - `recordStockMovementAction`: Entradas e saídas de carvão, lenha e subprodutos.
   - `conductInventoryAuditAction`: Auditoria de perdas e quebras de carvão.

5. `src/actions/transport.ts`:
   - `getTransportsAction` / `createTransportAction`: Viagens de frete.
   - `recordWeighingTicketAction`: Entrada da balança rodoviária (tara, bruto, líquido).
   - `recordProofOfDeliveryAction`: Comprovante de entrega (POD).

6. `src/actions/sensors.ts`:
   - `getSensorsAction` / `createSensorAction` / `updateSensorAction` / `deleteSensorAction`.
   - `calibrateSensorAction`: Laudo RBC e offset de temperatura.
   - `checkSensorHeartbeatsAction`: Checagem de sensores inativos/desconectados.

7. `src/actions/reports.ts`:
   - `recordIssuedReportAction` / `getIssuedReportsAction`: Trilha de auditoria de relatórios emitidos.
   - `scheduleReportEmailAction`: Agendamento de cron de relatórios por e-mail.

8. `src/actions/companies.ts`:
   - CRUD de empresas (`Empresa`) e unidades fabris (`Unidade`).

9. `src/actions/users.ts`:
   - Autenticação com bcrypt, CRUD de usuários, alteração de status e redefinição de credenciais.

10. `src/actions/dashboard.ts`:
    - `getFurnaceMaintenanceStatusAction`: Consolidação da situação de manutenção dos fornos a partir de ciclos e eventos.

---

## 5. Mapeamento do Modelo de Dados Relacional (`prisma/schema.prisma`)

As entidades persistidas no PostgreSQL mapeiam os conceitos do ecossistema de bioenergia:

```mermaid
erDiagram
    Empresa ||--o{ Unidade : "possui"
    Unidade ||--o{ Usuario : "emprega"
    Unidade ||--o{ Forno : "opera"
    Unidade ||--o{ LoteMadeira : "recebe"
    Unidade ||--o{ CicloProducao : "executa"
    Unidade ||--o{ Estoque : "armazena"
    Unidade ||--o{ Pedido : "atende"
    Unidade ||--o{ RegistroEmissao : "audita"

    Forno ||--o{ Sensor : "monitorado_por"
    Forno ||--o{ MedicaoSensor : "leituras"
    Forno ||--o{ EventoForno : "historico"
    Forno ||--o{ CicloProducao : "executa"

    LoteMadeira ||--o{ CicloProducao : "alimenta"
    Pedido ||--o{ Transporte : "despachado_em"
    Sensor ||--o{ MedicaoSensor : "registra"
```

---

## 6. Conclusão do Mapeamento

O sistema CarvoTrack possui uma base tecnológica moderna e um modelo de dados relacional sólido e completo em português. Contudo, a organização das telas e componentes apresenta sobreposição expressiva de fronteiras funcionais: **o mesmo fluxo operacional é acionado em até 3 telas distintas**, telas que deveriam ser simples cadastros de ativos contêm lógica de processo, e telas de análise duplicam telas de produção.

Os detalhes específicos desses desvios arquiteturais são analisados a seguir no documento `02_Problemas_Encontrados.md`.
