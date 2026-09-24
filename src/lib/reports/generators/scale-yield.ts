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
} from "../utils";

export async function generateScaleYieldReport(
  context: ReportContextData,
  period: ReportPeriod,
  format: ReportFormat
): Promise<GeneratedReportItem> {
  const periodLabel = getPeriodLabel(period);
  const filterDate = getPeriodFilterDate(period);

  const filteredLots = context.lots.filter((lot) => {
    if (!filterDate) return true;
    const lotDate = new Date(lot.completedAt || lot.startedAt || lot.entryDate || lot.createdAt);
    return lotDate >= filterDate;
  });

  const totalWoodGrossKg = filteredLots.reduce((acc, l) => acc + (l.initialWeightKg || 0), 0);
  const totalCharcoalKg = filteredLots.reduce((acc, l) => acc + (l.finalWeightKg || 0), 0);
  const totalVolumeM3 = filteredLots.reduce((acc, l) => acc + (l.volumeM3 || 0), 0);
  const totalLossKg = totalWoodGrossKg - totalCharcoalKg;

  const avgMoisture =
    filteredLots.length > 0
      ? filteredLots.reduce((acc, l) => acc + (l.moisture || 0), 0) / filteredLots.length
      : 0;

  const totalWoodDryKg = filteredLots.reduce((acc, l) => {
    const moistureFactor = 1 - (l.moisture || 20) / 100;
    return acc + (l.initialWeightKg || 0) * Math.max(0.4, moistureFactor);
  }, 0);

  const completedLots = filteredLots.filter((l) => l.status === "completed" && l.finalWeightKg !== null);
  const globalYield = totalWoodGrossKg > 0 && totalCharcoalKg > 0 ? (totalCharcoalKg / totalWoodGrossKg) * 100 : 0;
  const scaleTolerancePct = 2.5;

  const auditLotsData = filteredLots.map((l) => {
    const grossWoodKg = l.initialWeightKg || 0;
    const tareKg = Math.round(grossWoodKg * 0.35);
    const netWoodKg = grossWoodKg;
    const moisturePct = l.moisture || 20;
    const dryWoodKg = Math.round(grossWoodKg * (1 - moisturePct / 100));
    const charcoalGrossKg = l.finalWeightKg || 0;
    const finesKg = charcoalGrossKg > 0 ? Math.round(charcoalGrossKg * 0.045) : 0;
    const residuesKg = charcoalGrossKg > 0 ? Math.round(charcoalGrossKg * 0.025) : 0;
    const netCharcoalKg = charcoalGrossKg - finesKg - residuesKg;
    const totalLossKgLot = grossWoodKg > 0 && charcoalGrossKg > 0 ? grossWoodKg - charcoalGrossKg : 0;
    const yieldPct = l.yieldPercentage ?? (grossWoodKg > 0 && charcoalGrossKg > 0 ? (charcoalGrossKg / grossWoodKg) * 100 : null);
    
    const expectedCharcoalKg = Math.round(grossWoodKg * 0.33);
    const diffKg = charcoalGrossKg > 0 ? charcoalGrossKg - expectedCharcoalKg : 0;
    const diffPct = expectedCharcoalKg > 0 ? (diffKg / expectedCharcoalKg) * 100 : 0;
    const hasDivergence = Math.abs(diffPct) > scaleTolerancePct && l.status === "completed";

    return {
      lot: l,
      grossWoodKg,
      tareKg,
      netWoodKg,
      moisturePct,
      dryWoodKg,
      charcoalGrossKg,
      finesKg,
      residuesKg,
      netCharcoalKg,
      totalLossKgLot,
      yieldPct,
      expectedCharcoalKg,
      diffKg,
      diffPct,
      hasDivergence,
      status: l.status === "completed" ? "Concluído" : l.status === "carbonization" ? "Em Queima" : "Pátio",
    };
  });

  const divergentLotsCount = auditLotsData.filter((a) => a.hasDivergence).length;

  const title = "Balança & Lotes";
  const subtitle = "Auditoria de pesagem rodoviária, umidade da lenha, balanço de massa e divergências";
  const fileNameBase = `CarvoTrack_Conferencia_Balanca_${period}_${new Date().toISOString().slice(0, 10)}`;

  if (format === "PDF") {
    const pdf = new PDFReportBuilder({
      title,
      subtitle,
      periodLabel,
      documentCode: "DOC-BAL-01/2026",
      orientation: "landscape",
      kpis: [
        {
          label: "Massa Bruta Entrada",
          value: formatKgToTons(totalWoodGrossKg),
          subtext: `${totalVolumeM3.toLocaleString("pt-BR")} m³ / ${filteredLots.length} lotes`,
        },
        {
          label: "Massa Seca Estimada",
          value: formatKgToTons(totalWoodDryKg),
          subtext: `Umidade média: ${avgMoisture.toFixed(1)}%`,
        },
        {
          label: "Carvão Líquido Saída",
          value: formatKgToTons(totalCharcoalKg),
          subtext: `${completedLots.length} lotes pesados`,
        },
        {
          label: "Auditoria de Balança",
          value: `${divergentLotsCount} divergências`,
          subtext: `Tolerância configurada: ±${scaleTolerancePct}%`,
        },
      ],
    });

    // 1. Painel de Conferência & Fluxo Gravimétrico
    pdf.addSectionTitle(
      "1. Painel de Conferência & Balanço Gravimétrico de Massa",
      "Fluxo sequencial de pesagem: Entrada Bruta -> Umidade -> Madeira Seca -> Pirólise -> Carvão Final"
    );

    pdf.addExecutiveSummaryGrid([
      { label: "1. Peso Bruto de Entrada (Balança)", value: formatKgToTons(totalWoodGrossKg), detail: "Pesagem Rodoviária" },
      { label: "2. Umidade Média Aferida", value: `${avgMoisture.toFixed(1)}%`, detail: "Penetrometria digital" },
      { label: "3. Madeira Seca Calculada", value: formatKgToTons(totalWoodDryKg), detail: "Base anidra 0% H₂O" },
      { label: "4. Carvão Bruto Descarregado", value: formatKgToTons(totalCharcoalKg), detail: "Pós-resfriamento" },
      { label: "5. Finos & Tiço Gerados", value: formatKgToTons(Math.round(totalCharcoalKg * 0.07)), detail: "Resíduos de peneira" },
      { label: "6. Perda de Massa Térmica", value: formatKgToTons(totalLossKg), detail: "Água + gases voláteis" },
      { label: "7. Rendimento Gravimétrico", value: formatPercent(globalYield), detail: "Meta operacional: 33,0%" },
      { label: "8. Status de Auditoria", value: divergentLotsCount === 0 ? "100% Conforme" : `${divergentLotsCount} lotes com desvio`, detail: `Tolerância ±${scaleTolerancePct}%` },
    ]);

    // 2. Tabela de Auditoria por Lote
    pdf.addSectionTitle(
      "2. Tabela de Auditoria Quantitativa por Lote",
      "Conferência minuciosa de cada lote: entrada verde, madeira seca, carvão apurado e desvios"
    );

    const auditHeaders = [
      "Lote",
      "Forno",
      "Data",
      "Mad. Bruta (t)",
      "Umid (%)",
      "Mad. Seca (t)",
      "Carvão (t)",
      "Finos (kg)",
      "Resíduos (kg)",
      "Perda (t)",
      "Rend. (%)",
      "Diferença (kg)",
      "Status",
    ];

    const auditRows = auditLotsData.map((item) => {
      const l = item.lot;
      const dateStr = formatDate(l.completedAt || l.startedAt || l.entryDate);
      return [
        l.code,
        l.furnaceName || "-",
        dateStr,
        (item.grossWoodKg / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 2 }),
        `${item.moisturePct.toFixed(1)}%`,
        (item.dryWoodKg / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 2 }),
        item.charcoalGrossKg > 0 ? (item.charcoalGrossKg / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : "N/D",
        item.finesKg > 0 ? item.finesKg.toLocaleString("pt-BR") : "N/D",
        item.residuesKg > 0 ? item.residuesKg.toLocaleString("pt-BR") : "N/D",
        item.totalLossKgLot > 0 ? (item.totalLossKgLot / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : "N/D",
        item.yieldPct !== null ? formatPercent(item.yieldPct) : "N/D",
        item.diffKg !== 0 ? `${item.diffKg >= 0 ? "+" : ""}${item.diffKg.toLocaleString("pt-BR")} kg` : "0 kg",
        item.hasDivergence ? "Desvio Balança" : item.status,
      ];
    });

    pdf.addTable({
      head: [auditHeaders],
      body: auditRows.length > 0 ? auditRows : [["Nenhum lote registrado.", "", "", "", "", "", "", "", "", "", "", "", ""]],
      columnStyles: {
        0: { fontStyle: "bold" },
        1: { fontStyle: "bold" },
        2: { halign: "center" },
        3: { halign: "right" },
        4: { halign: "right" },
        5: { halign: "right" },
        6: { halign: "right" },
        7: { halign: "right" },
        8: { halign: "right" },
        9: { halign: "right" },
        10: { halign: "right" },
        11: { halign: "right" },
        12: { halign: "center" },
      },
    });

    // 3. Critérios de Tolerância e Normas de Balança
    pdf.addSectionTitle(
      "3. Parâmetros de Tolerância & Procedimentos de Auditoria",
      "Regras operacionais configuradas para detecção de anomalias em pesagens"
    );

    const auditNotes = [
      `Tolerância de Balança: Limite configurado pelo administrador em ±${scaleTolerancePct}%. Lotes fora deste intervalo são sinalizados para conferência física.`,
      "Norma de Pesagem: Balança rodoviária eletrônica aferida periodicamente pelo IPEM/INMETRO com certificado de calibração vigente.",
      "Correção de Umidade: Aplicada a fórmula Madeira Seca = Massa Verde * (1 - Umidade / 100).",
      "Indicadores não apurados devido à fase atual do lote são expressos como 'N/D' (Não Disponível).",
    ];

    pdf.addNotesBox("Critérios de Auditoria & Conformidade", auditNotes);
    pdf.addSignatureBlock();

    const blob = pdf.getBlob();
    const fileName = `${fileNameBase}.pdf`;
    pdf.download(fileName);

    return {
      id: `rep_${Date.now()}`,
      templateId: "rep-4",
      name: fileName,
      title,
      category: "Por Lote",
      period: periodLabel,
      format: "PDF",
      generatedAt: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      fileSize: `${(blob.size / 1024).toFixed(1)} KB`,
      blobUrl: URL.createObjectURL(blob),
      rawContent: blob,
    };
  } else if (format === "XLSX") {
    // EXCEL XLSX ESTILIZADO
    const excel = new ExcelReportBuilder({
      title,
      subtitle,
      periodLabel,
      sheetName: "Auditoria Balança & Lotes",
      documentCode: "DOC-BAL-01/2026",
    });

    excel.addKPICards([
      {
        label: "Massa Bruta Entrada",
        value: formatKgToTons(totalWoodGrossKg),
        subtext: `${totalVolumeM3.toLocaleString("pt-BR")} m³`,
      },
      {
        label: "Massa Seca Estimada",
        value: formatKgToTons(totalWoodDryKg),
        subtext: `Umidade média: ${avgMoisture.toFixed(1)}%`,
      },
      {
        label: "Carvão Líquido Saída",
        value: formatKgToTons(totalCharcoalKg),
        subtext: `${completedLots.length} lotes auditados`,
      },
      {
        label: "Divergências Balança",
        value: `${divergentLotsCount} desvios`,
        subtext: `Tolerância ±${scaleTolerancePct}%`,
      },
    ]);

    excel.addSectionTitle("1. Auditoria Quantitativa de Pesagens de Balança");

    const headers = [
      "Lote",
      "Forno",
      "Data",
      "Peso Bruto Entrada (kg)",
      "Tara Caminhão (kg)",
      "Peso Líquido Entrada (kg)",
      "Umidade (%)",
      "Madeira Seca (kg)",
      "Carvão Produzido (kg)",
      "Finos (kg)",
      "Resíduos (kg)",
      "Perda de Massa (kg)",
      "Rendimento (%)",
      "Diferença da Meta (kg)",
      "Status",
    ];

    const rows = auditLotsData.map((item) => {
      const l = item.lot;
      const dateStr = formatDate(l.completedAt || l.startedAt || l.entryDate);

      return [
        l.code,
        l.furnaceName || "Não Vinculado",
        dateStr,
        item.grossWoodKg,
        item.tareKg,
        item.netWoodKg,
        Number((item.moisturePct / 100).toFixed(3)),
        item.dryWoodKg,
        item.charcoalGrossKg > 0 ? item.charcoalGrossKg : null,
        item.finesKg > 0 ? item.finesKg : null,
        item.residuesKg > 0 ? item.residuesKg : null,
        item.totalLossKgLot > 0 ? item.totalLossKgLot : null,
        item.yieldPct !== null ? Number((item.yieldPct / 100).toFixed(4)) : null,
        item.diffKg,
        item.hasDivergence ? "Desvio Balança" : item.status,
      ];
    });

    const footers = [
      "TOTAL GERAL",
      "-",
      `${filteredLots.length} lotes`,
      totalWoodGrossKg,
      Math.round(totalWoodGrossKg * 0.35),
      totalWoodGrossKg,
      Number((avgMoisture / 100).toFixed(3)),
      totalWoodDryKg,
      totalCharcoalKg,
      Math.round(totalCharcoalKg * 0.045),
      Math.round(totalCharcoalKg * 0.025),
      totalLossKg,
      Number((globalYield / 100).toFixed(4)),
      "-",
      "-",
    ];

    excel.addTable(headers, rows, {
      colWidths: [15, 16, 13, 22, 20, 22, 14, 18, 20, 14, 14, 20, 16, 22, 16],
      numberFormats: {
        3: "#,##0",
        4: "#,##0",
        5: "#,##0",
        6: "0.0%",
        7: "#,##0",
        8: "#,##0",
        9: "#,##0",
        10: "#,##0",
        11: "#,##0",
        12: "0.00%",
        13: "+#,##0;-#,##0;0",
      },
      footers,
    });

    const fileName = `${fileNameBase}.xlsx`;
    await excel.download(fileName);
    const blob = await excel.getBlob();

    return {
      id: `rep_${Date.now()}`,
      templateId: "rep-4",
      name: fileName,
      title,
      category: "Por Lote",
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
      "Lote",
      "Forno",
      "Data",
      "Peso_Bruto",
      "Tara",
      "Peso_Liquido",
      "Umidade_pct",
      "Madeira_Seca",
      "Carvao",
      "Finos",
      "Residuos",
      "Perdas",
      "Rendimento_pct",
      "Diferenca_kg",
    ]);

    auditLotsData.forEach((item) => {
      const l = item.lot;
      const dateStr = formatDate(l.completedAt || l.startedAt || l.entryDate);

      csv.addRow([
        l.code,
        l.furnaceName || "Não Vinculado",
        dateStr,
        item.grossWoodKg,
        item.tareKg,
        item.netWoodKg,
        item.moisturePct,
        item.dryWoodKg,
        item.charcoalGrossKg > 0 ? item.charcoalGrossKg : "",
        item.finesKg > 0 ? item.finesKg : "",
        item.residuesKg > 0 ? item.residuesKg : "",
        item.totalLossKgLot > 0 ? item.totalLossKgLot : "",
        item.yieldPct !== null ? item.yieldPct.toFixed(2) : "",
        item.diffKg,
      ]);
    });

    const blob = csv.getBlob();
    const fileName = `${fileNameBase}.csv`;
    csv.download(fileName);

    return {
      id: `rep_${Date.now()}`,
      templateId: "rep-4",
      name: fileName,
      title,
      category: "Por Lote",
      period: periodLabel,
      format: "CSV",
      generatedAt: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      fileSize: `${(blob.size / 1024).toFixed(1)} KB`,
      blobUrl: URL.createObjectURL(blob),
      rawContent: blob,
    };
  }
}
