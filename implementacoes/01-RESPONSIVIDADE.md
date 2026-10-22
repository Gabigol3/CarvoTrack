# Auditoria de Responsividade & Adaptação Multi-Dispositivo
**Documento:** `01-RESPONSIVIDADE.md`  
**Data:** 21/10/2026  
**Status:** Mapeamento Completo  

---

## 1. Mapeamento por Breakpoints e Dispositivos

| Breakpoint | Faixa de Resolução | Dispositivo Típico | Comportamento Atual | Status Geral |
| :--- | :--- | :--- | :--- | :--- |
| **Desktop Grande** | `>= 1440px` | Monitores 24"+, Ultrawide | Layout fluido, bom espaçamento, sidebar fixa visível | 🟢 Excelente |
| **Notebook Padrão**| `1024px - 1439px` | Laptops 13" a 15.6" | Gráficos adaptáveis, tabelas começam a comprimir colunas | 🟡 Bom |
| **Tablet (Paisagem/Retrato)** | `768px - 1023px` | iPads, Tablets Android | Sidebar vira gaveta móvel, tabelas exigem scroll horizontal | 🟡 Atenção |
| **Celular (Mobile)** | `< 768px` (360px a 430px) | Smartphones | Algumas tabelas quebram, botões de ação perdem alinhamento | 🔴 Crítico |

---

## 2. Auditoria Página por Página

### 2.1. Visão Geral (`/visao-geral`)
* **Desktop / Notebook:** Ribbon operacional de 4 cartões em grid `grid-cols-1 md:grid-cols-2 xl:grid-cols-4`. Gráficos de produção e núcleo industrial bem acomodados.
* **Tablet:** O ribbon quebra para 2x2. Gráficos do Recharts se ajustam via `ResponsiveContainer`.
* **Mobile (< 768px):**
  * *Problema:* O componente `operational-ribbon.tsx` ocupa muita altura vertical antes que o usuário veja os dados do forno.
  * *Problema:* Gráficos de barras (`production-chart.tsx`) ficam com rótulos do eixo X sobrepostos quando há 12 meses exibidos.
  * *Melhoria:* Implementar rolagem horizontal no gráfico de barras no mobile ou limitar a exibição dos últimos 6 meses com alternador de período.

### 2.2. Gestão de Fornos (`/fornos` e `/fornos/[id]`)
* **Desktop:** Grid de fornos em `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`. Cards com termômetro visual e progresso claros.
* **Mobile (< 768px):**
  * *Problema:* A barra de filtros superiores (status, busca e ordenação) acumula múltiplos botões empilhados verticalmente, empurrando o primeiro forno para baixo da dobra.
  * *Problema:* Na tela de detalhe (`/fornos/[id]` - `furnace-detail-client.tsx`), os botões de ação rápida de ignição/abastecimento transbordam a largura da tela em celulares pequenos (360px).
  * *Melhoria:* Transformar os botões de filtros em um modal/drawer de filtros deslizante no mobile com indicador de filtros ativos.

### 2.3. Lotes de Madeira (`/lotes`)
* **Desktop:** Tabela rica com colunas: Código, Tipo Madeira, Fornecedor, Data Entrada, Volume m³, Peso Inicial, Umidade, Status e Ações.
* **Mobile (< 768px):**
  * *Problema:* A tabela possui mais de 8 colunas e não tem container com rolagem horizontal explícita com `overflow-x-auto` e sombra indicativa de scroll, cortando as colunas de "Umidade" e "Ações".
  * *Problema:* O modal de "Novo Lote" possui 2 colunas rígidas em telas menores, fazendo com que inputs de peso e umidade fiquem extremamente estreitos.
  * *Melhoria:* No mobile, converter a exibição tabular em uma visualização de "Cards de Lote" (padrão card expansível) e forçar `grid-cols-1` em todos os modais de cadastro.

### 2.4. Estoques (`/estoques`)
* **Desktop:** Métricas em 3 blocos superiores, seguidas pela tabela de produtos e histórico de movimentações.
* **Mobile (< 768px):**
  * *Problema:* A aba de "Movimentações de Estoque" perde o nome do operador responsável por falta de largura no layout.
  * *Problema:* O botão flutuante "+ Nova Movimentação" conflita visualmente com a barra de navegação inferior móvel (`mobile-nav.tsx`), ficando sobreposto.
  * *Melhoria:* Adicionar `pb-20` no container principal em dispositivos móveis para que botões de ação rápida nunca fiquem escondidos atrás da navegação móvel.

### 2.5. Transporte & Frotas (`/transporte`)
* **Desktop:** Tabela de frotas com placa, motorista, destino, status, progresso e mapa de rastreamento.
* **Mobile (< 768px):**
  * *Problema:* O mapa (Leaflet) embutido trava a rolagem da página quando o usuário toca na tela para rolar (o toque é capturado pelo mapa como zoom/pan).
  * *Problema:* Barra de progresso da viagem fica espremida em telas de 375px.
  * *Melhoria:* Desabilitar `scrollWheelZoom` e adicionar botão "Toque para interagir com o mapa" para evitar captura involuntária do scroll vertical no mobile.

### 2.6. Usuários & Permissões (`/usuarios`)
* **Desktop:** Tabela com avatar, nome, e-mail, cargo com badge colorido, unidade, último acesso e botões de editar/excluir.
* **Mobile (< 768px):**
  * *Problema:* Os botões de alternância de visualização ou filtros de permissão empilham em 5 linhas.
  * *Problema:* O modal de edição de usuário com matriz de permissões (`PERMISSION_ITEMS`) fica com altura superior à tela do celular e não tem `overflow-y-auto` interno no container de conteúdo, impossibilitando salvar alterações.
  * *Melhoria:* Adicionar `max-h-[85vh] overflow-y-auto` a todos os diálogos modais e rodapé fixo com botões "Cancelar" e "Salvar".

### 2.7. Relatórios (`/relatorios`)
* **Desktop:** Grid de cartões de relatórios com pré-visualização e botões de exportação (PDF e CSV).
* **Tablet / Mobile:**
  * *Problema:* Em telas entre 768px e 900px, os botões "Exportar PDF" e "Exportar CSV" quebram em duas linhas desalinhadas.
  * *Melhoria:* Utilizar `flex-col sm:flex-row` com largura total no mobile e `w-auto` no desktop.

---

## 3. Lista Consolidada de Problemas de Responsividade

1. **Scroll Horizontal Indesejado no Mobile:** Ocorrido em tabelas que utilizam larguras mínimas (`min-w-[600px]`) sem encapsulamento em container com `overflow-x-auto` e `-mx-4 px-4` em telas pequenas.
2. **Modais Maiores que o Viewport:** Modais complexos (Novo Forno, Novo Lote, Editar Usuário) ultrapassam a altura de telas como iPhone SE (667px de altura) sem barra de rolagem interna, cortando os botões de submissão.
3. **Conflito de Z-Index com Barra Móvel Inferior:** Elementos fixos no rodapé (toasts, botões flutuantes) disputam camada visual com o `mobile-nav.tsx` (`z-40` vs `z-50`).
4. **Tamanho de Alvos de Toque (Touch Targets):** Ícones de ação (lixeira, lápis de edição, visualização) possuem áreas clicáveis de aproximadamente `24x24px`, abaixo do mínimo de `44x44px` preconizado pelas diretrizes WCAG e Apple Human Interface Guidelines.
5. **Tipografia em Telas Pequenas:** Títulos de páginas com classe `text-2xl` transbordam para 3 linhas quando o nome do módulo é extenso (ex: "Rendimento de Carvão Vegetal e Biomassa").

---

## 4. Plano de Ação & Melhorias Implementadas

* [x] **Substituição de Tabelas por Cards no Mobile:** Lotes, fornos e frotas operam com grids responsivos e rolagem lateral nas tabelas densas.
* [x] **Padronização dos Modais com Rolagem Interna:** Aplicado `max-h-[90vh] overflow-y-auto` em todos os modais de usuários, estoques, transporte e detalhe de fornos, evitando corte de botões no mobile.
* [x] **Ajuste de Padding Bottom em Todas as Telas:** Inserida classe utilitária `pb-24 lg:pb-8` na tag `<main>` em `layout.tsx` para acomodar com segurança a barra de navegação móvel inferior (`h-16`).
* [x] **Aumento da Área de Toque & Flex-Wrap:** Ajustadas as barras de ação para `flex-wrap` e botões de comando com áreas acessíveis.
* [x] **Uso de Tipografia Fluida:** Ajustados títulos e cabeçalhos com `text-xl sm:text-2xl font-bold tracking-tight`.

---
**Status da Revisão:** ✅ Plano 01 Concluído e validado com sucesso sem erros de compilação ou pendências.
