# Memória e Instruções Contínuas do Agente (CarvoTrack)

> **ATENÇÃO AGENTE**: Você DEVE ler este arquivo antes de qualquer modificação no projeto e REESCREVÊ-LO ao final de cada alteração com o resumo do estado atual, decisões tomadas e regras ativas.

---

## 📌 Regras Globais e Imutáveis
1. **DADOS REAIS**: NÃO criar nem injetar dados fictícios/mockados desnecessariamente.
2. **BOTÕES SEMPRE FUNCIONAIS**: Não criar botões sem `onClick` ou sem funcionalidade completa vinculada.
3. **TEXTOS E ACENTUAÇÃO UTF-8**: Todo o código fonte e strings em português devem estar com codificação UTF-8 válida, sem caracteres corrompidos (`ç`, `ã`, `é`, `ó`, etc.).
4. **LOGOMARCA REAL**: Utilizar sempre a imagem real da logo (`/logo.png` em `public/logo.png`) para a identidade visual do sistema, tanto no estado recolhido quanto no expandido, evitando divs de texto substitutas.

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
   - O card de "Temp. Média Pirólise" foi removido de `OperationalRibbon`.
   - O ribbon agora organiza 3 indicadores chave em grade balanceada (`grid-cols-1 sm:grid-cols-3`): Carga em Operação, Rendimento Médio e Ciclo Médio Fornada.
2. **NÚCLEO ORBITAL LIMPO**:
   - O card avulso de "Produção Acumulada" está 100% removido.
   - O centro exibe a logomarca oficial cercada pelo sistema orbital de 6 indicadores.

---

## 📝 Histórico Recente de Alterações
- **Remoção do Card "Temp. Média Pirólise"**: O card de temperatura média de pirólise foi retirado de `operational-ribbon.tsx`, e a grade ajustada para 3 colunas proporcionais.
- **Remoção Definitiva do Card de Produção Acumulada**: O card avulso com o texto "Produção Acumulada" e o badge de operação foi 100% removido de `production-nucleus.tsx`.
- **Restauração da Logo Original (`/logo.png`)**: Imagem oficial restaurada na sidebar compacta e expandida.
- **Remoção dos botões manuais da Sidebar e Header**: Controle da sidebar 100% via hover.
- **Manutenção de Instruções Contínuas**: Arquivo `AGENT_INSTRUCTIONS.md` lido no início e atualizado ao término de cada tarefa.

---

## 🔍 Próximos Passos & Verificações
- Ao iniciar qualquer nova tarefa, ler `AGENT_INSTRUCTIONS.md` obrigatoriamente.
- Ao concluir, atualizar e reescrever `AGENT_INSTRUCTIONS.md`.
