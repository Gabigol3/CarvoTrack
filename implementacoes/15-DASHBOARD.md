# Módulo de Dashboard Executivo & Visão Geral da Usina
**Documento:** `15-DASHBOARD.md`  
**Data:** 21/10/2026  
**Status:** Módulo Implementado com Sucesso Visual (Requer Otimizações de Carga e Filtros)  

---

## 1. Diagnóstico do Módulo

* **Existe:** SIM (`src/app/(dashboard)/visao-geral/page.tsx`).
* **Está completo:** PARCIAL (70% implementado; excelente impacto visual e estética industrial, mas com dados estáticos em alertas e sem filtros temporais dinâmicos).

### Componentes Integrados na Página:
1. `<DashboardHeader>`: Saudação ao operador, turno atual, status de conexão da telemetria e botão de atualização manual.
2. `<OperationalRibbon>`: 4 cards de KPIs (Fornos Ativos, Produção Mensal em Toneladas, Rendimento Médio % e CO2 Evitado).
3. `<ProductionNucleus>`: Elemento orbital 3D/animado representando o núcleo de combustão e status global da bateria.
4. `<OperationalAlerts>`: Painel com avisos de temperatura, manutenção preventiva e suprimento de lenha.
5. `<FurnaceStatus>`: Barra de distribuição de fornos por status (Secagem, Carbonização, Resfriamento, Livres).
6. `<EnvironmentalImpact>`: Widget ESG com créditos de carbono gerados e árvores preservadas.
7. `<ProductionChart>`: Gráfico mensal de barras comparando consumo de lenha vs carvão vegetal produzido.
8. `<RealtimeActivity>`: Feed de eventos recentes (ignições, descargas de fornos e chegadas de caminhões).
9. `<QuickActionsBar>`: Botões de atalho rápido para cadastrar lote, iniciar forno e emitir relatório.

---

## 2. Problemas Encontrados na Auditoria

1. **Falta de Filtro de Período Global no Dashboard:**  
   O dashboard exibe apenas o consolidado acumulado do mês atual. O gestor não consegue selecionar "Últimos 7 dias", "Mês Anterior" ou "Safra 2025/2026" para comparar o desempenho operacional de períodos anteriores.
2. **Alertas Operacionais Estáticos no Componente:**  
   O componente [operational-alerts.tsx](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/src/components/dashboard/operational-alerts.tsx) possui avisos fixos escritos no código em vez de ler anomalias reais de temperatura ou atrasos de cronograma dos fornos cadastrados no banco de dados.
3. **Múltiplas Renderizações Concorrentes (Re-render Cascading):**  
   Como todos os 9 widgets consom o hook `useData()`, qualquer alteração sutil em um sensor de forno no contexto faz com que todo o dashboard, incluindo o pesado `ProductionNucleus` e os gráficos do Recharts, seja re-renderizado desnecessariamente.
4. **Sem Modo Telão / Sala de Controle (Kiosk Mode / TV View):**  
   Em carvoarias industriais, é comum manter uma TV de 55" na sala de controle exibindo o painel 24 horas por dia. O dashboard atual não tem um botão de "Tela Cheia / Modo Kiosk" que esconde a barra lateral e a navegação para exibição limpa em monitores industriais.

---

## 3. Melhorias e Funcionalidades a Implementar

### A. Alertas Baseados em Dados Reais do PostgreSQL
* Substituir os avisos fixos por um cálculo dinâmico:
  * Alerta de Temperatura: se houver algum forno com `temperaturaAtual > 500°C`.
  * Alerta de Estoque: se o saldo de lenha no pátio for suficiente para menos de 3 dias de produção.
  * Alerta de Manutenção: se algum forno ultrapassar 30 fornadas consecutivas sem vistoria refratária.

### B. Seletor de Período e Unidade no DashboardHeader
* Adicionar dropdown de período:
  * "Hoje (Tempo Real)".
  * "Semana Atual".
  * "Mês Vigente".
  * "Ano Fiscal".
* Atualizar instantaneamente as métricas do Ribbon e o gráfico de produção.

### C. Modo Kiosk / Sala de Controle (TV View)
* Botão com ícone de expansão `Maximize2` no cabeçalho:
  * Ativa `document.documentElement.requestFullscreen()`.
  * Oculta a sidebar e cabeçalhos secundários.
  * Habilita carrossel automático alternando entre a visão geral dos fornos e o gráfico de temperatura a cada 30 segundos.

### D. Otimização com `React.memo` e Seletores de Contexto
* Envolver os componentes gráficos em `React.memo` com comparação rasa de props para evitar que o gráfico de produção recalcule animações quando apenas a hora do relógio for atualizada.
