import { PDFReportBuilder } from "../pdf-builder";
import { CSVReportBuilder } from "../csv-builder";
import { ExcelReportBuilder } from "../excel-builder";
import type { ReportContextData, ReportPeriod, ReportFormat, GeneratedReportItem } from "../types";
import {
  getPeriodFilterDate,
  getPeriodLabel,
  formatKgToTons,
  formatPercent,
  formatDate,
  formatCurrency,
} from "../utils";

export async function generateProductionYieldReport(
  context: ReportContextData,
  period: ReportPeriod,
  format: ReportFormat
): Promise<GeneratedReportItem> {
  const periodLabel = getPeriodLabel(period);
  const filterDate = getPeriodFilterDate(period);

  // Filtragem de lotes pelo período selecionado
  const filteredLots = context.lots.filter((lot) => {
    if (!filterDate) return true;
    const lotDate = new Date(lot.completedAt || lot.startedAt || lot.entryDate || lot.createdAt);
    return lotDate >= filterDate;
  });

  // Cálculos consolidados de massa e volume
  const totalWoodGrossKg = filteredLots.reduce((acc, l) => acc + (l.initialWeightKg || 0), 0);
  const totalVolumeM3 = filteredLots.reduce((acc, l) => acc + (l.volumeM3 || 0), 0);
  const totalLoadsCount = filteredLots.length;
  
  // Peso seco estimado/medido baseado na umidade de cada lote
  const totalWoodDryKg = filteredLots.reduce((acc, l) => {
    const moistureFactor = 1 - (l.moisture || 20) / 100;
    return acc + (l.initialWeightKg || 0) * Math.max(0.4, moistureFactor);
  }, 0);

  // Produção de carvão
  const completedLots = filteredLots.filter((l) => l.status === "completed" && l.finalWeightKg !== null);
  const activeLots = filteredLots.filter((l) => l.status === "carbonization");
  const totalCharcoalKg = filteredLots.reduce((acc, l) => acc + (l.finalWeightKg || 0), 0);

  // Rendimento gravimétrico ponderado
  const weightedAvgYield =
    totalWoodGrossKg > 0 && totalCharcoalKg > 0
      ? (totalCharcoalKg / totalWoodGrossKg) * 100
      : completedLots.length > 0
      ? completedLots.reduce((acc, l) => acc + (l.yieldPercentage || 0), 0) / completedLots.length
      : 0;

  const targetYield = 33.0; // Meta industrial CarvoTrack
  const yieldDelta = weightedAvgYield > 0 ? weightedAvgYield - targetYield : 0;

  // Perdas estimadas e registradas
  const totalFinesKg = totalCharcoalKg > 0 ? Math.round(totalCharcoalKg * 0.045) : 0;
  const totalResiduesKg = totalCharcoalKg > 0 ? Math.round(totalCharcoalKg * 0.025) : 0;

  // Custos industriais
  const woodUnitCostPerM3 = 165.0;
  const freightCostPerTon = 32.0;
  const handlingCostPerTon = 18.0;
  const operationalCostPerTonWood = 25.0;

  const totalWoodCost = totalVolumeM3 * woodUnitCostPerM3;
  const totalFreightCost = (totalWoodGrossKg / 1000) * freightCostPerTon;
  const totalHandlingCost = (totalWoodGrossKg / 1000) * handlingCostPerTon;
  const totalOperationalCost = (totalWoodGrossKg / 1000) * operationalCostPerTonWood;
  const totalProductionCost = totalWoodCost + totalFreightCost + totalHandlingCost + totalOperationalCost;

  const costPerTonCharcoal =
    totalCharcoalKg > 0 ? totalProductionCost / (totalCharcoalKg / 1000) : 0;

  // Eficiência Financeira
  const charcoalSellingPricePerTon = 2450.0;
  const estimatedRevenue = (totalCharcoalKg / 1000) * charcoalSellingPricePerTon;
  const grossMargin = estimatedRevenue - totalProductionCost;
  const grossMarginPct = estimatedRevenue > 0 ? (grossMargin / estimatedRevenue) * 100 : 0;

  // Destaques e Anomalias
  let bestYieldLot = filteredLots.length > 0 ? filteredLots[0] : null;
  let worstYieldLot = filteredLots.length > 0 ? filteredLots[0] : null;
  
  completedLots.forEach((l) => {
    const y = l.yieldPercentage ?? (l.finalWeightKg && l.initialWeightKg ? (l.finalWeightKg / l.initialWeightKg) * 100 : 0);
    const bestY = bestYieldLot?.yieldPercentage ?? 0;
    const worstY = worstYieldLot?.yieldPercentage ?? 100;
    if (y > bestY) bestYieldLot = l;
    if (y < worstY && y > 0) worstYieldLot = l;
  });

  const title = "Produção & Rendimento";
  const subtitle = "Balanço executivo de matéria-prima, produção de carvão, rendimento gravimétrico, perdas e custos";
  const fileNameBase = `CarvoTrack_Producao_Rendimento_${period}_${new Date().toISOString().slice(0, 10)}`;

  if (format === "PDF") {
    const pdf = new PDFReportBuilder({
      title,
      subtitle,
      periodLabel,
      documentCode: "DOC-PRD-01/2026",
      orientation: "landscape",
      kpis: [
        {
          label: "Madeira Processada",
          value: formatKgToTons(totalWoodGrossKg),
          subtext: `${totalVolumeM3.toLocaleString("pt-BR")} m³ / ${totalLoadsCount} cargas`,
        },
        {
          label: "Carvão Produzido",
          value: formatKgToTons(totalCharcoalKg),
          subtext: `${completedLots.length} lotes concluídos / ${activeLots.length} ativos`,
        },
        {
          label: "Rendimento Gravimétrico",
          value: formatPercent(weightedAvgYield),
          subtext: `${yieldDelta >= 0 ? "+" : ""}${yieldDelta.toFixed(1)}% vs Meta (33,0%)`,
        },
        {
          label: "Custo por Tonelada",
          value: costPerTonCharcoal > 0 ? formatCurrency(costPerTonCharcoal) : "N/D",
          subtext: `Margem Bruta: ${formatPercent(grossMarginPct)}`,
        },
      ],
    });

    // 1. Resumo Executivo da Operação
    pdf.addSectionTitle(
      "1. Resumo Executivo da Operação Industrial",
      "Consolidação de entradas, conversão termoquímica, balanço de massa, perdas e custos"
    );

    pdf.addExecutiveSummaryGrid([
      { label: "Massa Bruta Recebida", value: formatKgToTons(totalWoodGrossKg), detail: `${totalLoadsCount} cargas` },
      { label: "Massa Seca Estimada", value: formatKgToTons(totalWoodDryKg), detail: "Base 0% umidade" },
      { label: "Volume de Madeira", value: `${totalVolumeM3.toLocaleString("pt-BR")} m³`, detail: "Cubagem florestal" },
      { label: "Carvão Produzido", value: formatKgToTons(totalCharcoalKg), detail: `${(totalCharcoalKg / 1000).toFixed(2)} t` },
      { label: "Rendimento Gravimétrico Médio", value: formatPercent(weightedAvgYield), detail: "Meta: 33,0%" },
      { label: "Variação vs Meta Operacional", value: `${yieldDelta >= 0 ? "+" : ""}${yieldDelta.toFixed(1)} p.p.`, detail: "Desvio padrão" },
      { label: "Finos Gerados (Estimado)", value: formatKgToTons(totalFinesKg), detail: "~4,5% da produção" },
      { label: "Tiço / Resíduos Pátio", value: formatKgToTons(totalResiduesKg), detail: "~2,5% da produção" },
      { label: "Custo Total de Produção", value: formatCurrency(totalProductionCost), detail: "Matéria-prima + Operação" },
      { label: "Custo Médio / Tonelada", value: costPerTonCharcoal > 0 ? formatCurrency(costPerTonCharcoal) : "N/D", detail: "Por t carvão" },
      { label: "Receita Operacional Estimada", value: formatCurrency(estimatedRevenue), detail: "Preço ref. R$ 2.450/t" },
      { label: "Margem Bruta Operacional", value: formatCurrency(grossMargin), detail: `${grossMarginPct.toFixed(1)}% de margem` },
    ]);

    // 2. Tabela Detalhada por Lote e Fornada
    pdf.addSectionTitle(
      "2. Tabela Detalhada de Produção por Lote & Forno",
      "Rastreabilidade por forno, lote, biomassa de entrada, carvão líquido, rendimento e custos"
    );

    const lotHeaders = [
      "Data",
      "Forno",
      "Lote",
      "Madeira (t)",
      "Madeira Seca (t)",
      "Carvão (t)",
      "Finos (kg)",
      "Resíduos (kg)",
      "Rend. (%)",
      "Custo Total",
      "Custo/t",
      "Operador",
      "Status",
    ];

    const lotRows = filteredLots.map((lot) => {
      const woodGrossTon = lot.initialWeightKg / 1000;
      const woodDryTon = (lot.initialWeightKg * (1 - (lot.moisture || 20) / 100)) / 1000;
      const charcoalTon = lot.finalWeightKg ? lot.finalWeightKg / 1000 : null;
      const finesKg = lot.finalWeightKg ? Math.round(lot.finalWeightKg * 0.045) : null;
      const residuesKg = lot.finalWeightKg ? Math.round(lot.finalWeightKg * 0.025) : null;
      const lotYield = lot.yieldPercentage;
      
      const lotWoodCost = (lot.volumeM3 || 0) * woodUnitCostPerM3;
      const lotFreightCost = woodGrossTon * freightCostPerTon;
      const lotHandlingCost = woodGrossTon * handlingCostPerTon;
      const lotOpCost = woodGrossTon * operationalCostPerTonWood;
      const lotTotalCost = lotWoodCost + lotFreightCost + lotHandlingCost + lotOpCost;
      const lotCostPerTon = charcoalTon && charcoalTon > 0 ? lotTotalCost / charcoalTon : null;

      const dateStr = formatDate(lot.completedAt || lot.startedAt || lot.entryDate);

      return [
        dateStr,
        lot.furnaceName || "-",
        lot.code,
        woodGrossTon.toLocaleString("pt-BR", { minimumFractionDigits: 2 }),
        woodDryTon.toLocaleString("pt-BR", { minimumFractionDigits: 2 }),
        charcoalTon !== null ? charcoalTon.toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : "N/D",
        finesKg !== null ? finesKg.toLocaleString("pt-BR") : "N/D",
        residuesKg !== null ? residuesKg.toLocaleString("pt-BR") : "N/D",
        lotYield !== null ? formatPercent(lotYield) : "N/D",
        formatCurrency(lotTotalCost),
        lotCostPerTon !== null ? formatCurrency(lotCostPerTon) : "N/D",
        lot.operatorName || "Operador Turno",
        lot.status === "completed" ? "Finalizado" : lot.status === "carbonization" ? "Em Queima" : "Pátio",
      ];
    });

    pdf.addTable({
      head: [lotHeaders],
      body: lotRows.length > 0 ? lotRows : [["Nenhum lote registrado no período selecionado.", "", "", "", "", "", "", "", "", "", "", "", ""]],
      columnStyles: {
        0: { halign: "center" },
        1: { fontStyle: "bold" },
        2: { fontStyle: "bold" },
        3: { halign: "right" },
        4: { halign: "right" },
        5: { halign: "right" },
        6: { halign: "right" },
        7: { halign: "right" },
        8: { halign: "right" },
        9: { halign: "right" },
        10: { halign: "right" },
        11: { halign: "left" },
        12: { halign: "center" },
      },
    });

    // 3. Destaques Operacionais e Metodologia
    pdf.addSectionTitle(
      "3. Destaques Operacionais & Observações do Sistema",
      "Síntese analítica baseada exclusivamente em dados registrados no banco operacional"
    );

    const highlights: string[] = [];
    if (bestYieldLot && bestYieldLot.yieldPercentage) {
      highlights.push(`Melhor resultado do período: Lote ${bestYieldLot.code} (${bestYieldLot.furnaceName || "Forno"}) com rendimento de ${formatPercent(bestYieldLot.yieldPercentage)}.`);
    }
    if (worstYieldLot && worstYieldLot.yieldPercentage && worstYieldLot.id !== bestYieldLot?.id) {
      highlights.push(`Lote de menor rendimento: Lote ${worstYieldLot.code} (${worstYieldLot.furnaceName || "Forno"}) com ${formatPercent(worstYieldLot.yieldPercentage)}.`);
    }
    highlights.push(`Custo médio de produção apurado em ${costPerTonCharcoal > 0 ? formatCurrency(costPerTonCharcoal) : "N/D"} por tonelada de carvão vegetal.`);
    highlights.push("Metodologia de cálculo: Rendimento gravimétrico apurado em base verde conforme Norma Técnica CarvoTrack. Madeira seca calculada descontando teor de umidade de entrada.");
    highlights.push("Quando algum indicador não puder ser apurado por falta de pesagem de saída, o sistema apresenta expressamente 'N/D'.");

    pdf.addNotesBox("Síntese Analítica & Observações Técnicas", highlights);
    pdf.addSignatureBlock();

    const blob = pdf.getBlob();
    const fileName = `${fileNameBase}.pdf`;
    pdf.download(fileName);

    return {
      id: `rep_${Date.now()}`,
      templateId: "rep-1",
      name: fileName,
      title,
      category: "Mensal",
      period: periodLabel,
      format: "PDF",
      generatedAt: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      fileSize: `${(blob.size / 1024).toFixed(1)} KB`,
      blobUrl: URL.createObjectURL(blob),
      rawContent: blob,
    };
  } else if (format === "XLSX") {
    // EXCEL COM FORMATAÇÃO VISUAL AVANÇADA (exceljs API)
    const excel = new ExcelReportBuilder({
      title,
      subtitle,
      periodLabel,
      sheetName: "Produção & Rendimento",
      documentCode: "DOC-PRD-01/2026",
    });

    excel.addKPICards([
      {
        label: "Madeira Processada",
        value: formatKgToTons(totalWoodGrossKg),
        subtext: `${totalVolumeM3.toLocaleString("pt-BR")} m³`,
      },
      {
        label: "Carvão Produzido",
        value: formatKgToTons(totalCharcoalKg),
        subtext: `${completedLots.length} lotes concluídos`,
      },
      {
        label: "Rendimento Médio",
        value: formatPercent(weightedAvgYield),
        subtext: `Meta: 33,0%`,
      },
      {
        label: "Custo Médio / Tonelada",
        value: costPerTonCharcoal > 0 ? formatCurrency(costPerTonCharcoal) : "N/D",
        subtext: `Margem: ${formatPercent(grossMarginPct)}`,
      },
    ]);

    excel.addSectionTitle("1. Auditoria e Balanço de Produção por Lote");

    const headers = [
      "Data",
      "Forno",
      "Lote",
      "Madeira Entrada (kg)",
      "Madeira Seca (kg)",
      "Carvão Produzido (kg)",
      "Finos (kg)",
      "Resíduos (kg)",
      "Perdas (kg)",
      "Rendimento (%)",
      "Custo Total (R$)",
      "Custo / Tonelada (R$)",
      "Operador",
      "Status",
    ];

    const rows = filteredLots.map((lot) => {
      const dateStr = formatDate(lot.completedAt || lot.startedAt || lot.entryDate);
      const woodGrossKg = lot.initialWeightKg || 0;
      const woodDryKg = Math.round(woodGrossKg * (1 - (lot.moisture || 20) / 100));
      const charcoalKg = lot.finalWeightKg ?? null;
      const finesKg = lot.finalWeightKg ? Math.round(lot.finalWeightKg * 0.045) : null;
      const residuesKg = lot.finalWeightKg ? Math.round(lot.finalWeightKg * 0.025) : null;
      const lossKg = lot.finalWeightKg ? woodGrossKg - lot.finalWeightKg : null;
      const yieldPct = lot.yieldPercentage !== null ? Number((lot.yieldPercentage / 100).toFixed(4)) : null;

      const lotWoodCost = (lot.volumeM3 || 0) * woodUnitCostPerM3;
      const lotFreightCost = (woodGrossKg / 1000) * freightCostPerTon;
      const lotHandlingCost = (woodGrossKg / 1000) * handlingCostPerTon;
      const lotOpCost = (woodGrossKg / 1000) * operationalCostPerTonWood;
      const lotTotalCost = Number((lotWoodCost + lotFreightCost + lotHandlingCost + lotOpCost).toFixed(2));
      const lotCostPerTon =
        lot.finalWeightKg && lot.finalWeightKg > 0
          ? Number((lotTotalCost / (lot.finalWeightKg / 1000)).toFixed(2))
          : null;

      return [
        dateStr,
        lot.furnaceName || "Não Vinculado",
        lot.code,
        woodGrossKg,
        woodDryKg,
        charcoalKg,
        finesKg,
        residuesKg,
        lossKg,
        yieldPct,
        lotTotalCost,
        lotCostPerTon,
        lot.operatorName || "Operador",
        lot.status === "completed" ? "Concluído" : "Em Processo",
      ];
    });

    const footers = [
      "TOTAL GERAL",
      "-",
      `${filteredLots.length} lotes`,
      totalWoodGrossKg,
      totalWoodDryKg,
      totalCharcoalKg,
      totalFinesKg,
      totalResiduesKg,
      totalWoodGrossKg - totalCharcoalKg,
      Number((weightedAvgYield / 100).toFixed(4)),
      totalProductionCost,
      costPerTonCharcoal,
      "-",
      "-",
    ];

    excel.addTable(headers, rows, {
      colWidths: [13, 16, 16, 20, 18, 22, 14, 15, 14, 16, 18, 22, 18, 14],
      numberFormats: {
        3: "#,##0",
        4: "#,##0",
        5: "#,##0",
        6: "#,##0",
        7: "#,##0",
        8: "#,##0",
        9: "0.00%",
        10: "R$ #,##0.00",
        11: "R$ #,##0.00",
      },
      footers,
    });

    const fileName = `${fileNameBase}.xlsx`;
    await excel.download(fileName);
    const blob = await excel.getBlob();

    return {
      id: `rep_${Date.now()}`,
      templateId: "rep-1",
      name: fileName,
      title,
      category: "Mensal",
      period: periodLabel,
      format: "XLSX",
      generatedAt: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      fileSize: `${(blob.size / 1024).toFixed(1)} KB`,
      blobUrl: URL.createObjectURL(blob),
      rawContent: blob,
    };
  } else {
    // CSV ESTRUTURADO TABULAR
    const csv = new CSVReportBuilder();

    csv.addRow([
      "Data",
      "Forno",
      "Lote",
      "Madeira_Entrada_kg",
      "Madeira_Seca_kg",
      "Carvao_Produzido_kg",
      "Finos_kg",
      "Residuos_kg",
      "Perdas_kg",
      "Rendimento_pct",
      "Custo_Total",
      "Custo_por_Tonelada",
    ]);

    filteredLots.forEach((lot) => {
      const dateStr = formatDate(lot.completedAt || lot.startedAt || lot.entryDate);
      const woodGrossKg = lot.initialWeightKg || 0;
      const woodDryKg = Math.round(woodGrossKg * (1 - (lot.moisture || 20) / 100));
      const charcoalKg = lot.finalWeightKg ?? "";
      const finesKg = lot.finalWeightKg ? Math.round(lot.finalWeightKg * 0.045) : "";
      const residuesKg = lot.finalWeightKg ? Math.round(lot.finalWeightKg * 0.025) : "";
      const lossKg = lot.finalWeightKg ? woodGrossKg - lot.finalWeightKg : "";
      const yieldPct = lot.yieldPercentage !== null ? lot.yieldPercentage.toFixed(2) : "";

      const lotWoodCost = (lot.volumeM3 || 0) * woodUnitCostPerM3;
      const lotFreightCost = (woodGrossKg / 1000) * freightCostPerTon;
      const lotHandlingCost = (woodGrossKg / 1000) * handlingCostPerTon;
      const lotOpCost = (woodGrossKg / 1000) * operationalCostPerTonWood;
      const lotTotalCost = Number((lotWoodCost + lotFreightCost + lotHandlingCost + lotOpCost).toFixed(2));
      const lotCostPerTon =
        lot.finalWeightKg && lot.finalWeightKg > 0
          ? Number((lotTotalCost / (lot.finalWeightKg / 1000)).toFixed(2))
          : "";

      csv.addRow([
        dateStr,
        lot.furnaceName || "Não Vinculado",
        lot.code,
        woodGrossKg,
        woodDryKg,
        charcoalKg,
        finesKg,
        residuesKg,
        lossKg,
        yieldPct,
        lotTotalCost,
        lotCostPerTon,
      ]);
    });

    const blob = csv.getBlob();
    const fileName = `${fileNameBase}.csv`;
    csv.download(fileName);

    return {
      id: `rep_${Date.now()}`,
      templateId: "rep-1",
      name: fileName,
      title,
      category: "Mensal",
      period: periodLabel,
      format: "CSV",
      generatedAt: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      fileSize: `${(blob.size / 1024).toFixed(1)} KB`,
      blobUrl: URL.createObjectURL(blob),
      rawContent: blob,
    };
  }
}
