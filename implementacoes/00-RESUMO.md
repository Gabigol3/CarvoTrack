# CarvoTrack — Auditoria Técnica Global & Diagnóstico do Sistema
**Documento:** `00-RESUMO.md`  
**Data:** 21/10/2026  
**Status do Projeto:** Em Desenvolvimento Ativo (Fase de Consolidação Arquitetural)  
**Objetivo:** Visão executiva e técnica do estado atual do software CarvoTrack, cobrindo maturidade por módulo, riscos críticos, gargalos de infraestrutura e índice geral de conformidade com os requisitos industriais.

---

## 1. Visão Geral da Auditoria

O **CarvoTrack** é um sistema web industrial concebido para gestão completa de carvoarias industriais, baterias de fornos de carbonização de biomassa, rastreabilidade de matéria-prima (lenha/madeira), telemetria térmica IoT em tempo real, logística de expedição, balanço de carbono/ESG e gestão multiempresa/multiunidade.

### Sumário de Maturidade por Módulo
| Módulo | Existe na UI? | Persiste no PostgreSQL? | CRUD Completo? | Nível de Maturidade | Status Geral |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **01. Responsividade** | SIM | N/A | N/A | 65% | 🟡 Parcial (tabelas largas e cards móveis) |
| **02. CRUDs Gerais** | SIM | PARCIAL | PARCIAL | 50% | 🟡 Médio (falta paginação, soft delete e auditoria) |
| **03. Autenticação** | SIM | SIM | PARCIAL | 45% | 🔴 Crítico (sessão baseada em localStorage, sem JWT/Cookie) |
| **04. Autorização (RBAC)** | SIM | NÃO | PARCIAL | 40% | 🔴 Crítico (RBAC apenas no cliente, sem middleware/guarda de rota) |
| **05. Empresas & Unidades** | PARCIAL | PARCIAL | NÃO | 25% | 🟠 Alto (não há tela de gestão de empresas/filiais) |
| **06. Usuários** | SIM | SIM | SIM | 80% | 🟢 Bom (CRUD operacional, falta reset/troca de senha) |
| **07. Fornos** | SIM | SIM | SIM | 75% | 🟢 Bom (falta soft delete e paginação) |
| **08. Lotes de Madeira** | SIM | SIM | SIM | 75% | 🟢 Bom (falta validação de cubicagem e soft delete) |
| **09. Sensores IoT** | SIM | SIM | PARCIAL | 60% | 🟡 Médio (calibração e histórico temporal simulados) |
| **10. Monitoramento Térmico**| SIM | PARCIAL | PARCIAL | 55% | 🟡 Médio (sem WebSockets reais contínuos, polling básico) |
| **11. Produção & Ciclos** | SIM | SIM | SIM | 70% | 🟢 Bom (falta apontamento por turno e operador) |
| **12. Estoque & Inventário** | SIM | SIM | PARCIAL | 60% | 🟡 Médio (sem auditoria de perda/umidade e sem FIFO) |
| **13. Transporte & Frota** | SIM | SIM | PARCIAL | 50% | 🟡 Médio (sem integração GPS real e sem baixa de pedido) |
| **14. Relatórios & Export** | SIM | PARCIAL | PARCIAL | 65% | 🟢 Bom (exportação PDF/CSV funciona, falta agendamento) |
| **15. Dashboard Executivo** | SIM | PARCIAL | N/A | 70% | 🟢 Bom (métricas reativas, falta filtro de período) |
| **16. Notificações & Alertas**| PARCIAL | NÃO | NÃO | 20% | 🟠 Alto (apenas toasts voláteis, sem sininho persistente) |
| **17. Configurações** | SIM | PARCIAL | PARCIAL | 55% | 🟡 Médio (muitas abas salvam em localStorage) |
| **18. Banco de Dados** | SIM | SIM | PARCIAL | 85% | 🟢 Forte (Prisma Schema em PT-BR consistente) |
| **19. APIs & Endpoints** | NÃO | PARCIAL | NÃO | 35% | 🔴 Crítico (ausência de rotas `/api/v1/*` REST/Webhook) |
| **20. Validações** | PARCIAL | PARCIAL | PARCIAL | 45% | 🟡 Médio (sem Zod schemas padronizados nas actions) |
| **21. Segurança** | PARCIAL | PARCIAL | NÃO | 30% | 🔴 Crítico (sem rate limit, CSRF, middleware e sanitização) |
| **22. Performance** | PARCIAL | N/A | N/A | 60% | 🟡 Médio (componentes gigantescos e re-renderizações) |
| **23. Testes Automatizados** | NÃO | NÃO | NÃO | 0% | 🔴 Crítico (nenhum teste unitário, E2E ou integração) |
| **24. Documentação Técnica** | PARCIAL | N/A | N/A | 50% | 🟡 Médio (falta manual de API, Swagger e runbook) |

---

## 2. As 5 Fragilidades Arquiteturais Mais Urgentes

1. **Autenticação Insegura (Client-Side Only via localStorage):**  
   O usuário atual é gravado no `localStorage` do navegador. Não há cookies `HttpOnly`, tokens JWT assinados ou sessões criptografadas no servidor.
2. **Ausência de Middleware de Proteção de Rotas:**  
   Não existe o arquivo `src/middleware.ts`. Qualquer pessoa pode digitar `/fornos`, `/usuarios` ou `/configuracoes` na barra de endereços e visualizar o layout da aplicação sem validação de sessão no servidor.
3. **Inexistência de Módulo de Gestão de Empresas (Multi-Tenancy Visual):**  
   Embora o schema relacional contemple `Empresa` e `Unidade`, não existe interface para cadastrar novas empresas contratantes, filiais, matrizes, CNPJs ou alternar entre unidades fabris no cabeçalho.
4. **Acúmulo de Código em Componentes Monolíticos:**  
   Componentes como `src/components/furnaces/furnace-detail-client.tsx` (mais de 45 KB) e `src/app/(dashboard)/usuarios/page.tsx` (mais de 37 KB) concentram regras de negócio, modais, formulários, tabelas e gráficos em arquivos únicos de difícil manutenção.
5. **Zero Cobertura de Testes Automatizados:**  
   O projeto não possui Vitest, Jest, Cypress ou Playwright configurados. Qualquer refatoração nas fórmulas de rendimento gravimétrico ou telemetria pode causar regressões imperceptíveis.

---

## 3. Estrutura dos Documentos de Auditoria

Esta pasta `implementacoes/` contém 26 relatórios minuciosos:

* `00-RESUMO.md`: Visão executiva, diagnóstico do sistema e sitemap.
* `01-RESPONSIVIDADE.md`: Auditoria por breakpoints (Mobile, Tablet, Notebook, Desktop, Ultrawide).
* `02-CRUDS.md`: Matriz de operações (Create, Read, Update, Delete, Filtros, Busca, Paginação, Soft Delete).
* `03-AUTENTICACAO.md`: Falhas e plano de migração para Cookies HttpOnly, JWT e recuperação de senha.
* `04-AUTORIZACAO.md`: RBAC, matriz de 6 cargos, proteção de rotas no servidor e botões condicionais.
* `05-EMPRESAS.md`: Blueprint do módulo ausente de Gestão de Empresas, Filiais e Multi-Tenancy.
* `06-USUARIOS.md`: Módulo de colaboradores, auditoria de acessos, status e alteração de senha.
* `07-FORNOS.md`: Baterias de fornos, status operacionais, parâmetros de segurança e curvas térmicas.
* `08-LOTES.md`: Matéria-prima (lenha), cubicagem estéreo vs m³, umidade e fornecedores florestais.
* `09-SENSORES.md`: Hardware IoT, termopares tipo K, telemetria, baterias e status de comunicação.
* `10-MONITORAMENTO.md`: Painel SCADA/tempo real, WebSockets, alertas de sobreaquecimento e latência.
* `11-PRODUCAO.md`: Ciclos de carbonização (Secagem, Ignição, Pirólise, Resfriamento), apontamentos de turno.
* `12-ESTOQUE.md`: Silos, pátios de granulometria (granel, ensacado, moinho/finos), inventário e FIFO.
* `13-TRANSPORTE.md`: Logística rodoviária, caminhões, motoristas, CTEs, pesagem de balança e rastreamento.
* `14-RELATORIOS.md`: Motores PDF/Excel, balanço de carbono GHG Protocol, rendimento e agendamentos.
* `15-DASHBOARD.md`: Indicadores do Núcleo Operacional, Ribbon de status e widgets de sustentabilidade.
* `16-NOTIFICACOES.md`: Central de alertas persistente, canal WebPush/SMS/WhatsApp e gatilhos de segurança.
* `17-CONFIGURACOES.md`: Parâmetros de fábrica, migração de abas do localStorage para o PostgreSQL.
* `18-BANCO_DE_DADOS.md`: Análise de integridade Prisma/PostgreSQL, índices, constraints e foreign keys.
* `19-APIS.md`: Plano de criação de rotas REST `/api/v1/*`, Webhooks de balança e sensores IoT.
* `20-VALIDACOES.md`: Implementação de Zod Schemas centralizados em formulários e Server Actions.
* `21-SEGURANCA.md`: Sanitização de inputs, proteção contra XSS/SQL Injection, Rate Limiting e CSRF.
* `22-PERFORMANCE.md`: Code-splitting, Server Components vs Client Components, bundle size e caching.
* `23-TESTES.md`: Estratégia de testes unitários, testes de integração Prisma e testes E2E Playwright.
* `24-DOCUMENTACAO.md`: Guias de implantação, Swagger/OpenAPI, diagrama ERD e manual operacional.
* `25-BACKLOG.md`: Consolidação priorizada de pendências técnicas (🔴 Crítico, 🟠 Alto, 🟡 Médio, 🟢 Baixo).
