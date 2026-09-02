# Memória e Instruções Contínuas do Agente (CarvoTrack)

> **ATENÇÃO AGENTE**: Você DEVE ler este arquivo antes de qualquer modificação no projeto e REESCREVÊ-LO ao final de cada alteração com o resumo do estado atual, decisões tomadas e regras ativas.

---

## 📌 Regras Globais e Imutáveis
1. **DADOS REAIS**: NÃO criar nem injetar dados fictícios/mockados desnecessariamente.
2. **BOTÕES SEMPRE FUNCIONAIS**: Não criar botões sem `onClick` ou sem funcionalidade completa vinculada.
3. **TEXTOS E ACENTUAÇÃO UTF-8**: Todo o código fonte e strings em português devem estar com codificação UTF-8 válida, sem caracteres corrompidos (`ç`, `ã`, `é`, `ó`, etc.).

---

## 🎨 Comportamento da Sidebar e Layout
1. **EXPANSÃO EXCLUSIVA POR HOVER**:
   - No desktop (`lg:`), a sidebar fica compacta por padrão (`80px`) exibindo apenas os ícones e a sigla "CT".
   - Ao passar o mouse (`onMouseEnter` e CSS `:hover`), ela se expande suavemente para `260px` (com `shadow-2xl`), revelando o logotipo completo "CARVOTRACK", títulos de seções, nomes das páginas e dados do usuário.
   - Ao retirar o mouse (`onMouseLeave`), a sidebar retorna automaticamente para `80px`.
   - **NÃO existem botões manuais de recolher/fixar** (nem na sidebar nem no cabeçalho/header ao lado da mensagem de boas-vindas).
   - O padding do dashboard fica fixo em `lg:pl-[80px]` para que a expansão sobreponha a tela sem empurrar o conteúdo principal.
2. **DOM ESTÁVEL**:
   - A sidebar desktop mantém a estrutura DOM estável (sem desmontar/remontar elementos em ternários de renderização), animando textos com transições de opacidade e largura em CSS/Tailwind (`group/sidebar`).
   - O Drawer Mobile continua funcional via botão hamburger no header em telas menores (`< lg`).

---

## 📝 Histórico Recente de Alterações
- **Remoção de botões manuais**: Removidos botões de fixar/recolher da sidebar e do `header.tsx` ao lado da saudação.
- **Refatoração da Sidebar para Hover Puro & Contínuo**: Implementada transição fluida baseada em CSS `group/sidebar` combinada com sincronização `isHovered` sem recriação destrutiva de nós do DOM.
- **Criação do `AGENT_INSTRUCTIONS.md`**: Estabelecido o arquivo de persistência de contexto e instruções obrigatórias entre turns.

---

## 🔍 Próximos Passos & Verificações
- Ao receber novas solicitações, ler este arquivo no início e reescrevê-lo ao final do fluxo.
- Garantir que qualquer nova funcionalidade mantenha a compatibilidade com a sidebar em modo hover.
