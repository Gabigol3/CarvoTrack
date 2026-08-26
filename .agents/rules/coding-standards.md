# CarvoTrack — Padrões de Código e Engenharia

## 1. Organização de Arquivos e Componentes

- **Componentes Atômicos/UI**: `src/components/ui/` (shadcn adaptado com tokens de cor).
- **Componentes de Layout**: `src/components/layout/` (Sidebar, Header, MobileNav, Logo).
- **Componentes de Domínio**: `src/components/<modulo>/` (ex: `dashboard/`, `furnaces/`, `production/`).
- **Componentes Compartilhados**: `src/components/shared/` (MetricCard, StatusBadge, ProgressBar, EmptyState, LoadingState, ErrorState).
- **Hooks Customizados**: `src/hooks/use<Feature>.ts`.
- **Tipos TypeScript**: `src/types/index.ts` ou tipos centralizados por módulo.
- **Constantes**: `src/lib/constants.ts`.

## 2. Padrões de TypeScript

- Tipagem explícita em props de componentes, retornos de funções e handlers.
- Não utilizar `any` — usar `unknown`, generics ou tipos união bem definidos.
- Sempre exportar interfaces ou tipos nomeados com clareza (ex: `FurnaceStatus`, `ProductionRecord`, `MetricCardProps`).

## 3. Server Components vs Client Components

- Manter componentes como **Server Components** por padrão no Next.js App Router.
- Declarar `"use client"` estritamente em componentes que necessitam de:
  - Hooks de estado (`useState`, `useEffect`, `useReducer`, `useMemo`, `useCallback`)
  - Event listeners do DOM (`onClick`, `onChange`, `onKeyDown`)
  - Animações com `framer-motion`
  - Gráficos interativos com `recharts`
  - Navegação dinâmica (`usePathname`, `useRouter`, `useSearchParams`)

## 4. Estado e Tratamento de Falhas

Toda listagem e bloco de dados deve implementar e tratar os seguintes estados:
1. **Loading**: Shimmer/Skeleton discreto no tom `superficie-elevada`.
2. **Vazio (Empty)**: Mensagem contextual, ícone Lucide apropriado e ação recomendada.
3. **Erro (Error)**: Explicação direta do problema sem jargões técnicos, com botão de tentar novamente (`retry`).
4. **Offline**: Indicador sutil de desconexão no Header ou card afetado.
