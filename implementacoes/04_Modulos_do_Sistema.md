# CarvoTrack — Definição e Fronteiras dos Módulos do Sistema
**Documento 04 — Módulos do Sistema e Delimitação Estrita de Responsabilidades (SRP)**  
**Data:** 28 de Outubro de 2026  
**Status:** Proposta Arquitetural (Sem Implementação)  
**Auditoria de Arquitetura:** Antigravity Architecture Team

---

## 1. Princípio de Delimitação Modular

A arquitetura do CarvoTrack adota o **Princípio da Responsabilidade Única (SRP)** no nível de módulos e páginas. Cada módulo do sistema representa um **Bounded Context** específico da operação agroindustrial de carbonização, possuindo:
1. **Identidade Própria:** Entidades e regras de negócio exclusivas daquele domínio.
2. **Fronteira Rígida (Boundary):** Proibição expressa de absorver CRUDs, formulários ou responsabilidades de outros módulos.
3. **Comunicação por Contratos (DTOs / IDs):** Quando um módulo precisa referenciar dados de outro, utiliza apenas identificadores ou projeções imutáveis de leitura, sem mutações cruzadas.

Abaixo, cada módulo é formalmente detalhado com suas responsabilidades estritas, o que **DEVE** conter e o que **NÃO DEVE** conter.

---

## 2. Catálogo de Módulos e Responsabilidades

### 2.1. Módulo Fornos (`/fornos`)
*Contexto: Gestão de Ativos Físicos e Infraestrutura Industrial*

- **Propósito:** Cadastrar, parametrizar e controlar a vida útil e o estado de prontidão física dos fornos de carbonização (baterias de alvenaria tipo encosta, rabo-de-quente, metálicos ou retangulares).
- **Entidade Principal:** `Furnace` (Ativo industrial físico).
- **O que DEVE conter:**
  - Identificador único do ativo (Tag/ID, ex: `FRN-001`).
  - Nome/Identificação da bateria (ex: "Bateria Norte - Forno 04").
  - Tipo construtivo / Modelo (Alvenaria Cilíndrico, Encosta, Retangular, Forno-Fornalha).
  - Capacidade volumétrica nominal estática ($m^3$ ou estéreos de lenha suportados).
  - Dimensões físicas (Diâmetro interno, altura de cúpula, espessura de alvenaria).
  - Estado físico de infraestrutura:
    - `Livre / Disponível`: Vazio, inspecionado e pronto para enfornamento.
    - `Em Operação`: Ativo em ciclo térmico (apenas indicação de status, sem controle de queima).
    - `Manutenção / Reforma`: Reparo refratário, vedação de trincas, troca de tubulação.
    - `Inativo / Condenado`: Fora de serviço permanente ou descomissionado.
  - Registro de manutenções preventivas e corretivas da infraestrutura civil/refratária.
  - Histórico de campanhas térmicas acumuladas (vida útil em horas ou ciclos executados).
- **O que NÃO DEVE conter:**
  - ❌ Gestão ou seleção de Lotes de madeira (responsabilidade do módulo de Lotes e Enfornamento).
  - ❌ Controles operacionais de pirólise (avançar etapa de queima, abrir/fechar registros, disparar ignição).
  - ❌ Gráficos de telemetria em tempo real e termopares ativos (responsabilidade do Monitoramento).
  - ❌ Informações logísticas ou pesagens rodoviárias de caminhões.
  - ❌ Gestão de estoque de carvão produzido.

---

### 2.2. Módulo Lotes de Madeira (`/lotes`)
*Contexto: Gestão de Matéria-Prima Florestal e Rastreabilidade*

- **Propósito:** Controlar o recebimento, a cubagem, a secagem natural no pátio e a rastreabilidade da biomassa florestal desde o talhão até o momento de carregamento no forno.
- **Entidade Principal:** `WoodBatch` (Lote de biomassa florestal).
- **O que DEVE conter:**
  - Código do Lote (ex: `LOT-2026-089`).
  - Espécie florestal predominante (ex: *Eucalyptus urograndis*, *Eucalyptus camaldulensis*).
  - Volume de entrada ($m^3$ estéreos e volume sólido estimado).
  - Teor de umidade base seca/úmida (%) medido na entrada e histórico de secagem.
  - Origem da madeira: Fazenda/Horto, Talhão florestal, Registro de colheita/fSC.
  - Datas chave: Data de corte florestal, Data de recepção na unidade, Tempo de pátio (dias de secagem).
  - Situação operacional do lote:
    - `Em Secagem no Pátio`: Aguardando atrito de umidade ótimo (< 25%).
    - `Apto para Queima`: Umidade adequada e liberado pelo controle de qualidade florestal.
    - `Enfornado / Vinculado`: Alocado fisicamente a um forno para carbonização.
    - `Processado / Consumido`: Totalmente convertido em carvão.
    - `Descartado / Rejeitado`: Madeira podre, ataque biológico ou inconformidade.
  - Fornecedor ou frente florestal de extração.
- **O que NÃO DEVE conter:**
  - ❌ Curvas térmicas de carbonização ou leituras de termopares.
  - ❌ Acionamento de dampers, queima de gases ou controle de chaminé.
  - ❌ Gestão de carretas rodoviárias e frete de carvão (responsabilidade da Logística).
  - ❌ Venda de carvão e emissão de notas fiscais para siderúrgicas.

---

### 2.3. Módulo Sensores e Instrumentação (`/sensores`)
*Contexto: Gestão de Hardware IoT e Parque de Instrumentação*

- **Propósito:** Cadastrar, calibrar e monitorar a integridade física e comunicacional do parque de sensores (IoT, termopares, transmissores de pressão e analisadores de gás).
- **Entidade Principal:** `Sensor` / `Device`.
- **O que DEVE conter:**
  - Tag / Identificador do Sensor (ex: `TC-FRN01-TOP`, `PT-EXH-02`).
  - Número de série do fabricante e modelo (ex: Termopar Mineralizado Tipo K, PT-100 3 fios, Analisador NDIR).
  - Faixa de medição calibrada (ex: -50°C a +1200°C).
  - Posição física de montagem (Cúpula/Topo, Terço Médio, Base/Térreo, Chaminé de exaustão, Duto de flare).
  - Forno ou duto ao qual está acoplado fisicamente no momento.
  - Status de integridade e comunicação:
    - `Operacional`: Comunicando normalmente via Modbus/MQTT/LoRa.
    - `Falha de Comunicação`: Timeout de telemetria sem pacotes recebidos.
    - `Descalibrado / Deriva Térmica`: Leitura inconsistente com o par redundante.
    - `Em Calibração / Manutenção`: Bloqueado temporariamente para manutenção preventiva.
  - Certificado de calibração metrológica (data da última aferição, validade do laudo).
  - Sinal de rádio (RSSI) e nível de carga de bateria (para transmissores wireless industriais).
- **O que NÃO DEVE conter:**
  - ❌ Gestão do lote de madeira enfornado.
  - ❌ Algoritmos de decisão sobre o ciclo de pirólise (avançar etapa ou desligar).
  - ❌ Histórico consolidado de faturamento ou rendimento gravimétrico.

---

### 2.4. Módulo Monitoramento — CORE OPERACIONAL (`/monitoramento`)
*Contexto: Sala de Controle Operacional (SCADA / Cockpit Central)*

- **Propósito:** Atuar como o **núcleo de observabilidade e supervisão em tempo real** de toda a planta industrial de carbonização, agregando dados de fornos, lotes e sensores ativos em uma visão sinóptica unificada.
- **Natureza:** Módulo **Consolidador (Read-Dominant)** com comandos operacionais supervisionados restritos ao ciclo de queima.
- **O que DEVE conter:**
  - Painel sinóptico da bateria de fornos com status visual instantâneo (cores industriais normatizadas).
  - Card consolidado por forno ativo, exibindo por referência:
    - ID do Forno e capacidade nominal.
    - Lote de madeira atualmente em processamento (Código, espécie e umidade de entrada).
    - Fase atual do ciclo térmico: *Carga $\rightarrow$ Secagem/Aquecimento $\rightarrow$ Ignição/Exotérmica $\rightarrow$ Coqueificação $\rightarrow$ Resfriamento $\rightarrow$ Descarga*.
    - Tempo decorrido de ciclo vs. tempo estimado de conclusão.
    - Leituras instantâneas dos sensores vinculados (Topo, Meio, Base, Chaminé).
    - Taxa instantânea de variação térmica ($\Delta T/h$ — ${}^\circ\text{C/h}$).
    - Gráfico comparativo em tempo real: Curva Térmica Medida vs. Perfil de Referência (Golden Batch).
    - Alertas e alarmes operacionais críticos (ex: sobreaquecimento >550°C na cúpula, oxigênio espúrio na chaminé, chaminé fria indicando apagamento).
  - Ações operacionais supervisionadas (Apenas comandos do ciclo térmico: *Iniciar Fila de Queima*, *Confirmar Avanço de Fase*, *Interrupção de Emergência / Abafamento Total*).
- **O que NÃO DEVE conter:**
  - ❌ Formulários de cadastro de novos fornos (CRUD de Forno pertence a `/fornos`).
  - ❌ Formulários de recebimento de toras de madeira (CRUD de Lotes pertence a `/lotes`).
  - ❌ Cadastro de novos transmissores ou protocolos de rede (pertence a `/sensores`).
  - ❌ Gestão de frotas, pesagem de carretas ou emissão de notas fiscais.
  - ❌ Cálculo e fechamento contábil mensal de produtividade.

---

### 2.5. Módulo Produção (`/producao`)
*Contexto: Apuração Técnica, Balanço de Massa e Rendimento Industrial*

- **Propósito:** Gerenciar o ciclo de vida analítico das fornadas, desde a ordem de produção até a apuração do balanço de massa, rendimento gravimétrico e indicadores técnicos de eficiência.
- **Entidade Principal:** `ProductionBatch` / `Fornada`.
- **O que DEVE conter:**
  - Histórico completo de fornadas finalizadas e em apuração.
  - Ficha técnica da fornada:
    - Forno utilizado e tempo total de ciclo (horas de carbonização + horas de resfriamento).
    - Volume de biomassa enfornada ($m^3$ estéreos e massa seca teórica em toneladas).
    - Carvão vegetal bruto descarregado (toneladas líquidas na balança).
    - Rendimento Gravimétrico Real (%) = $(\text{Massa de Carvão} / \text{Massa Seca de Madeira}) \times 100$.
    - Rendimento Volumétrico ($m^3\text{ carvão} / m^3\text{ madeira}$).
    - Taxa de geração de finos/míudos (< 9,5 mm) gerados no tombamento e peneiramento.
  - Indicadores de qualidade do produto:
    - Teor de Carbono Fixo (%), Matérias Voláteis (%) e Teor de Cinzas (%).
    - Umidade final do carvão vegetal expedido.
  - Comparativo de eficiência entre baterias de fornos e entre espécies de madeira.
- **O que NÃO DEVE conter:**
  - ❌ Tela duplicada de "Rendimento" isolada (absorve integralmente o conteúdo da antiga `/rendimento`).
  - ❌ Telemetria de segundo a segundo de termopares (o módulo de Produção consome apenas as séries sumarizadas e os picos térmicos atingidos).
  - ❌ Telas de pesagem física de caminhão (consome os tickets da Balança/Logística).

---

### 2.6. Módulo Estoques e Pátios (`/estoques`)
*Contexto: Gestão de Inventário Físico de Matérias-Primas e Produto Acabado*

- **Propósito:** Controlar as posições físicas, volumes armazenados, cubagem de pilhas e movimentações internas de inventário nos pátios de madeira e silos/galpões de carvão vegetal.
- **Entidades Principais:** `StockLocation` (Pátio/Silo), `StockMovement` (Kardex).
- **O que DEVE conter:**
  - Mapeamento dos locais físicos de estocagem:
    - Pátio de Madeira Verde (pilhas por espécie e data de entrada).
    - Pátio de Madeira Seca (madeira enleirada e pronta para enfornamento).
    - Galpão/Silo de Carvão Resfriado (a granel).
    - Moega / Peneira (estoque de finos e carvão classificado).
  - Kardex de movimentações (Entradas por recepção florestal, Saídas por enfornamento, Entradas por descarga de forno, Saídas por expedição rodoviária).
  - Posição consolidada de estoque físico vs. estoque escritural.
  - Ajustes de inventário físico com registro de justificativa e auditoria (quebra de transporte, degradação na pilha, perdas por chuva).
- **O que NÃO DEVE conter:**
  - ❌ Pesagem de caminhões na balança rodoviária (pertence à Logística).
  - ❌ Monitoramento térmico de fornos.
  - ❌ Gestão de ordens de vendas e pedidos de clientes (pertence a Encomendas).

---

### 2.7. Módulo Logística e Transporte (`/transporte`)
*Contexto: Recepção Rodoviária, Balança de Fluxo e Expedição*

- **Propósito:** Gerenciar a operação rodoviária de entrada de biomassa florestal e expedição de carvão vegetal, incluindo fila de triagem, pesagem na balança rodoviária e rastreamento de carretas.
- **Entidades Principais:** `TransportTrip`, `WeighingTicket`.
- **O que DEVE conter:**
  - Fila de veículos na portaria industrial (Check-in de carretas tipo bitrem, rodotrem, caminhão toco).
  - Sistema de Balança Rodoviária Integrada:
    - Pesagem 1: Tara do veículo na entrada / Peso bruto.
    - Pesagem 2: Peso final após carga/descarga.
    - Cálculo automático do Peso Líquido (kg / t).
    - Emissão e guarda do Ticket Oficial de Pesagem.
  - Manifesto de Carga e Rastreabilidade Fiscal:
    - Documento de Origem Florestal (DOF) ou Guia Florestal (GF).
    - Placa do cavalo mecânico e das carretas/semirreboques.
    - Nome, CPF e CNH do motorista transportador.
    - Transportadora contratada e tipo de frete (CIF/FOB).
  - Status da viagem: *Agendado $\rightarrow$ Na Portaria $\rightarrow$ Na Balança (Entrada) $\rightarrow$ Em Carga/Descarga $\rightarrow$ Na Balança (Saída) $\rightarrow$ Expedido*.
  - Comprovante de Entrega Digital (POD - Proof of Delivery) com anexo de canhotos.
- **O que NÃO DEVE conter:**
  - ❌ Curvas de secagem de madeira ou cálculos de pirólise.
  - ❌ Cadastro estrutural de fornos ou manutenções civis.
  - ❌ Gestão do catálogo de clientes (consome apenas referências de remetente/destinatário).

---

### 2.8. Módulo Encomendas e Vendas (`/encomendas`)
*Contexto: Comercial, Carteira de Pedidos e Alocação de Demanda*

- **Propósito:** Gerenciar os pedidos de compra de carvão vegetal emitidos por siderúrgicas, fundições ou distribuidores, acompanhando o cumprimento das metas contratuais e alocação de cargas.
- **Entidades Principais:** `SalesOrder`, `CustomerContract`.
- **O que DEVE conter:**
  - Cadastro de clientes e parceiros siderúrgicos (Razão Social, CNPJ, Contato comercial).
  - Contratos e pedidos de fornecimento (Volume acordado em toneladas, preço/tonelada, prazo de entrega).
  - Especificação contratual exigida (ex: Carbono Fixo mínimo > 75%, Umidade máxima < 8%, teor de cinzas < 3%).
  - Status do pedido: *Aberto $\rightarrow$ Em Produção / Reservado $\rightarrow$ Em Carregamento $\rightarrow$ Faturado / Concluído*.
  - Saldo a expedir por contrato comercial.
- **O que NÃO DEVE conter:**
  - ❌ Operação física de balança (a logística executa a pesagem e vincula o ticket ao pedido).
  - ❌ Detalhes operacionais dos fornos ou termopares.

---

### 2.9. Módulo Sustentabilidade e Emissões (`/sustentabilidade`)
*Contexto: Meio Ambiente, ESG e Créditos de Carbono*

- **Propósito:** Contabilizar o balanço ambiental da carvoaria, monitorando a queima de gases de pirólise nos queimadores/flares, a substituição de combustíveis fósseis e o sequestro florestal de CO2.
- **Entidades Principais:** `EmissionRecord`, `CarbonCreditLedger`.
- **O que DEVE conter:**
  - Inventário de gases de efeito estufa da planta (tCO2e emitidas vs. evitadas).
  - Eficiência dos Queimadores de Gases de Pirólise (Flare / Câmaras de Combustão de Fumaça): tempo de fumaça queimada vs. fumaça liberada a frio.
  - Fator de Sequestro da Biomassa (cálculo estequiométrico baseado na madeira legalmente colhida de florestas plantadas).
  - Créditos de Carbono gerados e elegibilidade para certificações (VCS/Verra, Gold Standard, RenovaBio).
  - Conformidade com a licença ambiental de operação (LO) e relatórios para órgãos fiscalizadores (IBAMA / Secretarias Estaduais de Meio Ambiente).
- **O que NÃO DEVE conter:**
  - ❌ Funções de agendamento de caminhões ou frete rodoviário.
  - ❌ Controles de usuário ou permissões de tela.

---

### 2.10. Módulo Empresas e Multi-Tenancy (`/empresas`)
*Contexto: Organização Corporativa e Estrutura Multi-Planta*

- **Propósito:** Administrar as entidades jurídicas (empresas mantenedoras) e as unidades industriais (fazendas/usinas de carbonização) cadastradas no sistema.
- **Entidades Principais:** `Company`, `IndustrialUnit`.
- **O que DEVE conter:**
  - Dados cadastrais corporativos: Razão Social, Nome Fantasia, CNPJ, Inscrição Estadual, Endereço fiscal.
  - Unidades industriais vinculadas (Usinas de Carbonização, Fazendas Florestais, Pátios de Transbordo).
  - Responsáveis técnicos florestais e industriais (CREA, Engenheiros Florestais responsáveis pelas Anotações de Responsabilidade Técnica - ART).
  - Configurações corporativas específicas de cada empresa.
- **O que NÃO DEVE conter:**
  - ❌ Operações diárias de fornos, pesagens ou queima de carvão.
  - ❌ Gestão individual de permissões de operadores de campo.

---

### 2.11. Módulo Usuários e Controle de Acessos (`/usuarios`)
*Contexto: Segurança, Identidade e Governança (IAM)*

- **Propósito:** Gerenciar os colaboradores com acesso ao sistema CarvoTrack, seus papéis operacionais (RBAC) e as trilhas de auditoria de segurança.
- **Entidades Principais:** `User`, `Role`, `AuditLog`.
- **O que DEVE conter:**
  - Cadastro de usuários: Nome, E-mail corporativo, Cargo, Empresa e Unidade de lotação.
  - Papéis de Acesso e Permissões (RBAC):
    - `ADMIN`: Acesso global de parametrização e segurança.
    - `GERENTE_OPERACIONAL`: Visualização executiva, fechamento de produção e aprovações.
    - `ENGENHEIRO_QUALIDADE`: Parametrização de curvas térmicas, lotes e qualidade laboratorial.
    - `OPERADOR_PAINEL`: Operação do módulo de Monitoramento e avanço de fornadas.
    - `OPERADOR_BALANCA`: Operação exclusiva de pesagem e recepção de carretas.
  - Registro de auditoria (Quem acessou, quem alterou status de fornada, quem calibrou sensor).
  - Gestão de sessões ativas e bloqueio de usuários desligados.
- **O que NÃO DEVE conter:**
  - ❌ Lógicas de pesagem de veículos ou controle de temperatura de fornos.
  - ❌ Regras de negócio de rendimento gravimétrico.

---

### 2.12. Módulo Relatórios e Análise Histórica (`/relatorios`)
*Contexto: Inteligência Operacional e Extração de Dados*

- **Propósito:** Central de geração de relatórios consolidados, extratos técnicos e exportação de dados analíticos (PDF, Excel, CSV) de qualquer módulo do sistema, mediante filtros temporais e por unidade.
- **O que DEVE conter:**
  - Seletores de escopo: Período (Data início/fim), Unidade Industrial, Bateria de Fornos, Espécie de Madeira.
  - Catálogo de Relatórios Oficiais:
    - Relatório Mensal de Carbonização e Produção de Carvão.
    - Livro de Registro de Movimentação Florestal (DOF / Sisflora).
    - Relatório de Eficiência Térmica e Queimadores de Gases (ESG).
    - Extrato de Entradas de Madeira e Fila de Balança.
  - Ferramenta de exportação em lote com layout padronizado de impressão A4.
- **O que NÃO DEVE conter:**
  - ❌ Formulários de entrada de dados ou botões de alteração de registros operacionais.

---

## 3. Matriz Sintética de Atribuição de Responsabilidades

A tabela a seguir consolida as atribuições e proibições de cada módulo, garantindo a conformidade total com o Princípio da Responsabilidade Única (SRP):

| Módulo | Entidade Central | Ações Permitidas (O que DEVE ter) | Proibições Rígidas (O que NÃO DEVE ter) |
| :--- | :--- | :--- | :--- |
| **Fornos** | `Furnace` | Cadastrar fornos, editar dimensões, registrar manutenção mecânica/refratária, alterar status físico do ativo (livre/manutenção). | ❌ Controlar queima, ❌ alocar lote, ❌ plotar telemetria em tempo real, ❌ cadastrar caminhão. |
| **Lotes** | `WoodBatch` | Cadastrar lote de lenha, registrar volume, espécie, umidade de corte, fornecedor, pátio de secagem. | ❌ Disparar pirólise, ❌ ler termopares, ❌ emitir nota de venda, ❌ cadastrar fornos. |
| **Sensores** | `Sensor` | Cadastrar transmissores, registrar calibração, monitorar sinal RSSI e status de comunicação IoT. | ❌ Decidir estágio da queima, ❌ manipular lotes, ❌ calcular faturamento. |
| **Monitoramento** | *Cockpit Agregado* | Visualização sinóptica integrada, alertas de sobreaquecimento ao vivo, comandos supervisionados de ciclo térmico. | ❌ CRUD de fornos, ❌ CRUD de lotes, ❌ cadastro de hardware de sensores, ❌ balança rodoviária. |
| **Produção** | `ProductionBatch` | Apuração técnica de fornadas encerradas, rendimento gravimétrico, análise de cinzas e carbono fixo. | ❌ Gráficos de telemetria ao vivo de segundo a segundo, ❌ pesagem de caminhões na portaria. |
| **Estoques** | `StockLocation` | Saldo de pilhas de madeira no pátio, saldo de carvão a granel em silos, Kardex de entradas/saídas internas. | ❌ Pesagem de caminhões rodoviários, ❌ controle térmico de fornos, ❌ faturamento comercial. |
| **Transporte** | `WeighingTicket` | Pesagem de entrada/saída na balança, cadastro de placas e motoristas, manifestos DOF/GF, comprovante de entrega. | ❌ Controle de umidade de queima, ❌ avanço de pirólise, ❌ manutenção de fornos. |
| **Encomendas** | `SalesOrder` | Gestão de contratos siderúrgicos, pedidos de fornecimento, acompanhamento de volumes a entregar. | ❌ Operação de balança física, ❌ telemetria de fornos, ❌ gestão florestal de corte. |
| **Sustentabilidade**| `EmissionRecord` | Inventário de gases CO2e, eficiência de flares de queima de fumaça, histórico de créditos de carbono. | ❌ Faturamento de vendas, ❌ pesagem de carretas, ❌ controle de acesso de operadores. |
| **Empresas** | `Company` | Dados fiscais corporativos, unidades fabris e fazendas florestais associadas, responsáveis técnicos (ART). | ❌ Operações diárias de campo, ❌ medições térmicas, ❌ tickets de balança. |
| **Usuários** | `User` / `Role` | Gestão de credenciais, definição de papéis RBAC, logs de auditoria de autenticação e segurança. | ❌ Qualquer lógica de negócio industrial (lenha, carvão, fornos, pesagem). |
| **Relatórios** | *Analytics Engine* | Filtros dinâmicos multidimensionais, geração de PDFs oficiais industriais e exportações CSV/XLSX. | ❌ Qualquer formulário de edição ou mutação de dados do sistema. |

---

## 4. Conclusão da Análise Modular

Com a estrita separação estabelecida neste documento:
1. **Fim dos Conflitos Operacionais:** O operador de forno não mexe no cadastro do ativo físico; o operador da balança não interfere no status do lote; o engenheiro de processos monitora o cockpit sem risco de corromper tabelas de infraestrutura.
2. **Manutenção Simplificada:** Alterações nas regras fiscais de transporte (ex: layout de ticket de pesagem) não tocam no código de monitoramento de pirólise nem no cadastro de fornos.
3. **Escalabilidade:** Novos tipos de fornos (ex: fornos metálicos contínuos) ou novos tipos de sensores (ex: câmeras termográficas) podem ser integrados sem alterar uma única linha dos módulos de Lotes, Transporte ou Encomendas.
