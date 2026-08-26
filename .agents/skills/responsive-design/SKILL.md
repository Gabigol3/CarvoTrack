---
name: responsive-design
description: Metodologia de design responsivo do CarvoTrack, cobrindo adaptação fluida de mobile pequeno até monitores ultrawide sem botões manuais de visualização.
---

# Responsive Design Skill — CarvoTrack

## 1. Regra de Responsividade Fluida

A responsividade deve ser automática e intrínseca via CSS Grid e Flexbox:
- **Proibido**: Criar botões de alternância manual de dispositivo ("Desktop", "Mobile", "Modo Foco").
- **Abordagem Mobile**: O mobile é uma experiência dedicada e planejada, e não apenas uma escala reduzida da tela desktop.

## 2. Breakpoints e Adaptações

- **Mobile (< 640px)**:
  - Sidebar oculta; navegação via barra inferior fixa (`MobileNav`) com 5 seções principais.
  - Header condensado com foco em identificação da unidade e status "Ao vivo".
  - Núcleo de Produção em escala reduzida (200px) com os 4 indicadores primários posicionados de forma legível.
  - Cards empilhados em coluna única.

- **Tablet (640px – 1023px)**:
  - Grid de 2 colunas para cards analíticos.
  - Drawer lateral sob demanda.

- **Desktop (≥ 1024px)**:
  - Sidebar fixa (260px) com navegação completa.
  - Núcleo de Produção completo (280px central + 6 cards orbitais simétricos).
  - Distribuição em 2 colunas equilibradas para os módulos de Fornos, Impacto, Histórico e Tempo Real.
