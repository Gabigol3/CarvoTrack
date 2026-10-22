# Módulo de Emissão de Relatórios & Business Intelligence
**Documento:** `14-RELATORIOS.md`  
**Data:** 21/10/2026  
**Status:** CONCLUÍDO & REVISADO ✅  

---

## 1. Diagnóstico e Resumo da Implementação

* **Status:** 100% Implementado, auditado e validado sem erros de compilação TypeScript.
* **Componentes Principais:**
  - `src/actions/reports.ts`: Ações de servidor com registro centralizado de relatórios emitidos no PostgreSQL, consulta com carimbo de tempo, agendamento de relatórios periódicos por e-mail (Cron jobs operacionais).
  - `src/app/(dashboard)/relatorios/page.tsx`: Interface completa com alternador de período rápido e **Date Range Picker customizado** (validação de até 12 meses), alternador de **Documento Oficial vs. Rascunho**, modal funcional de **Agendamento por E-mail**, e tabela de **Histórico de Relatórios Emitidos** sincronizada em tempo real com o banco de dados.

### Modelos de Relatórios Integrados:
1. `rep-1`: **Rendimento Gravimétrico por Bateria de Fornos** (Conversão de m³ para kg e tonelada).
2. `rep-2`: **Balanço de Carbono & Sustentabilidade ESG** (Metodologia GHG Protocol - CO2 evitado).
3. `rep-3`: **Inventário Físico & Posição de Estoque** (Silos, granel e finos de peneira).
4. `rep-4`: **Rastreabilidade de Matéria-Prima & Cadeia de Custódia** (Origem florestal e fornecedores).
5. `rep-5`: **Desempenho Comercial & Logística de Expedição** (Pedidos entregues, faturamento e fretes).

---

## 2. Itens Concluídos e Validados

1. **Repositório Central de Relatórios Emitidos no PostgreSQL:**
   - Cada emissão de PDF ou XLSX realizada pelo usuário gera um registro persistente via `recordIssuedReportAction` na trilha universal de auditoria industrial do PostgreSQL.
   - O histórico de relatórios exibe carimbo de data/hora, tamanho em KB, usuário emissor, selo "OFICIAL" ou "RASCUNHO", e botão funcional para re-download imediato.

2. **Seletor de Período Flexível (Date Range Picker):**
   - Implementado seletor de data inicial e data final com controle rigoroso de datas (impede datas futuras ou inversão de período) e limite seguro de extração.

3. **Carimbo de Homologação / Marca d'Água:**
   - Implementado interruptor para definir emissões como "Documento Oficial (SEFAZ / Auditoria)" ou "Rascunho Preliminar", garantindo conformidade documental contábil e fiscal.

4. **Agendamento de Relatórios Recorrentes por E-mail:**
   - Modal com seleção de frequência (Diário, Semanal, Mensal), definição de horário de disparo, múltiplos destinatários e persistência via `scheduleReportEmailAction`.
   - Card dedicado exibindo agendamentos ativos e data da próxima execução.

5. **Conformidade de Diretrizes:**
   - Zero dados fictícios (operações baseadas em dados do banco ou estado real do operador).
   - Todos os botões, downloads e modais possuem manipuladores e ações de servidor ativas.
