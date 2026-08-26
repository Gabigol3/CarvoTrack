# 🔥 CarvoTrack

**Plataforma industrial premium de monitoramento e gestão de produção de carvão vegetal.**

[![Next.js](https://img.shields.io/badge/Next.js-16.3-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwind-css)](https://tailwindcss.com/)

---

## Sobre

O CarvoTrack é um sistema web completo para monitoramento, gestão e análise da produção de carvão vegetal. Projetado para operações reais de carvoarias, oferece controle integrado de fornos, lotes de madeira, estoque, encomendas, transporte, indicadores ambientais e monitoramento em tempo real.

### Características

- **Interface industrial premium** — Design dark mode com identidade visual baseada em carvão, madeira e brasa
- **Monitoramento em tempo real** — Acompanhamento de fornos, temperaturas e processos de carbonização
- **Gestão completa** — Produção, lotes, estoque, encomendas, transporte e logística
- **Indicadores ambientais** — Cálculos de CO₂ reduzido com metodologia documentada
- **Responsividade automática** — Desktop, tablet e mobile sem botões de alternância
- **Controle de acesso** — Permissões por função (admin, gestor, operador, logística)

## Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 16.3 (App Router) |
| UI | React 19 + TypeScript |
| Estilos | Tailwind CSS 4 + shadcn/ui |
| Ícones | Lucide React |
| Gráficos | Recharts |
| Animações | Framer Motion |
| Fontes | Inter (Google Fonts) |

## Início Rápido

```bash
# Instalar dependências
npm install

# Executar em desenvolvimento
npm run dev

# Build de produção
npm run build
```

Acesse [http://localhost:3000](http://localhost:3000).

## Estrutura do Projeto

```
src/
├── app/                    # Rotas (Next.js App Router)
│   ├── (auth)/             # Páginas de autenticação
│   └── (dashboard)/        # Páginas protegidas
├── components/
│   ├── ui/                 # Componentes primitivos (button, input, modal)
│   ├── shared/             # Componentes reutilizáveis de negócio
│   ├── layout/             # Sidebar, header, navigation
│   ├── dashboard/          # Componentes da visão geral
│   ├── production/         # Componentes de produção
│   ├── furnaces/           # Componentes de fornos
│   └── ...                 # Módulos por domínio
├── contexts/               # React contexts (auth, etc.)
├── hooks/                  # Custom hooks
├── types/                  # TypeScript interfaces/types
├── data/                   # Mock data para desenvolvimento
└── lib/                    # Utilitários e constantes
```

## Licença

Projeto privado — Todos os direitos reservados.
