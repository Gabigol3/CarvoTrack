# CarvoTrack — Design System & Tokens Visuais

## 1. Paleta de Cores Oficial

Toda a interface deve derivar exclusivamente destes tokens:

| Token | Hex | Aplicação |
|---|---|---|
| `carvao-profundo` | `#0D0C0A` | Fundo principal da aplicação |
| `carvao` | `#141310` | Sidebar, cabeçalho e superfícies base |
| `superficie` | `#1B1915` | Cards, modais, contêineres de dados |
| `superficie-elevada` | `#242019` | Hover states, dropdowns, popovers |
| `madeira` | `#30251C` | Bordas, divisores, linhas de grade |
| `madeira-clara` | `#6B4930` | Bordas de foco/ativas, acentos neutros |
| `brasa` | `#C86B32` | Destaque primário (ação, navegação ativa, calor) |
| `ambar` | `#D99A45` | Destaque secundário, resfriamento, avisos |
| `verde-musgo` | `#667A4A` | Sustentabilidade, gráficos ambientais |
| `verde-ambiental` | `#849B62` | Indicadores de conformidade e status positivo |
| `texto` | `#E8E3D9` | Texto de leitura principal, números de destaque |
| `texto-secundario` | `#918B82` | Rótulos, descrições, metadados |

## 2. Tipografia

- **Família Principal**: `Inter` (sans-serif)
- **Hierarquia de Peso**:
  - Números/Métricas: `font-bold` (700) ou `font-semibold` (600)
  - Rótulos/Categorias: `font-medium` (500), `uppercase`, `tracking-wider` ou `tracking-[0.08em]`, texto menor (`text-xs` ou `text-[10px]`)
  - Corpo de texto: `font-normal` (400) ou `font-medium` (500)
- **Regra**: No máximo 2 pesos visuais distintos por card para eliminar ruído.

## 3. Cards e Superfícies

- **Borda**: Sempre `border border-madeira/50` (1px sutil).
- **Raio de Borda**: 16px a 20px (`rounded-2xl`).
- **Glow/Brilho**: Proibido em cards padrão. Reservado estritamente ao elemento central da Home e ao pulso "Ao vivo".
- **Limite de Informação**: Cada card exibe no máximo **1 rótulo + 1 valor principal + 1 variação/status**. Nunca empilhe mais de 3 níveis em um mesmo bloco.
