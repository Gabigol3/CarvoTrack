---
name: code-review
description: Checklist e critérios de revisão de código para CarvoTrack, cobrindo arquitetura, performance, acessibilidade, responsividade e fidelidade visual.
---

# Code Review Skill — CarvoTrack

Antes de concluir qualquer tela ou módulo, execute esta verificação:

## Checklist de Aprovação

- [ ] **React & Next.js**: Uso correto de Server/Client components, sem vazamento de estado global desnecessário.
- [ ] **TypeScript**: Zero erros de tipo, sem uso de `any`, interfaces exportadas e tipagem estrita em props.
- [ ] **Design System & Tokens**: 100% das cores e espaçamentos derivam dos tokens do CarvoTrack.
- [ ] **Responsividade**: Testado em resoluções mobile (375px), tablet (768px), desktop (1280px) e ultrawide.
- [ ] **Anti-Poluição Visual**: Não há múltiplos glows concorrendo na tela. Máximo de 3 níveis de informação por card.
- [ ] **Acessibilidade**: Foco por teclado visível, contraste satisfatório e tags semânticas.
- [ ] **Performance**: Gráficos e animações leves, sem re-renderizações desnecessárias.
- [ ] **Zero Emojis**: Todos os ícones são Lucide React.
