# CarvoTrack — Recomendações de Interface e Experiência do Usuário (UI/UX)
**Documento 06 — Diretrizes Arquiteturais de Design System, Componentes Modernos e Ergonomia Industrial**  
**Data:** 28 de Outubro de 2026  
**Status:** Proposta Arquitetural (Sem Implementação)  
**Auditoria de Arquitetura:** Antigravity Architecture Team

---

## 1. Filosofia de Design: *Industrial Precision Cockpit*

O CarvoTrack atende a um ecossistema operacional exigente: desde engenheiros na sala de controle monitorando curvas térmicas em monitores ultrawide ou TVs de 55", até operadores de pátio e balança utilizando tablets sob luz solar direta.

A interface deve transmitir **modernidade, clareza, alta produtividade e zero poluição visual**, superando interfaces industriais legadas (cinzentas e tabulares estáticas).

### Princípios Norteadores:
1. **Densidade de Informação Inteligente:** Nem espaço vazio desperdiçado, nem sobrecarga cognitiva. Uso de tipografia monoespaçada tabular para valores numéricos e agrupamento por proximidade de gestalt.
2. **Prevenção Ativa de Erro Humano:** Ações operacionais críticas (abafar forno, cancelar viagem, alterar calibração) devem exigir confirmações em duas etapas com indicação clara do impacto.
3. **Feedback Instantâneo de Estado:** Todo elemento interativo deve possuir estados claros: repouso (*default*), foco acessível (*focus-visible*), sobreposição (*hover*), clique (*active*), processando (*loading com skeleton ou spinner dedicado*) e desabilitado (*disabled*).

---

## 2. Catálogo de Componentes Modernos Recomendados

Para superar seletores nativos rudimentares (`<select>`) e formulários longos e cansativos, recomenda-se a adoção dos seguintes componentes arquiteturais reutilizáveis:

### 2.1. Combobox Inteligente & Select Pesquisável com Virtualização
- **Problema Atual:** Em unidades com centenas de lotes de madeira cadastrados ou dezenas de fornos, os `<select>` nativos geram listas gigantescas, sem busca textual e com renderização custosa.
- **Solução Recomendada:**
  - Componente `SearchableCombobox<T>` baseado em Radix UI Popover + Command Menu (estilo `cmdk`).
  - **Filtro Fuzzy em Tempo Real:** Permite pesquisar por código do lote (`LOT-2026`), espécie (`urograndis`) ou fornecedor.
  - **Virtualização de Lista:** Renderiza apenas os itens visíveis no viewport (via `@tanstack/react-virtual`), suportando 5.000+ registros com 60 FPS estáveis.
  - **Grupo de Itens com Badges:** Apresenta visualmente o status ao lado do nome (ex: `LOT-042 [18.5% Umidade - Apto]`).

### 2.2. Autocomplete com Debounce e Busca Assíncrona
- **Aplicação:** Campo de Placa de Veículo, Motorista e Documento Florestal no módulo de Logística/Transporte.
- **Comportamento:**
  - Disparo de busca a partir de 3 caracteres digitados, com *debounce* de 300ms para evitar chamadas excessivas ao backend.
  - Exibição de histórico recente (*Recent Searches*) para agilizar pesagens de frotas cativas da empresa.
  - Criação rápida em linha (*Inline Creation*): Se o motorista ou transportadora não existir, botão instantâneo "Cadastrar Novo Motorista" embutido no dropdown.

### 2.3. Enterprise Data Tables (Tabelas Avançadas)
- **Problema Atual:** As tabelas existentes em `fornos/page.tsx` e `estoques/page.tsx` sofrem com rolagem horizontal descontrolada em telas menores e não possuem filtros combinados.
- **Padrão Recomendado:** Componente `DataTable<TData>` construído sobre `@tanstack/react-table`:
  - **Colunas Congeladas (Sticky Headers & Columns):** A primeira coluna (Tag/Identificador) e a última coluna (Ações) permanecem visíveis durante o scroll horizontal em resoluções menores.
  - **Ordenação Multi-Coluna:** Clique no cabeçalho para ordenar por temperatura, tempo de queima ou rendimento.
  - **Filtros Dinâmicos em Facetas:** Filtros rápidos no topo da tabela em formato de pílulas (*Pill Filters*): por exemplo, `Status: Em Operação (4)`, `Espécie: Eucalipto (12)`.
  - **Densidade Alternável:** Seletor de densidade visual:
    - *Compacto*: Para supervisores que necessitam enxergar 30 linhas simultaneamente.
    - *Confortável*: Para leitura detalhada em tablets.
  - **Exportação Contextual:** Botão nativo para baixar a visão atual filtrada em CSV ou Excel formatado.

### 2.4. Cards Sinópticos Modernos (Fornos e Telemetria)
- **Design:** Superfícies em vidro escuro fosco (*glassmorphism sutil*), bordas finas com contraste calculado (`border-slate-800` a `border-slate-700`) e iluminação direcional.
- **Elementos Embutidos:**
  - **Indicador de Pulso Térmico (Breathing Glow):** Um anel luminoso suave na cor do estágio (Laranja para Pirólise Ativa, Azul para Resfriamento, Cinza para Inativo), oferecendo identificação instantânea de longe.
  - **Micrográfico Sparkline:** Gráfico de linha vetorial minimalista embutido no card mostrando a tendência das últimas 6 horas de temperatura sem sobrecarregar a tela com eixos cartesianos pesados.
  - **Barra de Progresso Segmentada:** Representação visual das 4 fases do ciclo com preenchimento gradual e tempo estimado restante em destaque.

### 2.5. Drawers Laterais (Sheets) vs. Modais Centralizados
- **Diretriz Arquitetural:** Abandonar modais gigantescos centralizados de 900px que obscurecem o contexto operacional da tela.
- **Uso do Sheet Lateral Deslizante:**
  - Para inspeção detalhada de um forno, histórico do lote ou visualização de laudo de pesagem.
  - O painel desliza suavemente da direita, ocupando 450px a 600px.
  - A tela principal de fundo permanece visível com uma leve sobreposição fosca, permitindo ao usuário consultar a visão geral enquanto examina o detalhe.

### 2.6. Stepper Dinâmico para Processos Críticos de Balança
- **Aplicação:** Módulo de Balança Rodoviária em `transporte/`.
- **Estrutura Visual:** Fluxo em etapas claramente demarcadas:
  - *Etapa 1: Identificação do Veículo e DOF* $\rightarrow$ *Etapa 2: Pesagem Inicial (Tara/Bruto)* $\rightarrow$ *Etapa 3: Conferência e Inspeção Visual* $\rightarrow$ *Etapa 4: Emissão do Ticket Oficial*.
  - Elimina formulários com 20 campos em bloco único e reduz dramaticamente a taxa de erro de digitação do operador de pesagem.

---

## 3. Ergonomia e Responsividade Industrial

O CarvoTrack opera em três ambientes físicos completamente distintos. O design arquitetural deve responder a cada um sem necessidade de botões manuais de zoom ou versão:

### 3.1. Telas de Sala de Controle (TVs 55" e Monitores Ultrawide)
- **Requisitos:** Visualização a 3 metros de distância.
- **Diretrizes:**
  - Layout em grid auto-ajustável de alta densidade (`grid-cols-4` ou `grid-cols-6`).
  - Fontes numéricas grandes e legíveis com pesos tipográficos consolidados (ex: `font-mono text-2xl font-semibold`).
  - Modo "Kiosk / Fullscreen" nativo para o painel de Monitoramento CORE, ocultando a barra lateral de navegação quando em supervisão contínua.
  - Animações suaves a 60 FPS para atualização dos dados de telemetria sem tremulação de tela (*no layout shift*).

### 3.2. Estações de Trabalho em Escritório (Laptops e Desktops 1080p)
- **Requisitos:** Gestão administrativa, parametrizações, fechamento de produção e auditorias fiscais.
- **Diretrizes:**
  - Navegação fluida por teclado com atalhos industriais (ex: `/` para focar na busca global, `Esc` para fechar painéis laterais).
  - Suporte completo a multi-janelas e abertura de abas em segundo plano sem perda de estado do filtro.

### 3.3. Dispositivos Móveis e Tablets Robustos de Pátio (7" a 10")
- **Requisitos:** Operação em pátio aberto, com luvas industriais e poeira.
- **Diretrizes:**
  - Targets de toque ampliados: todos os botões e áreas clicáveis com no mínimo **$48 \times 48\text{ pixels}$**.
  - Teclados virtuais otimizados: uso obrigatório de `inputMode="decimal"` ou `inputMode="numeric"` para campos de temperatura, estéreos e tara.
  - Modo de Alto Contraste Solar: paleta de cores escuras profundas com elementos em amarelo segurança e branco puro para legibilidade sob o sol do cerrado/campo.

---

## 4. Sistema de Cores e Normatização de Alarmes Industriais

Para evitar paletas confusas ou genéricas, os estados e alarmes do CarvoTrack devem seguir a **Norma Internacional ISA-18.2 / ANSI/ISA-5.5** (Gestão de Alarmes para Indústrias de Processo):

| Nível / Estado | Cor Token | Significado Industrial | Uso na Interface |
| :--- | :--- | :--- | :--- |
| **Normal / Livre** | Emerald (`#10b981`) | Forno pronto, sistema estável, lote liberado | Badges de status, indicador de prontidão |
| **Operação Térmica** | Amber (`#f59e0b`) | Pirólise em andamento, aquecimento gradual | Barras de progresso térmico, status em queima |
| **Fase de Ignição / Calor** | Orange (`#f97316`) | Reação exotérmica vigorosa, chaminé ativa | Curva térmica de pico, alerta preventivo |
| **Alarme Crítico** | Crimson/Red (`#ef4444`) | Sobreaquecimento cúpula >550°C, vazamento ar | Borda pulsante, banner sonoro com *Ack* |
| **Resfriamento** | Cyan/Sky (`#0284c7`) | Forno fechado, queda gradual de temperatura | Indicador de resfriamento, tempo para desfornamento |
| **Manutenção / Bloqueio** | Violet (`#8b5cf6`) | Reforma civil de refratários, aferição | Tag de equipamento bloqueado (NR-12) |
| **Inativo / Offline** | Slate (`#64748b`) | Forno vazio, sensor desativado | Elementos em repouso sem telemetria |

---

## 5. Diretrizes de Acessibilidade (WCAG 2.1 AA)

1. **Relação de Contraste:** Todo texto funcional sobre fundos escuros deve garantir relação de contraste mínima de **4.5:1** para texto normal e **3.0:1** para textos grandes e ícones funcionais.
2. **Não Dependência Exclusiva de Cores:** Nenhum status ou alerta deve ser transmitido unicamente pela cor. Deve sempre haver um **ícone descritivo** (ex: alerta triangular, chave inglesa, fogo, floco de neve) e um **rótulo textual explícito**.
3. **Navegação por Teclado e Foco:** Modais e comboboxes devem conter armadilhas de foco gerenciadas (*Focus Trap*), liberando a navegação de volta para o elemento de origem com a tecla `Escape`.

---

## 6. Resumo das Recomendações Técnicas para a Futura Refatoração

| Componente Atual | Problema Identificado | Substituição Proposta | Ganho de UX / Produtividade |
| :--- | :--- | :--- | :--- |
| `<select>` nativo | Inadequado para listas longas de lotes e fornos | `SearchableCombobox` virtualizado com filtro fuzzy | Busca instantânea, performance com 5.000+ itens |
| Modal central de 900px | Ocupa toda a tela e esconde o contexto operacional | `Sheet` Lateral deslizante (Drawer) | Mantém visibilidade do painel sinóptico de fundo |
| Formulário único de 25 campos em Balança | Confuso e propício a erros de pesagem | `Stepper` em 3 etapas com conferência visual de peso | Zero erros operacionais em emissão de tickets |
| Tabelas estáticas sem scroll fixo | Cabeçalhos e IDs somem no scroll longo | `DataTable` com *Sticky Headers* e filtros faciais | Análise de dados rápida e comparativa |
| Status estático por texto puro | Difícil identificação visual rápida na sala de controle | Cards com anel pulsante e *Sparklines* de temperatura | Reconhecimento de estado a 3 metros em TVs |
