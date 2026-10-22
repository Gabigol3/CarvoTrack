# Backlog Técnico Priorizado & Plano de Ação Consolidado
**Documento:** `25-BACKLOG.md`  
**Data:** 21/10/2026  
**Status:** Matriz de Execução do Projeto CarvoTrack  

---

## 🔴 1. Prioridade CRÍTICA (Bloqueios Operacionais, Riscos de Segurança e Falhas Graves)

Problemas que impedem o funcionamento confiável do software, vulnerabilidades graves de segurança, ausência de isolamento multi-tenant ou operações com risco de perda de dados.

| ID | Módulo | Descrição do Item Crítico | Ação Necessária |
| :--- | :--- | :--- | :--- |
| **SEC-01** | Autenticação | Sessão gravada apenas no `localStorage` sem cookies seguros | Migrar para cookies de sessão `HttpOnly; Secure; SameSite=Lax` com tokens JWT assinados no servidor. |
| **SEC-02** | Autorização | Ausência de `middleware.ts` e de verificação de permissões nas Server Actions | Criar `src/middleware.ts` para proteger rotas e adicionar guarda de permissão em todas as Server Actions. |
| **SEC-03** | Segurança | Hash de senha com SHA-256 sem salt vulnerável a rainbow tables | Substituir SHA-256 por `bcryptjs` ou Argon2id com fator de custo de no mínimo 12 rounds. |
| **CRUD-01**| Banco de Dados| Deleção física direta no banco (`prisma.<model>.delete`) sem Soft Delete | Implementar exclusão lógica universal com `deletadoEm = new Date()` em fornos, lotes, usuários e estoques. |
| **AUTH-01**| Autenticação | Fluxo de "Esqueci minha senha" inoperante | Criar tabela `tokens_recuperacao`, Server Action de solicitação e integração com envio de e-mails transacionais. |
| **IOT-01** | Sensores IoT | Falta de endpoint REST para recebimento de telemetria dos sensores físicos | Criar `/api/v1/telemetria/ingestao` com autenticação via API Key para receber payloads de microcontroladores ESP32. |
| **SCADA-01**| Monitoramento| Simulação de temperatura estagnada no cliente caso a aba feche | Implementar streaming de telemetria contínuo no servidor via SSE (Server-Sent Events) ou WebSockets. |
| **TEST-01**| Testes | 0% de testes automatizados | Configurar Vitest e criar suite inicial cobrindo fórmulas de rendimento, travas de segurança e autenticação. |

---

## 🟠 2. Prioridade ALTA (Funcionalidades Essenciais Ausentes no Escopo Industrial)

Módulos centrais ou integrações que ainda não foram desenvolvidos e que impedem a operação plena da carvoaria.

| ID | Módulo | Descrição da Funcionalidade | Ação Necessária |
| :--- | :--- | :--- | :--- |
| **EMP-01** | Empresas | Inexistência de interface para gestão de Empresas e Filiais | Criar páginas `/empresas`, `/empresas/[id]` e seletor de unidade ativa no cabeçalho com isolamento de dados. |
| **LOG-01** | Estoque | Desacoplamento entre encerramento de fornada e saldo do estoque | Disparar transação atômica que credita o peso de carvão produzido diretamente no silo de estoque selecionado. |
| **LOG-02** | Transporte | Ausência de integração com balança rodoviária (Tara vs Peso Bruto) | Criar módulo de pesagem de portaria com cálculo automático do peso líquido e impressão de ticket. |
| **NOTIF-01**| Notificações | Central de notificações no cabeçalho exibe dados fixos no código | Criar tabela `notificacoes` no Prisma e disparar alertas reais de sobreaquecimento térmico (> 520°C). |
| **CONF-01** | Configurações | Parâmetros operacionais e fornecedores salvos apenas no `localStorage` | Criar tabelas `configuracoes_unidade` e `fornecedores_madeira` no PostgreSQL e sincronizar em nuvem. |
| **FLOR-01** | Lotes | Falta de campos fiscais e florestais obrigatórios (DOF, Nota Fiscal) | Adicionar `numeroDOF`, `chaveNFe` e `talhao` no model `LoteMadeira` e no formulário de entrada. |
| **PROD-01** | Produção | Duração e temperatura média fixas em zero no histórico de produção | Conectar tela de produção diretamente à tabela `ciclos_producao` calculando métricas reais de sensores. |

---

## 🟡 3. Prioridade MÉDIA (Usabilidade, Responsividade, Validações e Filtros)

Melhorias para otimizar o fluxo de trabalho, evitar erros de digitação e garantir adaptação a celulares e tablets de campo.

| ID | Módulo | Descrição do Item | Ação Necessária |
| :--- | :--- | :--- | :--- |
| **PAG-01** | CRUDs | Ausência de paginação no servidor em tabelas com alto volume de dados | Implementar componente `<ServerPagination>` com `take` e `skip` no Prisma. |
| **RESP-01**| Responsividade| Tabelas com mais de 7 colunas cortando no mobile sem scroll evidente | Adicionar container com `overflow-x-auto` e modo visualização de Cards no celular. |
| **RESP-02**| Responsividade| Modais de cadastro mais altos que telas de celulares pequenos | Adicionar `max-h-[90dvh] overflow-y-auto` com cabeçalho e rodapé fixos em todos os diálogos modais. |
| **VAL-01** | Validações | Entradas numéricas aceitam valores fisicamente impossíveis (umidade > 100%) | Implementar schemas Zod centralizados em formulários com `@hookform/resolvers/zod`. |
| **REL-01** | Relatórios | Períodos de exportação engessados (apenas mês atual e trimestre) | Implementar componente de seleção de intervalo de datas customizado (Date Range Picker). |
| **SORT-01** | CRUDs | Cabeçalhos de tabelas sem ordenação clicável (Sort Asc/Desc) | Habilitar cliques nos títulos das colunas para alternar ordenação por data, peso ou status. |
| **DASH-01** | Dashboard | Alertas do painel operacional contêm textos fixos | Calcular alertas dinâmicos com base em regras de negócio reais do PostgreSQL. |

---

## 🟢 4. Prioridade BAIXA (Refatorações, Otimizações, Limpeza e Melhorias Visuais)

Itens de débito técnico que melhoram a manutenibilidade, reduzem o tamanho dos bundles e organizam a base de código.

| ID | Módulo | Descrição da Refatoração | Ação Necessária |
| :--- | :--- | :--- | :--- |
| **REF-01** | Fornos | Monólito `furnace-detail-client.tsx` com mais de 1.100 linhas | Desmembrar em 5 submódulos menores (Header, Gráfico Térmico, Válvulas, Checklist, Eventos). |
| **PERF-01** | Performance | Excesso de `"use client"` em cascas de páginas inteiras | Migrar layouts e cascas de páginas para Server Components (RSC). |
| **PERF-02** | Performance | Importação estática pesada de Leaflet, Recharts e ExcelJS | Implementar `next/dynamic` com lazy loading nos módulos de mapa e exportação. |
| **DOC-01** | Documentação | Falta de documentação interativa de endpoints | Integrar Swagger / OpenAPI em `/api/docs`. |
| **KIOSK-01**| Dashboard | Ausência de modo telão para monitores industriais de sala de controle | Adicionar botão de alternância para tela cheia (Kiosk Mode) com rotação automática de telas. |
| **CLEAN-01**| Limpeza | Remoção de `console.log` dispersos e variáveis não utilizadas | Limpar logs de depuração e rodar `npm run lint` para manter o código limpo. |

---

## 5. Resumo Quantitativo do Backlog

* 🔴 **Crítico:** 8 pendências
* 🟠 **Alta:** 7 pendências
* 🟡 **Média:** 7 pendências
* 🟢 **Baixa:** 6 pendências
* **Total Geral:** **28 Itens Mapeados e Priorizados**
