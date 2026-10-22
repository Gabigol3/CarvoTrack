# Auditoria Completa dos CRUDs do Sistema
**Documento:** `02-CRUDS.md`  
**Data:** 21/10/2026  
**Status:** Mapeamento Detalhado  

---

## 1. Matriz de Maturidade dos CRUDs

| Entidade | C (Create) | R (Read) | U (Update) | D (Delete) | Paginação | Busca | Filtros | Ordenação | Confirmação Exclusão | Soft Delete | Auditoria |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Empresas** | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ |
| **Unidades Fabris** | ✖ | 🟡 Parcial | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ |
| **Usuários** | ✔ | ✔ | ✔ | ✔ | ✖ | ✔ | ✔ | ✖ | ✔ | ✖ | ✖ |
| **Fornos** | ✔ | ✔ | ✔ | ✔ | ✖ | ✔ | ✔ | ✔ | ✔ | ✖ | ✖ |
| **Lotes de Madeira** | ✔ | ✔ | ✔ | ✔ | ✖ | ✔ | ✔ | ✖ | ✔ | ✖ | ✖ |
| **Sensores IoT** | ✔ | ✔ | ✔ | ✔ | ✖ | ✔ | ✔ | ✖ | ✔ | ✖ | ✖ |
| **Ciclos / Produção**| ✔ | ✔ | ✔ | ✖ | ✖ | ✔ | ✔ | ✖ | ✖ | ✖ | ✖ |
| **Estoques** | ✔ | ✔ | ✔ | ✔ | ✖ | ✔ | ✔ | ✖ | ✔ | ✖ | ✖ |
| **Transporte / Frota**| ✔ | ✔ | ✔ | ✔ | ✖ | ✔ | ✔ | ✖ | ✔ | ✖ | ✖ |
| **Pedidos / Encomendas**| ✔ | ✔ | ✔ | ✔ | ✖ | ✔ | ✔ | ✖ | ✔ | ✖ | ✖ |
| **Registros Emissões**| ✖ | 🟡 Parcial | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ |

---

## 2. Detalhamento por Entidade

### 2.1. Cadastro de Empresas & Unidades
* **Existe:** NÃO (Existe apenas suporte no banco e server action de carregamento de unidade padrão).
* **Está completo:** NÃO.
* **O que falta:**
  * ✖ Tela dedicada `/empresas` para cadastro de CNPJ, Razão Social e Nome Fantasia.
  * ✖ Tela dedicada `/unidades` para cadastro de plantas industriais, código de unidade e geolocalização.
  * ✖ Vínculo de usuários e fornos com múltiplas unidades.
  * ✖ Alternador global de Unidade ativa no cabeçalho do sistema.

### 2.2. Gestão de Fornos (`/fornos`)
* **Existe:** SIM.
* **Está completo:** PARCIAL (Faltam recursos operacionais avançados).
* **Situação das Operações:**
  * ✔ **CREATE:** Formulário com nome, código (`FOR-XX`), modelo, capacidade (kg) e localização.
  * ✔ **READ:** Listagem em cards e página detalhada de telemetria individual (`/fornos/[id]`).
  * ✔ **UPDATE:** Edição de dados cadastrais e parâmetros operacionais.
  * ✔ **DELETE:** Exclusão física no PostgreSQL com confirmação em modal.
  * ✖ **Paginação:** Inexistente. Se a usina tiver 60 fornos, todos serão renderizados de uma vez no DOM.
  * ✔ **Busca:** Filtro por nome ou código do forno.
  * ✔ **Filtros:** Filtro por status operacional (Livre, Secagem, Carbonização, Resfriamento, etc.).
  * ✔ **Ordenação:** Ordenação por temperatura, código ou progresso.
  * ✔ **Confirmação de Exclusão:** Modal com alerta e botão de confirmação.
  * ✖ **Soft Delete:** A ação executa `prisma.forno.delete()`. Se o forno tiver medições históricas atreladas, causará erro de integridade referencial ou apagará dados históricos via CASCADE. Deve ser migrado para `deletadoEm = new Date()`.
  * ✖ **Auditoria:** Não registra qual usuário excluiu ou alterou o forno.

### 2.3. Lotes de Madeira (`/lotes`)
* **Existe:** SIM.
* **Está completo:** PARCIAL.
* **Situação das Operações:**
  * ✔ **CREATE:** Modal de entrada de lote (código, espécie, fornecedor, volume m³, peso inicial kg, teor de umidade %).
  * ✔ **READ:** Tabela com métricas de volume e cálculo de rendimento estimado.
  * ✔ **UPDATE:** Edição de dados cadastrais e encerramento de lote.
  * ✔ **DELETE:** Exclusão no banco com modal de confirmação.
  * ✖ **Paginação:** Inexistente.
  * ✔ **Busca:** Pesquisa textual por código, fornecedor ou espécie florestal.
  * ✔ **Filtros:** Filtro por status (Disponível, Em Carbonização, Finalizado).
  * ✖ **Ordenação:** Tabela não permite ordenação clicando no cabeçalho das colunas (Data, Peso, Volume).
  * ✖ **Soft Delete:** Exclusão é física no PostgreSQL (`prisma.loteMadeira.delete()`).
  * ✖ **Auditoria:** Falta registrar o operador que deu entrada física na matéria-prima no pátio.

### 2.4. Sensores IoT (`/sensores`)
* **Existe:** SIM.
* **Está completo:** PARCIAL.
* **Situação das Operações:**
  * ✔ **CREATE:** Cadastro de sensor com código, tipo (termopar, pressão, gás), número de série e forno vinculado.
  * ✔ **READ:** Listagem de sensores com status de conexão e última leitura térmica.
  * ✔ **UPDATE:** Alteração de forno vinculado e status de calibração.
  * ✔ **DELETE:** Exclusão com confirmação.
  * ✖ **Paginação:** Inexistente.
  * ✖ **Histórico Temporal:** As medições térmicas (`medicoes_sensores`) não possuem tela de auditoria para exportar leituras brutas de telemetria por minuto.

### 2.5. Usuários (`/usuarios`)
* **Existe:** SIM.
* **Está completo:** SIM (Módulo mais maduro).
* **Situação das Operações:**
  * ✔ **CREATE:** Cadastro com nome, e-mail, senha criptografada em SHA-256, cargo e unidade.
  * ✔ **READ:** Tabela com busca, filtros de cargo e detalhes de permissões RBAC.
  * ✔ **UPDATE:** Edição completa de cargo, dados pessoais, escala de trabalho e contato.
  * ✔ **DELETE:** Exclusão com confirmação e regra de segurança que impede a exclusão do último Administrador.
  * ✖ **Paginação:** Falta paginação para empresas com mais de 50 colaboradores.
  * ✖ **Alteração / Reset de Senha:** Falta fluxo seguro de envio de link de recuperação de senha por e-mail.

### 2.6. Estoque & Inventário (`/estoques`)
* **Existe:** SIM.
* **Está completo:** PARCIAL.
* **Situação das Operações:**
  * ✔ **CREATE:** Adição de novo produto/silo e registro de movimentação (entrada/saída).
  * ✔ **READ:** Tabela de saldos em kg e histórico de movimentações.
  * ✔ **UPDATE:** Atualização de saldo e capacidade máxima.
  * ✔ **DELETE:** Exclusão de itens de estoque no PostgreSQL.
  * ✖ **Paginação:** Inexistente.
  * ✖ **Tratamento de Perdas:** Falta funcionalidade para apontar perdas de estoque por umidade ou quebra mecânica (finos de peneira).

### 2.7. Transporte & Frotas (`/transporte`)
* **Existe:** SIM.
* **Está completo:** PARCIAL.
* **Situação das Operações:**
  * ✔ **CREATE:** Lançamento de viagem com motorista, placa do caminhão e código de rastreio CTE.
  * ✔ **READ:** Tabela com status da rota e mapa de geolocalização.
  * ✔ **UPDATE:** Atualização manual de status (pendente -> em trânsito -> entregue).
  * ✔ **DELETE:** Exclusão de viagem.
  * ✖ **Conexão com Balança Rodoviária:** Falta captura de pesagem de entrada (tara) e pesagem de saída (peso bruto).

---

## 3. Principais Problemas Encontrados nos CRUDs

1. **Exclusões Físicas ao invés de Lógicas (Soft Delete):**  
   Quase todas as Server Actions executam `prisma.<model>.delete()` direto no PostgreSQL. Em ambientes industriais regulados (auditoria florestal FSC e órgãos ambientais como IBAMA/IEF), a exclusão de lotes de madeira ou fornos deve obrigatoriamente ser lógica (`deletadoEm = new Date()`), preservando o histórico para rastreabilidade de cadeia de custódia.
2. **Ausência Geral de Paginação no Servidor:**  
   Todas as listagens trazem `findMany()` sem `take` e `skip`. Quando a base atingir centenas de lotes e milhares de medições de sensores, as consultas ficarão lentas e o consumo de memória no navegador aumentará exponencialmente.
3. **Falta de Feedback Granular de Validação de Campos:**  
   Alguns formulários mostram apenas mensagem de erro genérica ("Erro ao cadastrar") sem apontar qual campo específico (ex: formato de CNPJ, peso negativo ou código duplicado) causou a rejeição no backend.

---

## 4. Recomendações e Melhorias Implementadas

* [x] **Implementar Soft Delete Universal:** Adicionado filtro padrão `where: { deletadoEm: null }` e atualizadas todas as Server Actions de deleção (`deleteFurnaceAction`, `deleteLotAction`, `deleteUserAction`, `deleteStockAction`, `deleteTransportAction`) para soft delete preenchendo `deletadoEm = new Date()`.
* [x] **Criar Componente de Paginação Padronizado:** Implementado o componente `<ServerPagination />` completo em `src/components/shared/pagination.tsx` com navegação rápida, controle de itens por página e exibição de contagem.
* [x] **Integrar Paginação nas Telas Principais:** Aplicada paginação responsiva com seletores de página em Fornos, Lotes, Usuários, Estoques (movimentações) e Frotas/Transporte.
* [x] **Habilitar Ordenação nas Tabelas e Grids:** Implementada barra de ordenação dinâmica por múltiplos campos (Data, Peso, Volume, Código) com alternador Ascendente/Descendente.

---
**Status da Revisão:** ✅ Plano 02 Concluído e validado com sucesso sem erros de compilação ou pendências.
