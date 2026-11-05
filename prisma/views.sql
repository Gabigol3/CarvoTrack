-- ==============================================================================
-- CARVOTRACK - VIEWS DE RELATÓRIOS E CONSULTAS ANALÍTICAS
-- Views: Logística e Pedidos, Estoque de Madeira, Eficiência/Rendimento e Alertas de Sensores
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. EFICIÊNCIA / RENDIMENTO DE PRODUÇÃO
-- ------------------------------------------------------------------------------
CREATE OR REPLACE VIEW "vw_relatorio_rendimento_producao" AS
SELECT 
    cp."id" AS "ciclo_id",
    cp."codigo" AS "codigo_ciclo",
    e."nome" AS "empresa",
    u."nome" AS "unidade",
    f."codigo" AS "codigo_forno",
    f."modelo" AS "modelo_forno",
    lm."codigo" AS "codigo_lote",
    lm."tipo_madeira",
    lm."umidade" AS "umidade_madeira_pct",
    cp."iniciado_em",
    cp."finalizado_em",
    ROUND((EXTRACT(EPOCH FROM (cp."finalizado_em" - cp."iniciado_em")) / 3600)::numeric, 2) AS "duracao_total_horas",
    cp."madeira_consumida_kg",
    COALESCE(cp."carvao_produzido_kg", 0) AS "carvao_produzido_kg",
    ROUND(
        CASE 
            WHEN cp."madeira_consumida_kg" > 0 
            THEN (cp."carvao_produzido_kg" / cp."madeira_consumida_kg") * 100 
            ELSE 0 
        END, 2
    ) AS "rendimento_calculado_pct",
    cp."rendimento_percentual" AS "rendimento_declarado_pct",
    (
        SELECT ROUND(AVG(ms."temperatura"), 2)
        FROM "medicoes_sensores" ms
        WHERE ms."ciclo_producao_id" = cp."id"
    ) AS "temperatura_media_c",
    (
        SELECT MAX(ms."temperatura")
        FROM "medicoes_sensores" ms
        WHERE ms."ciclo_producao_id" = cp."id"
    ) AS "temperatura_maxima_c",
    usr."nome" AS "operador_responsavel"
FROM "ciclos_producao" cp
INNER JOIN "fornos" f ON f."id" = cp."forno_id" AND f."deletado_em" IS NULL
INNER JOIN "lotes_madeira" lm ON lm."id" = cp."lote_madeira_id" AND lm."deletado_em" IS NULL
INNER JOIN "unidades" u ON u."id" = cp."unidade_id" AND u."deletado_em" IS NULL
INNER JOIN "empresas" e ON e."id" = u."empresa_id" AND e."deletado_em" IS NULL
LEFT JOIN "usuarios" usr ON usr."id" = cp."operador_id" AND usr."deletado_em" IS NULL
WHERE cp."deletado_em" IS NULL;

-- ------------------------------------------------------------------------------
-- 2. AUDITORIA E ALERTAS DE SENSORES IOT
-- ------------------------------------------------------------------------------
CREATE OR REPLACE VIEW "vw_auditoria_sensores_alertas" AS
SELECT 
    e."nome" AS "empresa",
    u."nome" AS "unidade",
    f."codigo" AS "codigo_forno",
    f."status"::text AS "status_forno",
    s."id" AS "sensor_id",
    s."codigo" AS "codigo_sensor",
    s."modelo" AS "modelo_sensor",
    s."status" AS "status_sensor",
    s."ultima_leitura",
    s."unidade_medida",
    s."ultima_comunicacao",
    ROUND((EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - s."ultima_comunicacao")) / 60)::numeric, 1) AS "minutos_sem_comunicacao",
    CASE 
        WHEN s."ultima_comunicacao" IS NULL OR s."ultima_comunicacao" < (CURRENT_TIMESTAMP - INTERVAL '30 minutes')
        THEN true 
        ELSE false 
    END AS "sensor_offline",
    (
        SELECT COUNT(*)
        FROM "eventos_fornos" ef
        WHERE ef."forno_id" = f."id"
          AND ef."tipo" IN ('alerta', 'erro', 'critico')
          AND ef."data_hora" >= (CURRENT_TIMESTAMP - INTERVAL '24 hours')
    ) AS "qtd_alertas_forno_24h"
FROM "sensores" s
INNER JOIN "fornos" f ON f."id" = s."forno_id" AND f."deletado_em" IS NULL
INNER JOIN "unidades" u ON u."id" = f."unidade_id" AND u."deletado_em" IS NULL
INNER JOIN "empresas" e ON e."id" = u."empresa_id" AND e."deletado_em" IS NULL
WHERE s."deletado_em" IS NULL;

-- ------------------------------------------------------------------------------
-- 3. BALANÇO DE ESTOQUE DE MADEIRA
-- ------------------------------------------------------------------------------
CREATE OR REPLACE VIEW "vw_estoque_madeira_patio" AS
SELECT 
    e."nome" AS "empresa",
    u."nome" AS "unidade",
    lm."tipo_madeira",
    COUNT(lm."id") AS "total_lotes_cadastrados",
    SUM(lm."volume_m3") AS "volume_total_m3",
    SUM(lm."peso_inicial_kg") AS "massa_total_recebida_kg",
    ROUND(AVG(lm."umidade"), 2) AS "umidade_media_pct",
    SUM(CASE WHEN lm."status"::text = 'disponivel' THEN lm."peso_inicial_kg" ELSE 0 END) AS "massa_disponivel_patio_kg",
    SUM(CASE WHEN lm."status"::text = 'disponivel' THEN lm."volume_m3" ELSE 0 END) AS "volume_disponivel_patio_m3",
    SUM(CASE WHEN lm."status"::text = 'carbonizacao' THEN lm."peso_inicial_kg" ELSE 0 END) AS "massa_em_carbonizacao_kg",
    SUM(CASE WHEN lm."status"::text = 'finalizado' THEN lm."peso_inicial_kg" ELSE 0 END) AS "massa_finalizada_kg"
FROM "lotes_madeira" lm
INNER JOIN "unidades" u ON u."id" = lm."unidade_id" AND u."deletado_em" IS NULL
INNER JOIN "empresas" e ON e."id" = u."empresa_id" AND e."deletado_em" IS NULL
WHERE lm."deletado_em" IS NULL
GROUP BY e."nome", u."nome", lm."tipo_madeira";

-- ------------------------------------------------------------------------------
-- 4. LOGÍSTICA, EXPEDIÇÃO E ATENDIMENTO DE PEDIDOS
-- ------------------------------------------------------------------------------
CREATE OR REPLACE VIEW "vw_pedidos_logistica_expedicao" AS
SELECT 
    p."id" AS "pedido_id",
    p."codigo" AS "codigo_pedido",
    e."nome" AS "empresa",
    u."nome" AS "unidade_expedicao",
    p."nome_cliente",
    p."contato_cliente",
    p."tipo_produto",
    p."peso_kg" AS "peso_solicitado_kg",
    p."preco_unitario",
    p."valor_total",
    p."status"::text AS "status_pedido",
    p."data_solicitacao",
    p."prazo_entrega",
    CASE 
        WHEN p."status"::text NOT IN ('entregue', 'cancelado') AND CURRENT_TIMESTAMP > p."prazo_entrega" 
        THEN true 
        ELSE false 
    END AS "em_atraso",
    t."transportadora",
    t."placa_veiculo",
    t."nome_motorista",
    t."codigo_rastreio",
    t."status"::text AS "status_transporte",
    t."data_saida",
    t."data_entrega" AS "data_entrega_real",
    (
        SELECT COALESCE(SUM(est."quantidade_kg"), 0)
        FROM "estoques" est
        WHERE est."unidade_id" = p."unidade_id"
          AND est."tipo_item" = p."tipo_produto"
          AND est."deletado_em" IS NULL
    ) AS "saldo_estoque_unidade_kg"
FROM "pedidos" p
INNER JOIN "unidades" u ON u."id" = p."unidade_id" AND u."deletado_em" IS NULL
INNER JOIN "empresas" e ON e."id" = u."empresa_id" AND e."deletado_em" IS NULL
LEFT JOIN "transportes" t ON t."pedido_id" = p."id" AND t."deletado_em" IS NULL
WHERE p."deletado_em" IS NULL;

