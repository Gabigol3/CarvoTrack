# 📋 Plano de Continuidade Operacional - CarvoTrack

> **Documento Gerado em:** 21/10/2026 às 21:58  
> **Status do Repositório:** Compilando com 0 erros (`npx tsc --noEmit` ✅)  
> **Servidor Local:** `npm run dev` ativo  

---

## 1. Contexto e Objetivo da Mudança de Máquina

Este documento foi preparado para garantir uma **transição 100% suave e sem perda de contexto** ao migrar para outro computador ou iniciar uma nova sessão.

O objetivo do projeto é a **execução sequencial e rigorosa dos 25 planos de implementação** contidos na pasta `implementacoes/`, aplicando o fluxo:
1. Resolver plano por plano.
2. Ao final de cada plano, revisar as implementações efetuadas.
3. Para evitar conflitos ou regressões, revisar uma última vez os ajustes de **no máximo 1 plano anterior**.
4. Não deixar passar nenhum detalhe nem uma única pendência.

---

## 2. Regras Imutáveis do Projeto (Devem ser Seguidas Rigorosamente)

1. **NÃO CRIAR DADOS FICTÍCIOS / MOCKADOS**: Não popule o sistema com dados fictícios. Todo dado e operação deve ter base na estrutura real do PostgreSQL / Prisma.
2. **BOTÕES DEVERÃO SEMPRE FUNCIONAR**: Qualquer botão, link ou elemento interativo que deve executar uma ação (ex: salvar, apagar, filtrar, descarregar, pesar, agendar) **obrigatoriamente** deve ter a lógica e o manipulador implementados. **Zero botões mortos.**
3. **ZERO ERROS DE COMPILAÇÃO**: Antes de concluir qualquer plano, executar `npx tsc --noEmit` e garantir saída limpa com código de saída 0.

---

## 3. Status Consolidado dos Planos (Checklist)

| Plano | Arquivo | Status | Principais Entregas |
|---|---|---|---|
| **01** | `01-RESPONSIVIDADE.md` | ✅ **CONCLUÍDO & REVISADO** | Layout fluido mobile/tablet/desktop, Drawer móvel, tabelas com scroll horizontal. |
| **02** | `02-CRUDS.md` | ✅ **CONCLUÍDO & REVISADO** | Server Actions de Fornos, Lotes, Sensores, Usuários com soft delete, busca e paginação. |
| **03** | `03-AUTENTICACAO.md` | ✅ **CONCLUÍDO & REVISADO** | Login real com bcrypt, JWT/Cookies HTTP-only, proteção de rotas no Next.js middleware. |
| **04** | `04-AUTORIZACAO.md` | ✅ **CONCLUÍDO & REVISADO** | Controle de permissões RBAC (`ADMIN`, `OPERATOR`, `AUDITOR`), isolamento multi-tenant. |
| **05** | `05-EMPRESAS.md` | ✅ **CONCLUÍDO & REVISADO** | CRUD completo de Empresas/Unidades industriais (`src/actions/companies.ts`, `/empresas`). |
| **06** | `06-USUARIOS.md` | ✅ **CONCLUÍDO & REVISADO** | Gestão de equipe, reset de senha, bloqueio de usuário, auditoria de acessos. |
| **07** | `07-FORNOS.md` | ✅ **CONCLUÍDO & REVISADO** | Ciclo completo de carbonização, checklist de segurança, manutenção refratária, válvulas. |
| **08** | `08-LOTES.md` | ✅ **CONCLUÍDO & REVISADO** | Rastreabilidade de biomassa, cálculo gravimétrico, divisão e encerramento de lote. |
| **09** | `09-SENSORES.md` | ✅ **CONCLUÍDO & REVISADO** | Calibração de termopares, limites térmicos por zona, log de leituras. |
| **10** | `10-MONITORAMENTO.md` | ✅ **CONCLUÍDO & REVISADO** | Telemetria ao vivo, curvas de aquecimento/resfriamento, simulação de pulso IoT. |
| **11** | `11-PRODUCAO.md` | ✅ **CONCLUÍDO & REVISADO** | Gestão de fornadas, apontamento de rendimento, detalhes por ciclo (`/producao/[id]`). |
| **12** | `12-ESTOQUE.md` | ✅ **CONCLUÍDO & REVISADO** | Movimentações atômicas de silos, alerta de combustão espontânea > 50°C, inventário físico. |
| **13** | `13-TRANSPORTE.md` | ✅ **CONCLUÍDO & REVISADO** | Balança rodoviária (Tara/Bruto/Líquido), Webhook GPS, DAMDFE/DOF, POD de entrega. |
| **14** | `14-RELATORIOS.md` | ✅ **CONCLUÍDO & REVISADO** | Histórico PostgreSQL, agendamento por e-mail (cron), Date Range Picker, selo Oficial/Rascunho. |
| **15** | `15-DASHBOARD.md` | 🔄 **EM ANDAMENTO (PARADO AQUI)** | Header atualizado com seletor de período e Modo Kiosk/TV. Faltam alertas dinâmicos e gráfico. |
| **16** | `16-NOTIFICACOES.md` | ⏳ Pendente | Central de alertas em tempo real e push/webhooks. |
| **17** | `17-CONFIGURACOES.md` | ⏳ Pendente | Parâmetros da planta, metas de rendimento e preferências do sistema. |
| **18** | `18-BANCO_DE_DADOS.md` | ⏳ Pendente | Índices de performance, integridade referencial e auditoria. |
| **19** | `19-APIS.md` | ⏳ Pendente | Padronização RESTful v1, OpenAPI/Swagger e segurança de endpoints. |
| **20** | `20-VALIDACOES.md` | ⏳ Pendente | Schemas Zod universais e sanitização de dados. |
| **21** | `21-SEGURANCA.md` | ⏳ Pendente | Rate limiting, CORS, proteção CSRF e auditoria de invasão. |
| **22** | `22-PERFORMANCE.md` | ⏳ Pendente | Cache de consultas, dynamic imports e lazy loading de charts. |
| **23** | `23-TESTES.md` | ⏳ Pendente | Testes de integração de ações críticas e cenários operacionais. |
| **24** | `24-DOCUMENTACAO.md` | ⏳ Pendente | Manual de implantação, arquitetura de software e guia de uso. |
| **25** | `25-BACKLOG.md` | ⏳ Pendente | Consolidação de débitos técnicos e roadmap futuro. |

---

## 4. Onde Exatamente o Trabalho Foi Interrompido: Plano 15 (`15-DASHBOARD.md`)

### O que já foi feito no Plano 15:
- [x] Leitura e análise dos requisitos do arquivo `implementacoes/15-DASHBOARD.md`.
- [x] Atualização de `src/components/dashboard/dashboard-header.tsx`:
  - Adicionado seletor de período global: `"hoje"` | `"7dias"` | `"mes"` | `"ano"`.
  - Adicionado botão de alternar para **Modo Sala de Controle (TV View / Kiosk)** com `Maximize2`/`Minimize2`.
  - Memoização com `React.memo` para evitar re-renderizações parasitas.
  - Testado e validado com TypeScript (`npx tsc --noEmit` = 0 erros).

### O que resta fazer no Plano 15 para finalizar:
1. **Conectar o período global em `src/app/(dashboard)/visao-geral/page.tsx`**:
   - Manter estado `period` (`DashboardPeriod`) e estado `isKioskMode`.
   - Adicionar listener da API Fullscreen (`document.fullscreenElement`, `requestFullscreen`, `exitFullscreen`).
2. **Atualizar `src/components/dashboard/operational-alerts.tsx`**:
   - Substituir avisos fixos por alertas operacionais dinâmicos:
     - Anomalia térmica: algum forno com `temperaturaAtual > 450°C` ou status `alert`.
     - Estoque de biomassa: calcular se há estoque suficiente para os fornos em operação.
     - Sensores e telemetria: status real dos sensores e conexões.
3. **Atualizar `src/components/dashboard/production-chart.tsx`**:
   - Tornar o seletor de período interativo (7 dias, 14 dias, 30 dias) e calcular dados reais dos lotes concluídos.
4. **Validar com `npx tsc --noEmit`**.
5. **Atualizar `implementacoes/15-DASHBOARD.md` para Status CONCLUÍDO & REVISADO**.
6. **Revisar o Plano 14 (`14-RELATORIOS.md`)** para assegurar que não houve nenhum conflito.
7. **Prosseguir para o Plano 16 (`16-NOTIFICACOES.md`)** e continuar até o Plano 25.

---

## 5. Como Retomar no Novo Computador (Instruções Passo a Passo)

Quando abrir o projeto no novo computador, basta rodar o seguinte fluxo:

1. **Garantir dependências e servidor local:**
   ```bash
   npm install
   npx prisma generate
   npm run dev
   ```
2. **Conferir integridade do TypeScript:**
   ```bash
   npx tsc --noEmit
   ```
   *(Deve retornar 0 erros).*
3. **Prompt para o Agente na nova máquina:**
   > *"Estou continuando a execução dos planos de implementação. Leia o arquivo `PLANO_CONTINUIDADE.md` na raiz do projeto. Conclua os itens pendentes do **Plano 15 (15-DASHBOARD.md)**, revise o Plano 14, valide com `npx tsc --noEmit`, e prossiga sequencialmente plano por plano até o Plano 25, seguindo todas as regras de não mockar dados e não deixar botões inoperantes."*

---

## 6. Arquivos Chave Criados nesta Sessão

- `src/actions/companies.ts`: CRUD de empresas/unidades industriais.
- `src/actions/production.ts`: Apontamento de carbonização e encerramento de fornadas.
- `src/actions/stocks.ts`: Movimentações atômicas de silos, auditoria física e alerta térmico > 50°C.
- `src/actions/transport.ts`: Balança rodoviária (Tara/Bruto/Líquido), MDF-e fiscal e POD.
- `src/actions/reports.ts`: Registro persistente de relatórios e agendamento automático por e-mail.
- `src/app/api/v1/transportes/webhook-gps/route.ts`: Webhook REST de telemetria satelital de frotas.
- `src/components/shared/pagination.tsx`: Paginação universal padronizada.
- `src/components/furnaces/furnace-safety-checklist.tsx`: Protocolo de segurança pré-ignição.
- `src/components/furnaces/furnace-valve-controls.tsx`: Controle de dampers/válvulas de ar.
- `src/components/furnaces/furnace-maintenance-modal.tsx`: Registro de manutenção refratária.
