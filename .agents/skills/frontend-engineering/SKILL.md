---
name: frontend-engineering
description: Práticas de engenharia frontend para CarvoTrack com TypeScript, Next.js App Router, React 19, modularização de componentes e separação de camadas.
---

# Frontend Engineering Skill

Esta skill define a metodologia de construção de código frontend no CarvoTrack.

## Diretrizes de Implementação

1. **Separação Rígida de Responsabilidades**:
   - Componentes visuais não devem conter chamadas diretas de rede ou mutações de dados brutas.
   - Isole a lógica de negócios em hooks personalizados (`src/hooks/`).
   - Mantenha mapeamentos de status, formatos e cores em `src/lib/constants.ts` ou arquivos de utilitários `src/lib/utils.ts`.

2. **Evite Monólitos**:
   - Arquivos não devem ultrapassar 250 linhas. Se crescerem além disso, desmembre em subcomponentes atômicos dentro do diretório do módulo.
   - Crie componentes focados em uma única responsabilidade.

3. **Tipagem e Modelos**:
   - Crie contratos claros em `src/types/` para cada entidade (Fornos, Lotes, Produção, Pedidos, Medições).
   - Use união de tipos literais para status finitos (ex: `type FurnaceStatus = 'active' | 'cooling' | 'stopped' | 'alert' | 'offline'`).
