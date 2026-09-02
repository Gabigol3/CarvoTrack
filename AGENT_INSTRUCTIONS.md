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

## 📝 Histórico Recente de Alterações
- **Restauração da Logo Original (`/logo.png`)**: Substituído o placeholder de texto `<div>CT</div>` pela imagem real `logo.png` em `sidebar.tsx` (desktop compacto/expandido e mobile drawer).
- **Remoção dos botões manuais**: Eliminados os botões de recolher/fixar do header e da sidebar.
- **Transição de Hover Estável**: A sidebar expande ao passar o mouse e recolhe ao afastar de forma suave e sem piscar.
- **Manutenção de Instruções Contínuas**: Arquivo `AGENT_INSTRUCTIONS.md` lido no início e atualizado ao término de cada tarefa.

---

## 🔍 Próximos Passos & Verificações
- Ao iniciar qualquer nova tarefa, ler `AGENT_INSTRUCTIONS.md` obrigatoriamente.
- Ao concluir, atualizar e reescrever `AGENT_INSTRUCTIONS.md`.
