---
name: accessibility
description: Padrões de acessibilidade WCAG 2.1 AA para o CarvoTrack, incluindo contraste em dark mode, navegação por teclado, estados de foco e atributos ARIA.
---

# Accessibility Skill — CarvoTrack

## 1. Padrões Obrigatórios

1. **Contraste de Cores**:
   - Todo texto informativo deve manter contraste mínimo de 4.5:1 contra a superfície de fundo.
   - Textos de destaque (`#E8E3D9`) e acentos de status (`#849B62`, `#D99A45`, `#C86B32`) possuem contraste testado contra `#0D0C0A` e `#1B1915`.

2. **Navegação por Teclado**:
   - Todos os elementos interativos (`button`, `a`, `select`, `input`) devem possuir outline de foco visível com o token de anel (`ring-brasa` ou `outline-ring/50`).
   - Ordem lógica de tabulação (Tab order) em formulários e menus.

3. **Semântica e ARIA**:
   - Uso de tags semânticas (`<header>`, `<aside>`, `<main>`, `<nav>`, `<section>`).
   - Botões sem texto visível devem conter `aria-label` ou `<span className="sr-only">`.
   - Indicadores de pulso ("Ao vivo") devem ter status anunciado para leitores de tela.
