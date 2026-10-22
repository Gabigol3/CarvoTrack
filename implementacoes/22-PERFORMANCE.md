# Auditoria de Performance & Otimização do Frontend
**Documento:** `22-PERFORMANCE.md`  
**Data:** 21/10/2026  
**Status:** Mapeamento de Otimização  

---

## 1. Diagnóstico do Estado Atual

* **Framework:** Next.js 16.3.1 (App Router) + React 19 + Turbopack.
* **Avaliação Geral de Performance:** 60% (Interface responsiva no carregamento inicial, mas com dependências pesadas e abuso da diretiva `"use client"`).

---

## 2. Gargalos Identificados na Auditoria

### 1. Uso Excessivo de `"use client"` em Páginas Inteiras
Quase todas as páginas (`/fornos`, `/lotes`, `/rendimento`, `/sustentabilidade`, `/estoques`, `/transporte`, `/usuarios`, `/relatorios`, `/configuracoes`, `/monitoramento`) foram declaradas integralmente como `"use client"`.
* **Problema:** Ao marcar a página inteira como Client Component, o Next.js envia todo o código React, ícones do Lucide, lógica de filtros e formatação de dados para o bundle baixado pelo navegador.
* **Impacto:** Tempo de Carregamento Interativo (TTI - Time to Interactive) elevado em redes 3G/4G rurais, comuns em carvoarias e fazendas de eucalipto no interior de MG/SP/BA.
* **Solução:** Converter a casca das páginas para **Server Components (RSC)**, deixando apenas os modais interativos e seletores com `"use client"`.

### 2. Carregamento de Bibliotecas Pesadas sem `dynamic()` (Lazy Loading)
* **Leaflet / React-Leaflet:** Biblioteca de mapas utilizada na página de transporte (`/transporte`). Como o Leaflet depende do objeto `window`, se não for importado via `next/dynamic({ ssr: false })`, ele quebra o SSR e adiciona mais de 150 KB de JavaScript no bundle principal.
* **Recharts:** Biblioteca de gráficos presente no dashboard, rendimento e fornos. Adiciona peso expressivo ao bundle se importada de forma estática sem divisão de código (code-splitting).
* **ExcelJS & jsPDF:** Bibliotecas de compilação de documentos que ultrapassam 800 KB juntas. Devem ser importadas dinamicamente apenas quando o operador clicar no botão "Exportar".

### 3. Falta de Paginação Virtualizada (Virtual Scrolling)
Nas páginas de Lotes e Usuários, se a base atingir 500 itens, o React renderizará 500 nós DOM simultâneos com animações do Framer Motion:
* **Problema:** Queda drástica de taxa de quadros (FPS) para menos de 20 FPS durante a rolagem de tela em smartphones e tablets industriais modestos.
* **Solução:** Implementar `@tanstack/react-virtual` para renderizar apenas as linhas da tabela que estão visíveis na janela do usuário.

### 4. Re-renderizações em Cascata no `DataContext`
O arquivo `src/contexts/data-context.tsx` centraliza todos os arrays (`furnaces`, `lots`, `orders`, `sensors`, `history`) em um único estado monolítico.
* Quando um sensor de temperatura altera 1°C, a função `updateFurnace()` atualiza o array de fornos.
* Todos os componentes que consom `useData()` (mesmo aqueles que só usam `orders` ou `lots`) sofrem re-renderização completa no React.

---

## 3. Métricas Core Web Vitals Estimadas (Ambiente Industrial)

| Métrica | Meta Recomendada | Estimativa Atual | Ação Necessária |
| :--- | :---: | :---: | :--- |
| **LCP (Largest Contentful Paint)** | `< 2.5s` | ~3.8s em 4G rural | Adicionar Server Components nas páginas |
| **FID / INP (Interaction to Next Paint)**| `< 200ms` | ~280ms em celulares | Desacoplar listeners do `DataContext` |
| **CLS (Cumulative Layout Shift)** | `< 0.1` | 0.05 (Excelente) | Manter containers com altura reservada |
| **TBT (Total Blocking Time)** | `< 200ms` | ~450ms no carregamento | Dynamic import de Recharts e jsPDF |

---

## 4. Plano de Otimização e Práticas Recomendadas

### A. Dynamic Imports de Bibliotecas Pesadas
Substituir importações diretas por carregamento sob demanda:
```tsx
import dynamic from "next/dynamic";

const MapComponent = dynamic(() => import("@/components/transporte/fleet-map"), {
  ssr: false,
  loading: () => <div className="h-96 w-full animate-pulse bg-superficie rounded-xl" />,
});

// Para exportação de relatórios:
const handleExportPDF = async () => {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;
  // gerar relatório...
};
```

### B. Divisão de Contextos (Context Splitting)
Subdividir o `data-context.tsx` em contextos especializados menores:
1. `FurnacesContext` (Apenas baterias e telemetria térmica em tempo real).
2. `LotsContext` (Matéria-prima florestal e lenha).
3. `LogisticsContext` (Estoques, balança e transportes).
Isso isola as frequentes atualizações de temperatura da telemetria, impedindo que telas de estoque ou relatórios re-renderizem desnecessariamente.

### C. Habilitar Caching e Revalidação no Next.js (ISR)
Para dados que mudam com menor frequência (como listagem de espécies de madeira, unidades e configurações gerais da empresa), utilizar cache de Server Action ou tags de revalidação:
```ts
export const revalidate = 60; // Revalidação a cada 60 segundos
```
