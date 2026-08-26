# CarvoTrack — Arquitetura do Projeto

## 1. Stack Tecnológica Obrigatória

### Frontend
- **Linguagem**: TypeScript (modo estrito, zero `any`)
- **Framework**: Next.js 15+ (App Router)
- **Base de UI**: React 19
- **Estilização**: Tailwind CSS v4 com tokens da marca
- **Componentes**: shadcn/ui customizado
- **Ícones**: Exclusivamente `lucide-react` (proibido emojis)
- **Gráficos**: `recharts`
- **Animações**: `framer-motion` (com extrema moderação)

### Backend (Arquitetura Alvo)
- **Linguagem**: Node.js + TypeScript
- **Framework**: NestJS (arquitetura modular, DTOs, pipes, guards, interceptors)
- **Banco de Dados**: PostgreSQL
- **ORM**: Prisma
- **Tempo Real**: WebSockets / Socket.IO ou SSE para eventos de alta frequência (temperatura, status de fornos)

---

## 2. Proibições Absolutas

- ❌ JavaScript puro em código de aplicação
- ❌ jQuery, Bootstrap, Material UI, Styled Components
- ❌ Estilos inline (`style={{...}}`)
- ❌ Ícones em Emoji (🔥, 🌱, 📊, ⚙️, etc.)
- ❌ Componentes duplicados ou monolíticos gigantes (> 250 linhas)
- ❌ Cores arbitrárias fora dos tokens definidos
- ❌ Espaçamentos arbitrários fora do sistema de grade
- ❌ Efeitos neon, partículas flutuantes, gradientes excessivos
- ❌ Botões desnecessários de troca de modo (Desktop/Mobile/Modo Foco) — a responsividade deve ser 100% fluida e automática.

---

## 3. Princípios Fundamentais de UI/UX

1. **Software Industrial Premium**: O produto deve transparecer robustez, sobriedade, precisão e clareza operacional de fábrica de ponta.
2. **Hierarquia e Espaço Negativo**: Priorizar respiro visual sobre densidade bruta de dados.
3. **Regra de Utilidade**: Antes de criar qualquer componente, pergunte: *"Qual problema do operador/gestor esse componente resolve?"* Se não houver clareza, não crie.
4. **Resumo Operacional na Home**: A Visão Geral responde em 5 segundos:
   - Quanto foi produzido?
   - Quantos fornos estão ativos?
   - Qual o rendimento médio?
   - Quanto CO₂ foi reduzido?
   - Quantos lotes ativos?
   - Existe algum alerta?
5. **Uma Tela por Vez**: Desenvolver, revisar, testar responsividade e acessibilidade de cada tela antes de iniciar a próxima.
