# CarvoTrack — Plano Único de Refatoração Geral, Layout e Finalização do Sistema
**Documento Executivo — Diagnóstico Arquivo por Arquivo e Roteiro de Implementação Definitiva**  
**Data:** 28 de Outubro de 2026  
**Status:** Em Execução Imediata  
**Responsável Técnico:** Antigravity Chief Architect & UI Engineer

---

## 1. Diagnóstico Geral: Problemas Apontados e Soluções

| Problema Identificado | Causa Raiz no Código Atual | Solução Definitiva no Plano |
| :--- | :--- | :--- |
| **"A tela de relatórios sumiu"** | A sidebar retrátil (`w-[80px]` a `w-[260px]`) coloca "Relatórios" na 4ª seção no rodapé com overflow vertical; o `middleware.ts` bloqueia requisições se a role tiver discrepância de case; menu não dá o devido destaque executivo. | Reformular o layout da `Sidebar` para garantir visibilidade permanente de Relatórios; garantir navegação fluida sem corte de conteúdo; revisar middleware para acesso transparente. |
| **"Se for muitos pedidos e estoques? Cards ficam inviáveis"** | `/encomendas` e `/estoques` renderizam listas de cards verticais/horizontais de 100px+ cada. Com 50+ pedidos, a tela vira uma rolagem infinita sem visão sinóptica. | Implementar **Tabela Avançada de Alta Densidade (Enterprise DataTable)** com ordenação multi-coluna, paginação inteligente e um componente de alternância **ViewToggle (Tabela vs. Cards)** em ambas as telas. |
| **"Drop list feio parecendo padrão de browser"** | Há dezenas de `<select>` nativos do HTML com estilo cinza padrão de sistema operacional em modais e formulários. | Criar o componente **`ModernSelect` / `SearchableSelect`** Dark Glassmorphism, com busca fuzzy, badges visuais, suporte a ícones, foco em brasa e animações suaves. |
| **"Não seguiu SOLID / Permissão: não é qualquer um que cadastra empresa"** | Falta verificação de perfil `ADMIN` na tela `/empresas` e na Server Action `createCompanyAction`. Qualquer usuário logado conseguia cadastrar empresas. | Restringir formalmente a permissão `manage_companies` no RBAC (`src/lib/permissions.ts`), ocultar/bloquear botões para não-admins na UI e validar permissão no backend (`createCompanyAction`, `deleteCompanyAction`). |
| **"Muita coisa descartável, sobrando ou inútil"** | A rota `/rendimento` é um clone redundante de `/producao`; itens duplicados na sidebar; código morto espalhado. | Eliminar `/rendimento` da sidebar e redirecionar para `/producao`; remover mocks não utilizados e simplificar a hierarquia de navegação. |

---

## 2. Diagnóstico Arquivo por Arquivo

### 2.1. Navegação e Layout Global
- `src/components/layout/sidebar.tsx`:
  - *Problema:* Menu vertical com 4 seções empilhadas; "Relatórios" fica invisível sem rolagem; "Rendimento" é redundante; itens secundários no rodapé disputam espaço com o perfil.
  - *Ação:* Reorganizar os grupos de navegação: (1) Operação Central [Visão Geral, Monitoramento CORE, Fornos, Lotes, Sensores], (2) Logística & Cadeia [Encomendas, Estoques, Transporte], (3) Gestão & Relatórios [Produção, Relatórios, Sustentabilidade], (4) Administração [Empresas, Usuários, Configurações]. Remover "Rendimento" da sidebar.
- `src/middleware.ts`:
  - *Problema:* Lista estrita de roles em minúsculo que pode bloquear operadores e gestores de acessar relatórios.
  - *Ação:* Normalizar a checagem de roles com fallback seguro.

### 2.2. Componentes Compartilhados do Design System
- `src/components/shared/modern-select.tsx` (NOVO):
  - Componente de seleção moderno, customizado, acessível, estilizado para o tema escuro industrial do CarvoTrack, com suporte a busca, ícones e estados visuais.
- `src/components/shared/view-toggle.tsx` (NOVO):
  - Botão de alternância entre visualização em Tabela e visualização em Grade/Cards.
- `src/components/shared/data-table.tsx` (NOVO/REFATORADO):
  - Tabela avançada de alta densidade para dados operacionais em grande escala.

### 2.3. Módulo Encomendas
- `src/app/(dashboard)/encomendas/page.tsx`:
  - *Problema:* Renderiza apenas cards individuais. Inviável para 50+ pedidos.
  - *Ação:* Implementar modo Tabela Avançada com ordenação por coluna (Código, Cliente, Produto, Volume, Valor Total, Prazo de Entrega, Status, Ações rápidas) e alternador Tabela/Cards.
- `src/app/(dashboard)/encomendas/novo/page.tsx`:
  - *Problema:* `<select>` nativo básico para tipo de carvão e clientes.
  - *Ação:* Substituir por `ModernSelect` estilizado.

### 2.4. Módulo Estoques
- `src/app/(dashboard)/estoques/page.tsx`:
  - *Problema:* Monólito de 1.083 linhas; 5 `<select>` nativos feios; falta modo tabela para grandes pátios e múltiplos silos.
  - *Ação:* Implementar visão em tabela consolidada de saldos, substituir todos os `<select>` nativos por `ModernSelect`, reorganizar modais.

### 2.5. Módulo Empresas e Multi-Tenancy
- `src/app/(dashboard)/empresas/page.tsx`:
  - *Problema:* Botões "Nova Empresa" e "Nova Planta" visíveis para qualquer cargo; sem proteção de tela.
  - *Ação:* Checar permissão `ADMIN`; exibir badge "Acesso Restrito ao Administrador Geral"; desabilitar/ocultar criação para operadores ou cargos operacionais.
- `src/actions/companies.ts`:
  - *Ação:* Proteger `createCompanyAction` e `deleteCompanyAction` com validação de permissão no backend.
- `src/lib/permissions.ts`:
  - *Ação:* Definir `manage_companies` exclusiva para `admin`.

### 2.6. Módulo Relatórios
- `src/app/(dashboard)/relatorios/page.tsx`:
  - *Problema:* Percepção de sumiço por layout; filtros com `<select>` nativos no agendamento e período.
  - *Ação:* Garantir visibilidade permanente na navegação; modernizar seletores; adicionar cards de atalho rápido para emissão em 1 clique.

### 2.7. Módulo Produção e Eliminação de Rendimento
- `src/app/(dashboard)/rendimento/page.tsx`:
  - *Ação:* Redirecionar para `/producao` e remover link duplicado da sidebar.

---

## 3. Roteiro Sequencial de Execução

1. **Fase 1 — Fundação de UI Moderna:**
   - Criar `src/components/shared/modern-select.tsx`.
   - Criar `src/components/shared/view-toggle.tsx`.
2. **Fase 2 — Reformulação da Sidebar & Visibilidade dos Relatórios:**
   - Reestruturar `src/components/layout/sidebar.tsx` com grupos otimizados.
   - Ajustar `src/middleware.ts`.
3. **Fase 3 — Segurança e Permissões Estritas em Empresas & Usuários:**
   - Atualizar `src/lib/permissions.ts`.
   - Atualizar `src/app/(dashboard)/empresas/page.tsx` e `src/actions/companies.ts`.
4. **Fase 4 — Reformulação de Encomendas (Tabela Avançada + Modern Select):**
   - Atualizar `src/app/(dashboard)/encomendas/page.tsx` com alternador Tabela/Cards e colunas ricas.
   - Atualizar `src/app/(dashboard)/encomendas/novo/page.tsx` com `ModernSelect`.
5. **Fase 5 — Reformulação de Estoques (Tabela de Saldos + Modern Select):**
   - Atualizar `src/app/(dashboard)/estoques/page.tsx` substituindo selects nativos e adicionando modo Tabela.
6. **Fase 6 — Limpeza de Descartáveis & Unificação de Rendimento:**
   - Redirecionar `/rendimento` para `/producao`.
   - Atualizar `relatorios/page.tsx` com seletores modernos.
7. **Fase 7 — Verificação e Homologação Final:**
   - Executar `npx tsc --noEmit`.
   - Executar `npm run build`.
