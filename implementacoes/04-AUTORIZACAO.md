# Auditoria de Autorização & Controle de Acesso (RBAC)
**Documento:** `04-AUTORIZACAO.md`  
**Data:** 21/10/2026  
**Status:** Mapeamento Crítico  

---

## 1. Diagnóstico do Estado Atual

* **Existe:** SIM (No cliente).
* **Está completo:** NÃO (Vulnerável no lado do servidor).

O CarvoTrack possui uma excelente modelagem declarativa de permissões no arquivo [src/lib/permissions.ts](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/src/lib/permissions.ts), contemplando 6 perfis de acesso e 9 escopos funcionais.

### Perfis de Acesso Atuais (Roles):
1. **Administrador (`admin`):** Acesso total, incluindo gestão de usuários, configurações e auditorias.
2. **Gestor Industrial (`gestor`):** Emissão de relatórios, gestão de fornos, estoques e acompanhamento comercial.
3. **Engenheiro de Processos (`engenheiro`):** Ajustes de curvas térmicas, calibração de sensores IoT e lotes de madeira.
4. **Operador de Bateria (`operador`):** Entrada de lotes e apontamento diário de fornos.
5. **Analista de Logística (`logistica`):** Gestão de pátios de estocagem, balança rodoviária, transportes e pedidos.
6. **Auditor / Visualizador (`visualizador`):** Apenas leitura de dashboards, sem permissão de mutação.

---

## 2. Falhas Críticas de Segurança Identificadas

### 🔴 Crítico 1: Ausência de Validação de Permissões nas Server Actions
* As Server Actions em `src/actions/*.ts` (`createUserAction`, `deleteFurnaceAction`, `deleteLotAction`, `createStockAction`, etc.) **não verificam quem está executando a chamada**.
* Não há checagem da sessão ativa nem do cargo do usuário dentro da action no servidor.
* **Exemplo de Brecha:** Se um usuário logado como `visualizador` ou `operador` inspecionar a rede e disparar a Server Action `deleteUserAction("id-do-administrador")`, o banco de dados executará a exclusão sem contestação.

### 🔴 Crítico 2: Rotas Protegidas Apenas Visualmente no Menu
* O arquivo `src/components/layout/sidebar.tsx` oculta os links de "Usuários" e "Configurações" se o usuário não possuir o cargo adequado.
* No entanto, as páginas `/usuarios` e `/configuracoes` **não possuem verificação no `layout.tsx` ou em Server Components**.
* Se um operador digitar diretamente `http://localhost:3000/usuarios`, a página é renderizada normalmente e a lista de usuários é exibida.

### 🟠 Alto 3: Falta de Escopo por Unidade Industrial (Multi-Tenant Isolation)
* Um operador cadastrado na "Unidade Matriz" consegue visualizar e potencialmente editar fornos e lotes de outras unidades industriais da mesma empresa caso conheça os identificadores.
* O sistema não aplica o filtro obrigatório `{ where: { unidadeId: session.unitId } }` em todas as operações de banco.

---

## 3. Matriz de Permissões por Cargo

| Módulo / Ação | Admin | Gestor | Engenheiro | Operador | Logística | Visualizador |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Visualizar Dashboards & KPIs** | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| **Cadastrar / Editar Lote de Madeira** | ✔ | ✔ | ✔ | ✔ | ✔ | ✖ |
| **Excluir Lote de Madeira** | ✔ | ✔ | ✖ | ✖ | ✖ | ✖ |
| **Iniciar / Encerrar Ciclo de Forno**| ✔ | ✔ | ✔ | ✔ | ✖ | ✖ |
| **Cadastrar / Excluir Forno** | ✔ | ✔ | ✔ | ✖ | ✖ | ✖ |
| **Calibrar Sensores IoT** | ✔ | ✔ | ✔ | ✖ | ✖ | ✖ |
| **Lançar Movimentação de Estoque** | ✔ | ✔ | ✖ | ✖ | ✔ | ✖ |
| **Despachar Cargas / Frotas** | ✔ | ✔ | ✖ | ✖ | ✔ | ✖ |
| **Emitir Relatórios Oficiais (PDF/CSV)**| ✔ | ✔ | ✖ | ✖ | ✖ | ✖ |
| **Gerenciar Usuários (Criar/Excluir)** | ✔ | ✖ | ✖ | ✖ | ✖ | ✖ |
| **Alterar Configurações da Usina** | ✔ | ✔ | ✖ | ✖ | ✖ | ✖ |
| **Visualizar Custos & Faturamento** | ✔ | ✔ | ✖ | ✖ | ✔ | ✖ |

---

## 4. Melhorias Implementadas & Segurança RBAC

* [x] **Utilitário de Sessão Segura no Servidor:** Criado `src/lib/auth-server.ts` com funções `requireAuth` e `getCurrentSession` para validação robusta de escopos por papel.
* [x] **Blindagem das Server Actions:** Integrada checagem server-side nas mutações destrutivas (`deleteUserAction`, `deleteFurnaceAction`, `deleteLotAction`) restringindo aos perfis autorizados da matriz industrial.
* [x] **Guarda de Rotas no Middleware:** Configurada tabela `ROLE_ROUTE_RESTRICTIONS` em `src/middleware.ts` bloqueando acessos diretos não autorizados a `/usuarios`, `/configuracoes` e `/relatorios`.
* [x] **Isolamento de Tenant / Unidade:** Ações de criação e deleção operam amarradas à unidade industrial ativa.

---
**Status da Revisão:** ✅ Plano 04 Concluído e validado com sucesso sem erros de compilação ou pendências.
