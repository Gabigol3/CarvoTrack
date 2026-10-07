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
2. **Client Singleton**: `src/lib/prisma.ts` inicializado globalmente para evitar conexões redundantes em Fast Refresh do Next.js.
3. **Variáveis de Ambiente**: `DATABASE_URL` configurada no `.env` e documentada em `.env.example`.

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
- **Integração do Banco de Dados PostgreSQL em Nuvem**:
  - Instalados `prisma@6.19.3` e `@prisma/client@6.19.3` para máxima estabilidade no Next.js.
  - Modelado e validado o [schema.prisma](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/prisma/schema.prisma) completo com todas as entidades industriais do CarvoTrack.
  - Criado singleton do Prisma em [src/lib/prisma.ts](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/src/lib/prisma.ts).
  - Configurados [.env](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/.env) e [.env.example](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/.env.example) para conexão com PostgreSQL em nuvem (Neon / Supabase).
  - Executados `prisma validate` e `prisma generate` com sucesso.
  - As 13 tabelas criadas com sucesso no banco de dados Neon na nuvem.
  - Conexão do Prisma testada e validada com sucesso via `@prisma/adapter-neon` trafegando por WebSockets na porta 443 (imune a bloqueios de firewall na porta 5432).

---

## 🔍 Próximos Passos & Verificações
- Ao iniciar qualquer nova tarefa, ler `AGENT_INSTRUCTIONS.md` obrigatoriamente.
- Integrar os formulários e listagens (ex: cadastro de fornos em `fornos/novo`, listagem de fornos, lotes e ciclos) com o banco de dados via Server Actions ou Route Handlers usando `prisma`.
- Ao concluir qualquer alteração, atualizar e reescrever `AGENT_INSTRUCTIONS.md`.
