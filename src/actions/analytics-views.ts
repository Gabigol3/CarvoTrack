"use server";

import { prisma } from "@/lib/prisma";

export interface RendimentoProducaoRow {
  ciclo_id: string;
  codigo_ciclo: string;
  empresa: string;
  unidade: string;
  codigo_forno: string;
  modelo_forno: string | null;
  codigo_lote: string;
  tipo_madeira: string;
  umidade_madeira_pct: number;
  iniciado_em: Date;
  finalizado_em: Date | null;
  duracao_total_horas: number | null;
  madeira_consumida_kg: number;
  carvao_produzido_kg: number;
  rendimento_calculado_pct: number;
  rendimento_declarado_pct: number | null;
  temperatura_media_c: number | null;
  temperatura_maxima_c: number | null;
  operador_responsavel: string | null;
}

export interface AuditoriaSensoresAlertasRow {
  empresa: string;
  unidade: string;
  codigo_forno: string;
  status_forno: string;
  sensor_id: string;
  codigo_sensor: string;
  modelo_sensor: string | null;
  status_sensor: string;
  ultima_leitura: number | null;
  unidade_medida: string;
  ultima_comunicacao: Date | null;
  minutos_sem_comunicacao: number | null;
  sensor_offline: boolean;
  qtd_alertas_forno_24h: number;
}

export interface EstoqueMadeiraPatioRow {
  empresa: string;
  unidade: string;
  tipo_madeira: string;
  total_lotes_cadastrados: number;
  volume_total_m3: number;
  massa_total_recebida_kg: number;
  umidade_media_pct: number;
  massa_disponivel_patio_kg: number;
  volume_disponivel_patio_m3: number;
  massa_em_carbonizacao_kg: number;
  massa_finalizada_kg: number;
}

export interface PedidosLogisticaExpedicaoRow {
  pedido_id: string;
  codigo_pedido: string;
  empresa: string;
  unidade_expedicao: string;
  nome_cliente: string;
  contato_cliente: string | null;
  tipo_produto: string;
  peso_solicitado_kg: number;
  preco_unitario: number;
  valor_total: number | null;
  status_pedido: string;
  data_solicitacao: Date;
  prazo_entrega: Date | null;
  em_atraso: boolean;
  transportadora: string | null;
  placa_veiculo: string | null;
  nome_motorista: string | null;
  codigo_rastreio: string | null;
  status_transporte: string | null;
  data_saida: Date | null;
  data_entrega_real: Date | null;
  saldo_estoque_unidade_kg: number;
}

/**
 * Consulta a view 1: Rendimento e Eficiência de Produção
 */
export async function getRendimentoProducaoViewAction(): Promise<RendimentoProducaoRow[]> {
  try {
    const rows = await prisma.$queryRawUnsafe<RendimentoProducaoRow[]>(
      `SELECT * FROM "vw_relatorio_rendimento_producao" ORDER BY "iniciado_em" DESC`
    );
    return rows;
  } catch (error) {
    console.error("Erro ao consultar vw_relatorio_rendimento_producao:", error);
    return [];
  }
}

/**
 * Consulta a view 2: Auditoria e Alertas de Sensores IoT
 */
export async function getAuditoriaSensoresAlertasViewAction(): Promise<AuditoriaSensoresAlertasRow[]> {
  try {
    const rows = await prisma.$queryRawUnsafe<AuditoriaSensoresAlertasRow[]>(
      `SELECT * FROM "vw_auditoria_sensores_alertas" ORDER BY "sensor_offline" DESC, "minutos_sem_comunicacao" DESC NULLS LAST`
    );
    return rows;
  } catch (error) {
    console.error("Erro ao consultar vw_auditoria_sensores_alertas:", error);
    return [];
  }
}

/**
 * Consulta a view 3: Balanço de Estoque de Madeira no Pátio
 */
export async function getEstoqueMadeiraPatioViewAction(): Promise<EstoqueMadeiraPatioRow[]> {
  try {
    const rows = await prisma.$queryRawUnsafe<EstoqueMadeiraPatioRow[]>(
      `SELECT * FROM "vw_estoque_madeira_patio" ORDER BY "empresa", "unidade", "tipo_madeira"`
    );
    return rows;
  } catch (error) {
    console.error("Erro ao consultar vw_estoque_madeira_patio:", error);
    return [];
  }
}

/**
 * Consulta a view 4: Logística, Expedição e Atendimento de Pedidos
 */
export async function getPedidosLogisticaExpedicaoViewAction(): Promise<PedidosLogisticaExpedicaoRow[]> {
  try {
    const rows = await prisma.$queryRawUnsafe<PedidosLogisticaExpedicaoRow[]>(
      `SELECT * FROM "vw_pedidos_logistica_expedicao" ORDER BY "em_atraso" DESC, "data_solicitacao" DESC`
    );
    return rows;
  } catch (error) {
    console.error("Erro ao consultar vw_pedidos_logistica_expedicao:", error);
    return [];
  }
}

