# 02 — Problemas Encontrados na Estrutura Atual (Diagnóstico SOLID)

> **Documento:** `02_Problemas_Encontrados.md`  
> **Natureza:** Análise Crítica e Diagnóstico de Violações Arquiteturais  
> **Foco:** Single Responsibility Principle (SRP), Redundâncias, Acoplamentos e Antipadrões.

---

## 1. Violação do Princípio da Responsabilidade Única (SRP)

O **Single Responsibility Principle (SRP)** determina que cada módulo, tela ou componente deve ter **uma única razão para mudar** e resolver **um único problema de negócio**.

No CarvoTrack atual, identificamos violações severas desse princípio:

### 1.1. Módulo Fornos acumulando Múltiplas Responsabilidades
* **Localização:** `src/app/(dashboard)/fornos/page.tsx` e `src/components/furnaces/furnace-detail-client.tsx`.
* **Problema:** A tela que deveria ser o catálogo de ativos físicos (cadastro do forno, dimensões, volume, modelo, alvenaria e estado de disponibilidade) acumulou:
  1. Associação de lotes florestais (`selectedLotId`);
  2. Acionamento do ciclo de queima (`handleStartProcess`);
  3. Transição de fases da pirólise (`handleAdvanceStage`);
  4. Finalização de fornada com apontamento de rendimento (`handleFinalizeBatch`);
  5. Acionamento de dampers e válvulas físicas de ar (`FurnaceValveControls`);
  6. Checklist de conformidade de segurança pré-ignição (`FurnaceSafetyChecklist`);
  7. Visualização de curvas de termopares IoT em tempo real (`TemperatureChart`);
  8. Registro de manutenção e assentamento refratário (`FurnaceMaintenanceModal`).
* **Impacto na Manutenção:** Qualquer alteração na lógica de ciclo de carbonização obriga a modificação da tela de cadastro de fornos. Além disso, o arquivo `furnace-detail-client.tsx` atingiu **1.204 linhas (49.9 KB)**, tornando-o um componente monolítico e frágil.
* **Organização Adequada:** A tela de Fornos deve restringir-se a: Código, Nome, Modelo, Tipo de Alvenaria, Capacidade Estática (kg/m³), Dimensões, Unidade Fabril e Estado de Disponibilidade (Livre, Em Operação, Em Manutenção, Desativado). Toda a dinâmica de queima pertence ao módulo **Produção / Ciclos** e a telemetria ao módulo **Monitoramento**.

---

### 1.2. Módulo Monitoramento assumindo Mutação de Processo
* **Localização:** `src/app/(dashboard)/monitoramento/page.tsx`.
* **Problema:** O Monitoramento é a tela CORE do sistema e deveria ser um console SCADA de **consolidação e supervisão passiva** (leitura em tempo real de mapa sinóptico, telemetria térmica, alertas e alarmes ISA-18.2). No entanto, o arquivo possui **773 linhas** e implementa manipuladores de ação idênticos aos da tela de fornos: `handleAdvanceStage`, `handleFinalizeBatch`, `handleStopProcess` e mutação de lotes.
* **Impacto na Manutenção:** Gera duas interfaces com botões concorrentes para avançar o mesmo processo industrial. Se uma regra de avanço mudar (por exemplo, exigência de um patamar mínimo de 450°C para avançar para pirólise), é necessário alterar dois arquivos distintos.
* **Organização Adequada:** O Monitoramento deve focar em **observabilidade**: mapas de calor, alarmes térmicos, telemetria contínua via SSE e botões de emergência (abafamento/smothering). A gestão do ciclo e apontamentos produtivos deve ser centralizada em **Produção**.

---

### 1.3. Duplicação de Domínio entre "Produção" e "Rendimento"
* **Localização:** `src/app/(dashboard)/producao/page.tsx` vs `src/app/(dashboard)/rendimento/page.tsx`.
* **Problema:** A aplicação possui duas páginas no menu que representam a mesma área funcional:
  - `Produção`: exibe tabela de lotes, duração em horas, gráfico comparativo de volume e diário de bordo de turno.
  - `Rendimento`: calcula `totalWoodKg`, `totalCharcoalKg`, rendimento gravimétrico global (`(charcoal/wood) * 100`) e possui botões de exportar relatórios.
* **Impacto na Manutenção:** O usuário não sabe qual tela consultar para analisar a eficiência de conversão da carvoaria. Fragmenta a atenção do gestor e gera componentes duplicados de gráficos e cards com as mesmas métricas.
* **Organização Adequada:** Eliminar a tela `/rendimento` como página autônoma no menu principal. O rendimento gravimétrico é um **indicador natural do módulo Produção** e deve compor os KPIs e gráficos da tela `/producao`.

---

## 2. Repetição de Funcionalidades e Código Duplicado

A auditoria identificou blocos substanciais de código repetidos linha por linha em diferentes partes do sistema:

### 2.1. Máquina de Estados da Pirólise Triplicada (Números Mágicos Inline)
A lógica que calcula a próxima fase do ciclo de carbonização está duplicada de forma idêntica em 3 arquivos:
1. `src/app/(dashboard)/fornos/page.tsx` (linhas 87–114)
2. `src/app/(dashboard)/monitoramento/page.tsx` (linhas 168–197)
3. `src/components/furnaces/furnace-detail-client.tsx` (linhas 197–225)

```typescript
// CÓDIGO DUPLICADO EM 3 ARQUIVOS DISTINTOS:
if (furnace.progressPercentage < 25) {
  nextStage = "Secagem e Desidratação";
  nextStatus = "drying";
  nextPct = 40;
  nextTemp = 240;
} else if (furnace.progressPercentage < 55) {
  nextStage = "Carbonização e Pirólise Ativa";
  nextStatus = "carbonization";
  nextPct = 70;
  nextTemp = 465;
} else if (furnace.progressPercentage < 85) {
  nextStage = "Resfriamento e Vedação";
  nextStatus = "cooling";
  nextPct = 90;
  nextTemp = 140;
} else {
  nextStage = "Concluído / Pronto para Descarga";
  nextStatus = "finished";
  nextPct = 100;
  nextTemp = 38;
}
```

* **Por que é grave:** Se os parâmetros operacionais da usina mudarem (por exemplo, temperatura de resfriamento para 60°C em vez de 140°C), haverá inconsistência imediata se um desenvolvedor esquecer de atualizar um dos três arquivos.
* **Solução Proposta:** Criar um serviço de domínio puro (`src/domain/carbonization-process.ts` ou `src/actions/production.ts`) que exporte a função `calculateNextStage(currentProgress: number)` e garanta que nenhuma tela possua números mágicos de processo industrial.

---

### 2.2. Lançamento e Gestão de Pesagens da Balança Fragmentado
* **Onde aparece:**
  - Header do Dashboard (`dashboard-header.tsx`): possui botão "Lançar Pesagem" que aponta para `/rendimento`.
  - Página `/rendimento`: exibe indicadores de pesagem mas não possui balança nem formulário de ticket.
  - Página `/transporte`: possui um modal completo de pesagem com formulário de Tara, Peso Bruto, Operador e emissão de Ticket de Balança Rodoviária.
* **Por que é grave:** Quebra a jornada do usuário (o botão "Lançar Pesagem" no topo leva a uma tela que não realiza pesagem, enquanto a pesagem real está escondida dentro de uma aba de Transporte).
* **Solução Proposta:** Definir se a balança é um subcontexto de **Logística / Transporte** (pesagem de caminhões) ou se deve existir um módulo próprio de **Balança / Pátio** para entrada de biomassa e saída de produto.

---

### 2.3. Emissão de Relatórios Espalhada em Módulos Operacionais
* **Onde aparece:**
  - Página `/relatorios`: central completa de relatórios com 5 modelos, seletores e agendamentos.
  - Página `/rendimento`: botões "Exportar PDF" e "Exportar CSV" que invocam `generateReport("rep-1", ...)`.
  - Página `/sustentabilidade`: botões "Exportar PDF" e "Exportar CSV" que invocam `generateReport("rep-2", ...)`.
* **Por que é grave:** Viola a centralização da inteligência de relatórios. O usuário gera documentos em telas diferentes sem ter controle do histórico oficial ou auditoria de emissão do módulo de relatórios.
* **Solução Proposta:** Telas operacionais devem exibir atalhos que navegam até `/relatorios?template=rep-1` ou abrem o visualizador padronizado, mantendo toda a geração de documentos sob a responsabilidade do módulo de Relatórios.

---

## 3. Repetição da Visualização dos Mesmos Dados

Vários indicadores são recalculados e renderizados repetidamente em múltiplas telas sem adição de novo contexto:

| Indicador / Dado | Onde Aparece Atualmente | Problema Identificado |
|---|---|---|
| **CO₂ Evitado / ESG** | 1. `visao-geral` (cards e orbital)<br>2. `sustentabilidade` (página inteira)<br>3. `relatorios` (cards e template rep-2)<br>4. `data-context` (métricas globais) | Recalculado 4 vezes na interface com fórmulas que anteriormente apresentavam fatores divergentes (2,86 vs 1,4). |
| **Rendimento Gravimétrico Médio (%)** | 1. `visao-geral` (ribbon e orbital)<br>2. `rendimento` (cards e gráficos)<br>3. `producao` (tabela e métricas)<br>4. `fornos/[id]` (card de rendimento)<br>5. `relatorios` (rep-1 e rep-5) | O mesmo número médio é recalculado a cada render em 5 arquivos diferentes a partir do array bruto de lotes. |
| **Status Operacional dos Fornos** | 1. `visao-geral` (`<FurnaceStatus>`)<br>2. `fornos` (filtros por abas)<br>3. `monitoramento` (cards e sinóptico)<br>4. `configuracoes` (`dashboard-tab.tsx`) | Listagem de quantos fornos estão livres/ativos/manutenção replicada em 4 telas. |

---

## 4. Antipadrões Arquiteturais e Acoplamento

### 4.1. O "God Context" (`src/contexts/data-context.tsx`)
O arquivo `data-context.tsx` centraliza todo o estado da aplicação:
```typescript
interface DataContextType {
  furnaces: Furnace[];
  lots: Lot[];
  orders: Order[];
  history: HistoryRecord[];
  sensors: Sensor[];
  // + dezenas de mutações e métricas globais
}
```
* **Problema:** Qualquer atualização em um único sensor ou campo de forno invalida o contexto e provoca **re-renderização em cascata** em todas as páginas abertas (incluindo gráficos Recharts pesados e componentes 3D/orbitais).
* **Solução Proposta:** Desmembrar o estado por módulos independentes (`useFurnaces()`, `useLots()`, `useSensors()`, `useOrders()`) ou adotar consultas sob demanda via Server Components / React Query / SWR com revalidação seletiva por tags.

### 4.2. Páginas Monolíticas (> 1.000 Linhas)
Três telas do sistema acumulam mais de 1.000 linhas em arquivos únicos que contêm HTML, múltiplos modais, estados locais de formulários, paginação e regras de negócio:
- `src/components/furnaces/furnace-detail-client.tsx` (1.204 linhas)
- `src/app/(dashboard)/estoques/page.tsx` (1.083 linhas)
- `src/app/(dashboard)/transporte/page.tsx` (1.040 linhas)

Esses componentes violam a boa prática de decomposição: cada modal, cada tabela e cada painel deve ser um componente desacoplado em pasta dedicada do módulo.

---

## 5. Resumo da Matriz de Problemas e Impacto

| Problema Identificado | Criticidade | Princípio Violado | Dificuldade Gerada |
|---|---|---|---|
| Fornos controlando ciclo de queima e lotes | **Alta** | SRP / Alta Coesão | Fornos e Produção estão indissociáveis no código |
| Monitoramento contendo botões de avanço de etapa | **Alta** | SRP / DRY | Redundância de controle operacional e risco de conflito |
| Telas separadas para "Produção" e "Rendimento" | **Média** | DRY / Arquitetura de Informação | Duplicação funcional e confusão do usuário |
| Máquina de estados de pirólise repetida em 3 arquivos | **Alta** | DRY / Single Source of Truth | Risco de dessincronização de regras industriais |
| Balança rodoviária dissociada do fluxo de pesagem | **Média** | Usabilidade / SRP | Botões no header apontam para páginas sem o recurso |
| Páginas monolíticas com mais de 1.000 linhas | **Média** | Modularidade / Clean Code | Dificuldade extrema de manutenção e testes unitários |
| God Context re-renderizando a aplicação inteira | **Alta** | Performance / Desacoplamento | Lentidão com grandes volumes de telemetria |

A solução detalhada para esses problemas, com a proposta de reorganização modular e fronteiras limpas, está documentada no arquivo `03_Arquitetura_Proposta.md`.
