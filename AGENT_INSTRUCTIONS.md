# Memória e Instruções Contínuas do Agente (CarvoTrack)

> **ATENÇÃO AGENTE**: Você DEVE ler este arquivo antes de qualquer modificação no projeto e REESCREVÊ-LO ao final de cada alteração com o resumo do estado atual, decisões tomadas e regras ativas.

---
  
## 📌 Regras Globais e Imutáveis
1. **DADOS REAIS**: NÃO criar nem injetar dados fictícios/mockados desnecessariamente.
2. **BOTÕES SEMPRE FUNCIONAIS**: Não criar botões sem `onClick` ou sem funcionalidade completa vinculada.
3. **TEXTOS E ACENTUAÇÃO UTF-8**: Todo o código fonte e strings em português devem estar com codificação UTF-8 válida, sem caracteres corrompidos (`ç`, `ã`, `é`, `ó`, etc.). 
4. **LOGOMARCA REAL**: Utilizar sempre a imagem real da logo (`/logo.png` em `public/logo.png`) para a identidade visual do sistema, tanto no estado recolhido quanto no expandido, evitando divs de texto substitutas.
5. **BANCO DE DADOS E PRISMA**: O projeto utiliza PostgreSQL na nuvem (Neon/Supabase) gerenciado via Prisma ORM v6 (`prisma/schema.prisma`). O client singleton reside em `src/lib/prisma.ts`.

---

## 🗄️ Arquitetura de Banco de Dados (PostgreSQL + Prisma 100% PT-BR)
1. **Schema Centralizado**: `prisma/schema.prisma` mapeia as entidades industriais em português:
   - `Empresa` & `Unidade`: Empresas e unidades industriais fabris (carvoarias).
   - `Usuario`: Operadores, engenheiros e gestores com controle de acesso (`PapelUsuario`).
   - `Forno`, `Sensor`, `MedicaoSensor`, `EventoForno`: Monitoramento de fornos e telemetria de pirólise/temperatura.
   - `LoteMadeira`: Lotes florestais de entrada com controle de volume, peso e umidade.
   - `CicloProducao`: Ciclos de produção (fornadas de carbonização) e suas etapas (secagem, carbonização, resfriamento, finalizado).
   - `Estoque`: Estoques de madeira, carvão e briquetes.
   - `Pedido` & `Transporte`: Pedidos comerciais e logística com rastreamento.
   - `RegistroEmissao`: Balanço de carbono e conformidade ambiental ESG.
2. **Client Singleton**: `src/lib/prisma.ts` configurado com `PrismaNeon` sobre WebSockets (porta 443), permitindo comunicação mesmo sob bloqueios de rede na porta 5432.
3. **Server Actions Integradas (`src/actions/`)**:
   - `unit.ts`: Inicialização da unidade industrial padrão (`getOrCreateDefaultUnit`).
   - `furnaces.ts`: `getFurnacesAction`, `createFurnaceAction`, `updateFurnaceAction`, `deleteFurnaceAction`.
   - `lots.ts`: `getLotsAction`, `createLotAction`, `updateLotAction`, `deleteLotAction`.
   - `sensors.ts`: `getSensorsAction`, `createSensorAction`, `updateSensorAction`, `deleteSensorAction`.
   - `orders.ts`: `getOrdersAction`, `createOrderAction`, `updateOrderAction`, `deleteOrderAction`.
   - `sync.ts`: `loadInitialDataAction` para hidratação em lote no carregamento inicial.
4. **Contexto Reativo Integrado (`src/contexts/data-context.tsx`)**:
   - `DataProvider` carrega os dados reais do PostgreSQL Neon na montagem.
   - Todas as mutações (`addFurnace`, `updateFurnace`, `deleteFurnace`, `addLot`, `addSensor`, `addOrder`, etc.) persistem diretamente no PostgreSQL com atualização otimista na interface.

---

## 🎨 Comportamento da Sidebar e Layout
1. **EXPANSÃO EXCLUSIVA POR HOVER**:
   - No desktop (`lg:`), a sidebar fica compacta por padrão (`80px`), exibindo apenas os ícones e a **imagem real da Logo** (`/logo.png`).
   - Ao passar o mouse (`onMouseEnter` e CSS `:hover`), ela se expande suavemente para `260px` (com `shadow-2xl`), revelando o nome completo "CARVOTRACK", títulos de seções, nomes das páginas e dados do usuário.
   - Ao retirar o mouse (`onMouseLeave`), a sidebar retorna automaticamente para `80px` ficando apenas os ícones e a imagem da logo.
   - **SEM botões manuais de recolher/fixar**: O controle é puramente por hover no desktop.
   - O padding do dashboard fica fixo em `lg:pl-[80px]` para que a expansão sobreponha a tela com transição limpa.
2. **DOM ESTÁVEL**:
   - A sidebar desktop mantém a estrutura DOM estável sem desmontar componentes em ternários, animando textos com classes Tailwind e transições CSS de opacidade/largura.
   - Drawer Mobile abre via botão hamburger no header em telas menores (`< lg`).

---

## 🚀 Layout da Página Inicial (Visão Geral)
1. **RIBBON OPERACIONAL (3 KPIs)**:
   - Organiza 3 indicadores chave em grade balanceada (`grid-cols-1 sm:grid-cols-3`): Carga em Operação, Rendimento Médio e Ciclo Médio Fornada.
2. **NÚCLEO ORBITAL LIMPO**:
   - Centro exibe a logomarca oficial cercada pelo sistema orbital de 6 indicadores.

---

## 📝 Histórico Recente de Alterações
- **Integração Completa Telas ↔ PostgreSQL Neon**:
  - Criadas Server Actions modulares em `src/actions/` para Fornos, Lotes, Sensores, Encomendas, Sincronização e Usuários (`src/actions/users.ts`).
  - Conectado o [data-context.tsx](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/src/contexts/data-context.tsx) e [auth-context.tsx](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/src/contexts/auth-context.tsx) diretamente às Server Actions do banco de dados na nuvem.
  - **Eliminação Total de Dados Fictícios de Usuários**: Removido o mock "Marcos Vinícius" de [auth-context.tsx](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/src/contexts/auth-context.tsx). O usuário inicial `Gabri` agora possui exatamente o UUID real persistido no Neon (`0f68e741-bb44-4b5f-913f-428943ea1f9a`) e a unidade `a532c4d0-cee9-4989-bac0-1afa6c558a5f`.
  - **Correção no Fluxo de Cadastro e Login**: Corrigida a função `login` (que gerava usuários mock locais ao não encontrar o e-mail) para autenticar somente usuários reais do PostgreSQL. A função `register` e o painel de cadastro ([cadastro/page.tsx](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/src/app/(auth)/cadastro/page.tsx)) agora salvam estritamente no banco de dados via `createUserAction`.
  - Teste de integração de ponta a ponta executado com sucesso: criação de usuário com hash de senha via `createUserAction`, leitura via `getUsersAction` e verificação no Neon.
- **Limpeza de Colunas Obsoletas no Banco**:
  - Removidas as colunas `latitude` e `longitude` (Double Precision) das tabelas `fornos` e `unidades` diretamente no Neon via `ALTER TABLE ... DROP COLUMN`.
  - Atualizados [prisma/schema.prisma](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/prisma/schema.prisma), [prisma/initial_migration.sql](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/prisma/initial_migration.sql), [src/types/furnace.ts](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/src/types/furnace.ts), [src/actions/furnaces.ts](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/src/actions/furnaces.ts) e [src/actions/unit.ts](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/src/actions/unit.ts).
  - Tipagem estrita de Enums do Prisma via `$Enums` e checagem de tipos `npx tsc --noEmit` zerado (0 erros).

---

## 🔍 Próximos Passos & Verificações
- Ao iniciar qualquer nova tarefa, ler `AGENT_INSTRUCTIONS.md` obrigatoriamente.
- Para inserir usuários via SQL no console Neon, atentar para o nome da tabela no plural (`usuarios`) e suas colunas reais (`id`, `unidade_id`, `nome`, `email`, `papel`, etc.).
- Ao concluir qualquer alteração, atualizar e reescrever `AGENT_INSTRUCTIONS.md`.
