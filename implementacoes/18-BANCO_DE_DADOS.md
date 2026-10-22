# Auditoria Completa do Banco de Dados PostgreSQL & Modelagem Prisma
**Documento:** `18-BANCO_DE_DADOS.md`  
**Data:** 21/10/2026  
**Status:** Mapeamento Detalhado de Integridade Relacional  

---

## 1. Visão Geral da Modelagem

O CarvoTrack adota o **PostgreSQL na nuvem (Neon Serverless)** gerenciado através do **Prisma ORM (v6.19.3)** com driver adapter WebSocket (`@prisma/adapter-neon`). Toda a modelagem é 100% expressa em Português (PT-BR) com convenção snake_case nas tabelas e colunas físicas via anotações `@map`.

### Tabelas Mapeadas no Schema:
1. `empresas`
2. `unidades`
3. `usuarios`
4. `fornos`
5. `sensores`
6. `medicoes_sensores`
7. `eventos_fornos`
8. `lotes_madeira`
9. `ciclos_producao`
10. `estoques`
11. `pedidos`
12. `transportes`
13. `registros_emissoes`

---

## 2. Auditoria de Relacionamentos e Integridade Referencial

| Tabela Filha | Campo FK | Tabela Pai | Regra OnDelete | Avaliação de Risco | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `unidades` | `empresa_id` | `empresas` | `CASCADE` | Aceitável (Excluir empresa apaga filiais) | 🟢 OK |
| `usuarios` | `unidade_id` | `unidades` | `RESTRICT` | Correto (Impede apagar unidade com funcionários) | 🟢 OK |
| `fornos` | `unidade_id` | `unidades` | `CASCADE` | Perigoso (Apagar unidade apaga ativos fixos) | 🟡 Atenção |
| `sensores` | `forno_id` | `fornos` | `SET NULL` | Excelente (Sensor desacoplado permanece no acervo) | 🟢 OK |
| `medicoes_sensores` | `forno_id` | `fornos` | `CASCADE` | Alto volume (Pode disparar cascading de milhões de linhas) | 🟡 Atenção |
| `medicoes_sensores` | `sensor_id` | `sensores` | `SET NULL` | Correto | 🟢 OK |
| `lotes_madeira` | `unidade_id` | `unidades` | `CASCADE` | Risco de perda de histórico fiscal | 🟡 Atenção |
| `lotes_madeira` | `operador_id` | `usuarios` | `SET NULL` | Correto (Preserva lote se operador for excluído) | 🟢 OK |
| `ciclos_producao` | `forno_id` | `fornos` | `RESTRICT` | Correto (Impede apagar forno com histórico de fornada) | 🟢 OK |
| `ciclos_producao` | `lote_madeira_id` | `lotes_madeira`| `RESTRICT` | Correto (Impede apagar matéria-prima já consumida) | 🟢 OK |
| `pedidos` | `unidade_id` | `unidades` | `CASCADE` | Risco de perda de faturamento | 🟡 Atenção |
| `transportes` | `pedido_id` | `pedidos` | `CASCADE` | Aceitável | 🟢 OK |

---

## 3. Análise de Índices e Performance

### Índices Existentes Bem Posicionados:
* `@@index([empresaId])` em `unidades`
* `@@index([unidadeId])` em `usuarios`, `fornos`, `lotes_madeira`, `ciclos_producao`, `estoques`, `pedidos` e `registros_emissoes`.
* `@@index([fornoId, dataHora(sort: Desc)])` em `medicoes_sensores` (Crucial para buscar a última leitura de temperatura rapidamente).
* `@@unique([email])` em `usuarios`.
* `@@unique([codigo])` em `unidades`, `fornos`, `sensores`, `lotes_madeira`, `ciclos_producao` e `pedidos`.

### Índices Faltantes que Devem Ser Criados:
1. `medicoes_sensores(dataHora)`: Falta índice isolado por data para consultas de período e agregação mensal.
2. `lotes_madeira(dataEntrada DESC)`: A listagem de matéria-prima ordena por data de chegada; sem esse índice, fará *Seq Scan* (leitura sequencial) em toda a tabela.
3. `transportes(status)`: A tela de frotas filtra constantemente por `status = 'em_transito'`; falta índice nesse campo.
4. `usuarios(status)`: Para verificação de contas ativas no login.

---

## 4. Tipos Inadequados & Oportunidades de Ajuste

1. **`status` de Usuário e Transporte como `TEXT` em vez de `ENUM`:**  
   Enquanto `PapelUsuario`, `StatusForno`, `StatusLote`, `EtapaCiclo` e `StatusPedido` são enums tipados no PostgreSQL, os campos:
   * `usuarios.status` (está como `TEXT NOT NULL DEFAULT 'ativo'`)
   * `transportes.status` (está como `TEXT NOT NULL DEFAULT 'pendente'`)
   * `sensores.status` (está como `TEXT NOT NULL DEFAULT 'ativo'`)
   Ficaram como simples strings, permitindo que valores inválidos (como `"actve"` ou `"emtransito"`) sejam gravados acidentalmente.
2. **`medicoes_sensores.temperatura` como `DECIMAL(6,2)`:**  
   Em bancos de alta frequência de escrita (Time Series), armazenar medições térmicas como `DECIMAL` consome até 8 bytes por valor no PostgreSQL e é processado por software em vez de hardware. O tipo `REAL` (Float 4 bytes) é muito mais eficiente para telemetria térmica com precisão de 1 casa decimal (ex: `412.5°C`).

---

## 5. Tabelas e Campos que Deveriam Existir

### A. Tabela `auditoria_operacoes` (Compliance & ISO 14001)
Registra quem fez o quê, em qual data e os valores anteriores em formato JSON.

### B. Tabela `tokens_recuperacao` (Segurança)
Para fluxo seguro de "Esqueci minha senha" com token criptográfico temporário.

### C. Tabela `notificacoes` (Alertas)
Para centralizar avisos não lidos do sino do cabeçalho.

### D. Tabela `fornecedores_madeira` (Rastreabilidade)
Para cadastro fiscal e ambiental de produtores florestais (DOF, CNPJ, Certificação FSC).

### E. Campos Faltantes em Tabelas Existentes:
* `lotes_madeira`: `numero_dof` (DOF do IBAMA), `nota_fiscal`.
* `fornos`: `data_ultima_reforma`, `total_horas_fogo`.
* `estoques`: `umidade_atual_perc`, `temperatura_pilha`.
* `transportes`: `peso_tara_kg`, `peso_bruto_kg`, `peso_liquido_kg`, `numero_ticket_balanca`.
