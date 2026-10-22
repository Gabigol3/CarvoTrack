# Módulo de Configurações Gerais & Parâmetros Industriais
**Documento:** `17-CONFIGURACOES.md`  
**Data:** 21/10/2026  
**Status:** Módulo Parcialmente Implementado (Persistência Concentrada em `localStorage`)  

---

## 1. Diagnóstico do Módulo

* **Existe:** SIM (`src/app/(dashboard)/configuracoes/page.tsx`).
* **Está completo:** PARCIAL (55% implementado; 13 abas completas com interface rica, mas a maioria grava dados apenas no `localStorage` do navegador do usuário).

### As 13 Abas Existentes:
1. `dashboard`: Preferências de layout, widgets visíveis e taxa de atualização do painel.
2. `geral`: Nome da usina, fuso horário, formato de data e moeda padrão.
3. `usuarios`: Atalho para gestão de acessos e permissões.
4. `producao`: Metas mensais de produção em toneladas e limite de rendimento gravimétrico mínimo.
5. `fornos`: Padrões de curvas de temperatura e tempos de ciclo padrão por modelo de forno.
6. `madeira`: Catálogo de espécies florestais (Eucalipto Grandis, Urograndis, Citriodora, etc.).
7. `fornecedores`: Lista de produtores florestais e fornecedores de insumos.
8. `alertas`: Limiares térmicos (Temperatura de Alerta e Temperatura de Emergência).
9. `personalizacao`: Temas de cores, modo escuro e densidade visual.
10. `integracoes`: Configuração de Webhooks, chaves de API e conexões LoRaWAN/MQTT.
11. `seguranca`: Política de senhas, tempo de expiração de sessão e auditoria.
12. `logs`: Visualizador de logs de sistema e ocorrências operacionais.
13. `bancodados`: Estatísticas de conexão PostgreSQL Neon, status das tabelas e botão de migração.

---

## 2. Problemas Encontrados na Auditoria

1. **Persistência em `localStorage` em vez de PostgreSQL:**  
   No arquivo `src/lib/system-settings.ts`, as configurações operacionais críticas (catálogo de espécies de madeira, fornecedores, metas de produção e parâmetros de fornos) são gravadas com chaves como:
   * `carvotrack_woods_list_v1`
   * `carvotrack_suppliers_list_v1`
   * `carvotrack_production_targets`
   * `carvotrack_general_settings_v1`
   **Consequência grave:** Se o Engenheiro cadastrar um novo fornecedor de madeira no computador dele, o Operador no pátio não verá esse fornecedor no tablet dele, pois o `localStorage` não se comunica entre dispositivos.
2. **Ausência de Model no Prisma para Parâmetros da Planta:**  
   Não existe uma tabela `configuracoes_unidade` no schema do banco para centralizar esses parâmetros por unidade fabril.
3. **Falta de Tabela de Fornecedores Cadastrados:**  
   Fornecedores de biomassa possuem CNPJ, Inscrição Estadual, Certificação FSC e Contrato de Fornecimento. Hoje são tratados como simples strings ou itens de array em memória.

---

## 3. Melhorias e Funcionalidades a Implementar

### A. Criação da Tabela `configuracoes_unidade` no Prisma
```prisma
model ConfiguracaoUnidade {
  id                    String   @id @default(uuid())
  unidadeId             String   @unique @map("unidade_id")
  metaProducaoMensalKg  Decimal  @default(50000) @map("meta_producao_mensal_kg") @db.Decimal(12, 2)
  rendimentoMinimoAlvo  Decimal  @default(32.0) @map("rendimento_minimo_alvo") @db.Decimal(5, 2)
  temperaturaAlerta     Decimal  @default(480.0) @map("temperatura_alerta") @db.Decimal(6, 2)
  temperaturaEmergencia Decimal  @default(540.0) @map("temperatura_emergencia") @db.Decimal(6, 2)
  tempoMaximoSecagemH   Int      @default(48) @map("tempo_maximo_secagem_h")
  tempoMaximoResfriamH  Int      @default(72) @map("tempo_maximo_resfriamento_h")
  fatorEmpilhamento     Decimal  @default(0.68) @map("fator_empilhamento") @db.Decimal(4, 2)
  atualizadoEm          DateTime @updatedAt @map("atualizado_em")

  unidade Unidade @relation(fields: [unidadeId], references: [id], onDelete: Cascade)
  @@map("configuracoes_unidade")
}
```

### B. Criação da Tabela `fornecedores_madeira` no Prisma
```prisma
model FornecedorMadeira {
  id             String    @id @default(uuid())
  unidadeId      String    @map("unidade_id")
  razaoSocial    String    @map("razao_social")
  nomeFantasia   String?   @map("nome_fantasia")
  cnpj           String    @unique
  certificacao   String?   // "FSC" | "PEFC" | "NAO_CERTIFICADO"
  codigoCert     String?   @map("codigo_cert")
  cidade         String?
  estado         String?
  status         String    @default("ativo")
  criadoEm       DateTime  @default(now()) @map("criado_em")
  deletadoEm     DateTime? @map("deletado_em")

  unidade Unidade @relation(fields: [unidadeId], references: [id], onDelete: Cascade)
  @@map("fornecedores_madeira")
}
```

### C. Server Actions para Sincronização em Nuvem
* Criar `src/actions/settings.ts`:
  * `getUnitSettingsAction(unitId: string)`
  * `updateUnitSettingsAction(unitId: string, patch: Partial<ConfiguracaoUnidade>)`
  * `getSuppliersAction(unitId: string)`
  * `createSupplierAction(data: any)`
* Atualizar os componentes das abas para salvarem prioritariamente no PostgreSQL, mantendo o `localStorage` apenas como cache offline de alta velocidade.
