-- ==============================================================================
-- CARVOTRACK - BANCO DE DADOS POSTGRESQL (100% PT-BR)
-- Modelagem Industrial: Empresas, Unidades, Usuários, Fornos, Sensores,
-- Lotes de Madeira, Ciclos de Produção (Fornadas), Estoques, Pedidos e Emissões.
-- ==============================================================================

-- 1. DROP DAS TABELAS E SCHEMAS ANTERIORES (LIMPEZA COMPLETA)
DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO public;

-- 2. ENUMS (PT-BR)
CREATE TYPE "PapelUsuario" AS ENUM ('admin', 'gestor', 'engenheiro', 'operador', 'logistica', 'visualizador');
CREATE TYPE "StatusForno" AS ENUM ('livre', 'carregando', 'secagem', 'carbonizacao', 'produzindo', 'resfriamento', 'finalizado', 'manutencao', 'alerta', 'desativado');
CREATE TYPE "StatusLote" AS ENUM ('disponivel', 'carbonizacao', 'finalizado', 'cancelado');
CREATE TYPE "EtapaCiclo" AS ENUM ('secagem', 'carbonizacao', 'resfriamento', 'finalizado');
CREATE TYPE "StatusPedido" AS ENUM ('pendente', 'aprovado', 'produzindo', 'pronto', 'em_transito', 'entregue', 'cancelado');

-- 3. TABELA DE EMPRESAS
CREATE TABLE "empresas" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "razao_social" TEXT,
    "cnpj" TEXT,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,
    "deletado_em" TIMESTAMP(3),

    CONSTRAINT "empresas_pkey" PRIMARY KEY ("id")
);

-- 4. TABELA DE UNIDADES INDUSTRIAIS (CARVOARIAS)
CREATE TABLE "unidades" (
    "id" TEXT NOT NULL,
    "empresa_id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "cidade" TEXT,
    "estado" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,
    "deletado_em" TIMESTAMP(3),

    CONSTRAINT "unidades_pkey" PRIMARY KEY ("id")
);

-- 5. TABELA DE USUÁRIOS
CREATE TABLE "usuarios" (
    "id" TEXT NOT NULL,
    "unidade_id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha_hash" TEXT,
    "papel" "PapelUsuario" NOT NULL DEFAULT 'operador',
    "iniciais_avatar" TEXT,
    "avatar_url" TEXT,
    "telefone" TEXT,
    "idade" INTEGER,
    "genero" TEXT,
    "escala_trabalho" TEXT,
    "descricao" TEXT,
    "data_admissao" TIMESTAMP(3),
    "contato_emergencia" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ativo',
    "ultimo_acesso" TIMESTAMP(3),
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,
    "deletado_em" TIMESTAMP(3),

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- 6. TABELA DE FORNOS
CREATE TABLE "fornos" (
    "id" TEXT NOT NULL,
    "unidade_id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "localizacao" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "capacidade_kg" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "modelo" TEXT,
    "tipo" TEXT,
    "status" "StatusForno" NOT NULL DEFAULT 'livre',
    "temperatura_atual" DECIMAL(6,2),
    "temperatura_alvo" DECIMAL(6,2),
    "percentual_progresso" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "etapa_atual" TEXT,
    "inicio_operacao" TIMESTAMP(3),
    "previsao_fim" TIMESTAMP(3),
    "sensor_online" BOOLEAN NOT NULL DEFAULT false,
    "ultima_atualizacao_sensor" TIMESTAMP(3),
    "total_fornadas" INTEGER NOT NULL DEFAULT 0,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,
    "deletado_em" TIMESTAMP(3),

    CONSTRAINT "fornos_pkey" PRIMARY KEY ("id")
);

-- 7. TABELA DE SENSORES IOT
CREATE TABLE "sensores" (
    "id" TEXT NOT NULL,
    "forno_id" TEXT,
    "nome" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "tipo" TEXT,
    "fabricante" TEXT,
    "modelo" TEXT,
    "numero_serie" TEXT,
    "unidade_medida" TEXT NOT NULL DEFAULT '°C',
    "precisao" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ativo',
    "observacoes" TEXT,
    "ultima_leitura" DECIMAL(6,2),
    "ultima_comunicacao" TIMESTAMP(3),
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,
    "deletado_em" TIMESTAMP(3),

    CONSTRAINT "sensores_pkey" PRIMARY KEY ("id")
);

-- 8. TABELA DE MEDIÇÕES TEMPORAIS DE TEMPERATURA
CREATE TABLE "medicoes_sensores" (
    "id" TEXT NOT NULL,
    "forno_id" TEXT NOT NULL,
    "sensor_id" TEXT,
    "ciclo_producao_id" TEXT,
    "temperatura" DECIMAL(6,2) NOT NULL,
    "data_hora" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "medicoes_sensores_pkey" PRIMARY KEY ("id")
);

-- 9. TABELA DE EVENTOS DO FORNO
CREATE TABLE "eventos_fornos" (
    "id" TEXT NOT NULL,
    "forno_id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT,
    "tipo" TEXT NOT NULL DEFAULT 'info',
    "data_hora" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "eventos_fornos_pkey" PRIMARY KEY ("id")
);

-- 10. TABELA DE LOTES DE MADEIRA
CREATE TABLE "lotes_madeira" (
    "id" TEXT NOT NULL,
    "unidade_id" TEXT NOT NULL,
    "operador_id" TEXT,
    "codigo" TEXT NOT NULL,
    "tipo_madeira" TEXT NOT NULL,
    "origem_madeira" TEXT,
    "fornecedor" TEXT,
    "data_entrada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "volume_m3" DECIMAL(10,2) NOT NULL,
    "peso_inicial_kg" DECIMAL(10,2) NOT NULL,
    "umidade" DECIMAL(5,2) NOT NULL,
    "peso_final_kg" DECIMAL(10,2),
    "rendimento_percentual" DECIMAL(5,2),
    "status" "StatusLote" NOT NULL DEFAULT 'disponivel',
    "percentual_progresso" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "iniciado_em" TIMESTAMP(3),
    "previsao_fim" TIMESTAMP(3),
    "finalizado_em" TIMESTAMP(3),
    "observacoes" TEXT,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,
    "deletado_em" TIMESTAMP(3),

    CONSTRAINT "lotes_madeira_pkey" PRIMARY KEY ("id")
);

-- 11. TABELA DE CICLOS DE PRODUÇÃO (FORNADAS / CARBONIZAÇÃO)
CREATE TABLE "ciclos_producao" (
    "id" TEXT NOT NULL,
    "unidade_id" TEXT NOT NULL,
    "forno_id" TEXT NOT NULL,
    "lote_madeira_id" TEXT NOT NULL,
    "operador_id" TEXT,
    "codigo" TEXT NOT NULL,
    "etapa" "EtapaCiclo" NOT NULL DEFAULT 'secagem',
    "percentual_progresso" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "madeira_consumida_kg" DECIMAL(10,2) NOT NULL,
    "carvao_produzido_kg" DECIMAL(10,2),
    "rendimento_percentual" DECIMAL(5,2),
    "iniciado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "previsao_fim" TIMESTAMP(3),
    "finalizado_em" TIMESTAMP(3),
    "observacoes" TEXT,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,
    "deletado_em" TIMESTAMP(3),

    CONSTRAINT "ciclos_producao_pkey" PRIMARY KEY ("id")
);

-- 12. TABELA DE ESTOQUE
CREATE TABLE "estoques" (
    "id" TEXT NOT NULL,
    "unidade_id" TEXT NOT NULL,
    "tipo_item" TEXT NOT NULL,
    "categoria" TEXT,
    "quantidade_kg" DECIMAL(12,2) NOT NULL,
    "volume_m3" DECIMAL(10,2),
    "localizacao" TEXT,
    "ultima_atualizacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,
    "deletado_em" TIMESTAMP(3),

    CONSTRAINT "estoques_pkey" PRIMARY KEY ("id")
);

-- 13. TABELA DE PEDIDOS DE CLIENTES
CREATE TABLE "pedidos" (
    "id" TEXT NOT NULL,
    "unidade_id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "nome_cliente" TEXT NOT NULL,
    "contato_cliente" TEXT,
    "tipo_produto" TEXT NOT NULL,
    "peso_kg" DECIMAL(10,2) NOT NULL,
    "preco_unitario" DECIMAL(10,2) NOT NULL,
    "valor_total" DECIMAL(12,2),
    "data_solicitacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "prazo_entrega" TIMESTAMP(3),
    "status" "StatusPedido" NOT NULL DEFAULT 'pendente',
    "observacoes" TEXT,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,
    "deletado_em" TIMESTAMP(3),

    CONSTRAINT "pedidos_pkey" PRIMARY KEY ("id")
);

-- 14. TABELA DE TRANSPORTES E LOGÍSTICA
CREATE TABLE "transportes" (
    "id" TEXT NOT NULL,
    "pedido_id" TEXT NOT NULL,
    "transportadora" TEXT,
    "placa_veiculo" TEXT,
    "nome_motorista" TEXT,
    "data_saida" TIMESTAMP(3),
    "data_entrega" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'pendente',
    "origem_lat" DOUBLE PRECISION,
    "origem_lng" DOUBLE PRECISION,
    "destino_lat" DOUBLE PRECISION,
    "destino_lng" DOUBLE PRECISION,
    "codigo_rastreio" TEXT,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,
    "deletado_em" TIMESTAMP(3),

    CONSTRAINT "transportes_pkey" PRIMARY KEY ("id")
);

-- 15. TABELA DE REGISTROS DE EMISSÕES DE CARBONO
CREATE TABLE "registros_emissoes" (
    "id" TEXT NOT NULL,
    "unidade_id" TEXT NOT NULL,
    "periodo_inicio" TIMESTAMP(3) NOT NULL,
    "periodo_fim" TIMESTAMP(3) NOT NULL,
    "co2_emitido_kg" DECIMAL(12,2) NOT NULL,
    "co2_evitado_kg" DECIMAL(12,2) NOT NULL,
    "saldo_carbono_kg" DECIMAL(12,2) NOT NULL,
    "status_conformidade" TEXT NOT NULL DEFAULT 'conforme',
    "certificado" BOOLEAN NOT NULL DEFAULT false,
    "orgao_certificador" TEXT,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,
    "deletado_em" TIMESTAMP(3),

    CONSTRAINT "registros_emissoes_pkey" PRIMARY KEY ("id")
);

-- ─── ÍNDICES DE PERFORMANCE E UNICIDADE ──────────────────────────────────────

CREATE UNIQUE INDEX "empresas_cnpj_key" ON "empresas"("cnpj");
CREATE UNIQUE INDEX "unidades_codigo_key" ON "unidades"("codigo");
CREATE INDEX "unidades_empresa_id_idx" ON "unidades"("empresa_id");

CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");
CREATE INDEX "usuarios_unidade_id_idx" ON "usuarios"("unidade_id");
CREATE INDEX "usuarios_email_idx" ON "usuarios"("email");

CREATE UNIQUE INDEX "fornos_codigo_key" ON "fornos"("codigo");
CREATE INDEX "fornos_unidade_id_idx" ON "fornos"("unidade_id");
CREATE INDEX "fornos_status_idx" ON "fornos"("status");

CREATE UNIQUE INDEX "sensores_codigo_key" ON "sensores"("codigo");
CREATE UNIQUE INDEX "sensores_numero_serie_key" ON "sensores"("numero_serie");
CREATE INDEX "sensores_forno_id_idx" ON "sensores"("forno_id");

CREATE INDEX "medicoes_sensores_forno_id_data_hora_idx" ON "medicoes_sensores"("forno_id", "data_hora" DESC);
CREATE INDEX "medicoes_sensores_sensor_id_idx" ON "medicoes_sensores"("sensor_id");
CREATE INDEX "medicoes_sensores_ciclo_producao_id_idx" ON "medicoes_sensores"("ciclo_producao_id");

CREATE INDEX "eventos_fornos_forno_id_data_hora_idx" ON "eventos_fornos"("forno_id", "data_hora" DESC);

CREATE UNIQUE INDEX "lotes_madeira_codigo_key" ON "lotes_madeira"("codigo");
CREATE INDEX "lotes_madeira_unidade_id_idx" ON "lotes_madeira"("unidade_id");
CREATE INDEX "lotes_madeira_status_idx" ON "lotes_madeira"("status");

CREATE UNIQUE INDEX "ciclos_producao_codigo_key" ON "ciclos_producao"("codigo");
CREATE INDEX "ciclos_producao_unidade_id_idx" ON "ciclos_producao"("unidade_id");
CREATE INDEX "ciclos_producao_forno_id_idx" ON "ciclos_producao"("forno_id");
CREATE INDEX "ciclos_producao_lote_madeira_id_idx" ON "ciclos_producao"("lote_madeira_id");
CREATE INDEX "ciclos_producao_etapa_idx" ON "ciclos_producao"("etapa");

CREATE INDEX "estoques_unidade_id_idx" ON "estoques"("unidade_id");
CREATE INDEX "estoques_tipo_item_idx" ON "estoques"("tipo_item");

CREATE UNIQUE INDEX "pedidos_codigo_key" ON "pedidos"("codigo");
CREATE INDEX "pedidos_unidade_id_idx" ON "pedidos"("unidade_id");
CREATE INDEX "pedidos_status_idx" ON "pedidos"("status");

CREATE INDEX "transportes_pedido_id_idx" ON "transportes"("pedido_id");
CREATE INDEX "registros_emissoes_unidade_id_idx" ON "registros_emissoes"("unidade_id");

-- ─── CHAVES ESTRANGEIRAS E INTEGRIDADE RELACIONAL ─────────────────────────────

ALTER TABLE "unidades" ADD CONSTRAINT "unidades_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_unidade_id_fkey" FOREIGN KEY ("unidade_id") REFERENCES "unidades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "fornos" ADD CONSTRAINT "fornos_unidade_id_fkey" FOREIGN KEY ("unidade_id") REFERENCES "unidades"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "sensores" ADD CONSTRAINT "sensores_forno_id_fkey" FOREIGN KEY ("forno_id") REFERENCES "fornos"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "medicoes_sensores" ADD CONSTRAINT "medicoes_sensores_forno_id_fkey" FOREIGN KEY ("forno_id") REFERENCES "fornos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "medicoes_sensores" ADD CONSTRAINT "medicoes_sensores_sensor_id_fkey" FOREIGN KEY ("sensor_id") REFERENCES "sensores"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "medicoes_sensores" ADD CONSTRAINT "medicoes_sensores_ciclo_producao_id_fkey" FOREIGN KEY ("ciclo_producao_id") REFERENCES "ciclos_producao"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "eventos_fornos" ADD CONSTRAINT "eventos_fornos_forno_id_fkey" FOREIGN KEY ("forno_id") REFERENCES "fornos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "lotes_madeira" ADD CONSTRAINT "lotes_madeira_unidade_id_fkey" FOREIGN KEY ("unidade_id") REFERENCES "unidades"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "lotes_madeira" ADD CONSTRAINT "lotes_madeira_operador_id_fkey" FOREIGN KEY ("operador_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ciclos_producao" ADD CONSTRAINT "ciclos_producao_unidade_id_fkey" FOREIGN KEY ("unidade_id") REFERENCES "unidades"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ciclos_producao" ADD CONSTRAINT "ciclos_producao_forno_id_fkey" FOREIGN KEY ("forno_id") REFERENCES "fornos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ciclos_producao" ADD CONSTRAINT "ciclos_producao_lote_madeira_id_fkey" FOREIGN KEY ("lote_madeira_id") REFERENCES "lotes_madeira"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ciclos_producao" ADD CONSTRAINT "ciclos_producao_operador_id_fkey" FOREIGN KEY ("operador_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "estoques" ADD CONSTRAINT "estoques_unidade_id_fkey" FOREIGN KEY ("unidade_id") REFERENCES "unidades"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_unidade_id_fkey" FOREIGN KEY ("unidade_id") REFERENCES "unidades"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "transportes" ADD CONSTRAINT "transportes_pedido_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "registros_emissoes" ADD CONSTRAINT "registros_emissoes_unidade_id_fkey" FOREIGN KEY ("unidade_id") REFERENCES "unidades"("id") ON DELETE CASCADE ON UPDATE CASCADE;
