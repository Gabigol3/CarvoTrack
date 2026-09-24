import ExcelJS from "exceljs";
import type { ReportKPI } from "./types";

export interface ExcelReportOptions {
  title: string;
  subtitle?: string;
  periodLabel: string;
  unitName?: string;
  documentCode?: string;
  responsible?: string;
  sheetName?: string;
}

export interface ExcelColumnConfig {
  header: string;
  key: string;
  width?: number;
  numFmt?: string;
  alignment?: Partial<ExcelJS.Alignment>;
}

export class ExcelReportBuilder {
  private workbook: ExcelJS.Workbook;
  private worksheet: ExcelJS.Worksheet;
  private currentRow: number = 1;

  constructor(options: ExcelReportOptions) {
    this.workbook = new ExcelJS.Workbook();
    this.workbook.creator = "CARVOTRACK - Monitoramento Industrial";
    this.workbook.lastModifiedBy = options.responsible || "Sistema CARVOTRACK";
    this.workbook.created = new Date();
    this.workbook.modified = new Date();

    const sheetTitle = options.sheetName || "Relatório Consolidado";
    this.worksheet = this.workbook.addWorksheet(sheetTitle, {
      views: [{ showGridLines: true }],
      properties: { tabColor: { argb: "FFC86B32" } }, // Brasa CarvoTrack
    });

    this.renderHeader(options);
  }

  private renderHeader(options: ExcelReportOptions) {
    const ws = this.worksheet;

    // 1. Linha de Título Institucional
    ws.mergeCells(`A${this.currentRow}:H${this.currentRow}`);
    const titleCell = ws.getCell(`A${this.currentRow}`);
    titleCell.value = "CARVOTRACK — MONITORAMENTO INDUSTRIAL & GESTÃO ESG";
    titleCell.font = { name: "Arial", size: 12, bold: true, color: { argb: "FFFFFFFF" } };
    titleCell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF151310" }, // Carvão profundo
    };
    titleCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
    ws.getRow(this.currentRow).height = 26;
    this.currentRow++;

    // 2. Linha do Nome do Relatório
    ws.mergeCells(`A${this.currentRow}:H${this.currentRow}`);
    const repCell = ws.getCell(`A${this.currentRow}`);
    repCell.value = `Relatório: ${options.title.toUpperCase()}`;
    repCell.font = { name: "Arial", size: 11, bold: true, color: { argb: "FFD99A45" } }; // Âmbar
    repCell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF211E1A" },
    };
    repCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
    ws.getRow(this.currentRow).height = 22;
    this.currentRow++;

    // 3. Metadados Operacionais
    const metaRow = ws.getRow(this.currentRow);
    metaRow.height = 18;

    const unit = options.unitName || "Unidade Industrial A";
    const responsible = options.responsible || "Sistema CARVOTRACK";
    const emitidoEm = new Date().toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    ws.getCell(`A${this.currentRow}`).value = `Período: ${options.periodLabel}`;
    ws.getCell(`C${this.currentRow}`).value = `Unidade: ${unit}`;
    ws.getCell(`E${this.currentRow}`).value = `Gerado em: ${emitidoEm}`;
    ws.getCell(`G${this.currentRow}`).value = `Responsável: ${responsible}`;

    ["A", "C", "E", "G"].forEach((col) => {
      const c = ws.getCell(`${col}${this.currentRow}`);
      c.font = { name: "Arial", size: 9, bold: true, color: { argb: "FF5A5F69" } };
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF0F2F5" } };
      c.alignment = { vertical: "middle", horizontal: "left" };
    });
    ["B", "D", "F", "H"].forEach((col) => {
      const c = ws.getCell(`${col}${this.currentRow}`);
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF0F2F5" } };
    });

    this.currentRow += 2; // Espaço em branco
  }

  public addKPICards(kpis: ReportKPI[]) {
    const ws = this.worksheet;
    const startRow = this.currentRow;

    kpis.forEach((kpi, index) => {
      const colStart = index * 2 + 1;
      const colEnd = colStart + 1;
      const colLetter1 = String.fromCharCode(64 + colStart);
      const colLetter2 = String.fromCharCode(64 + colEnd);

      // Card Header
      ws.mergeCells(`${colLetter1}${startRow}:${colLetter2}${startRow}`);
      const hCell = ws.getCell(`${colLetter1}${startRow}`);
      hCell.value = kpi.label.toUpperCase();
      hCell.font = { name: "Arial", size: 8, bold: true, color: { argb: "FF6B7280" } };
      hCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF4F5F7" } };
      hCell.alignment = { horizontal: "center", vertical: "middle" };

      // Card Value
      ws.mergeCells(`${colLetter1}${startRow + 1}:${colLetter2}${startRow + 1}`);
      const vCell = ws.getCell(`${colLetter1}${startRow + 1}`);
      vCell.value = kpi.value;
      vCell.font = { name: "Arial", size: 12, bold: true, color: { argb: "FF151310" } };
      vCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF4F5F7" } };
      vCell.alignment = { horizontal: "center", vertical: "middle" };

      // Card Subtext
      if (kpi.subtext) {
        ws.mergeCells(`${colLetter1}${startRow + 2}:${colLetter2}${startRow + 2}`);
        const sCell = ws.getCell(`${colLetter1}${startRow + 2}`);
        sCell.value = kpi.subtext;
        sCell.font = { name: "Arial", size: 7.5, italic: true, color: { argb: "FF9CA3AF" } };
        sCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF4F5F7" } };
        sCell.alignment = { horizontal: "center", vertical: "middle" };
      }
    });

    this.currentRow += kpis.some((k) => k.subtext) ? 4 : 3;
  }

  public addSectionTitle(title: string, subtitle?: string) {
    const ws = this.worksheet;
    const row = ws.getRow(this.currentRow);
    row.height = 20;

    const cell = ws.getCell(`A${this.currentRow}`);
    cell.value = `▶  ${title.toUpperCase()}`;
    cell.font = { name: "Arial", size: 10, bold: true, color: { argb: "FF151310" } };
    cell.alignment = { vertical: "middle" };

    this.currentRow++;
    if (subtitle) {
      const subCell = ws.getCell(`A${this.currentRow}`);
      subCell.value = subtitle;
      subCell.font = { name: "Arial", size: 8, italic: true, color: { argb: "FF71717A" } };
      this.currentRow++;
    }
  }

  public addTable(
    headers: string[],
    rows: (string | number | boolean | null | undefined)[][],
    options?: {
      colWidths?: number[];
      numberFormats?: Record<number, string>;
      footers?: (string | number | null | undefined)[];
    }
  ) {
    const ws = this.worksheet;

    // 1. Cabeçalho da Tabela
    const headerRowIndex = this.currentRow;
    const headerRow = ws.getRow(headerRowIndex);
    headerRow.height = 22;

    headers.forEach((headerText, colIdx) => {
      const colNum = colIdx + 1;
      const cell = headerRow.getCell(colNum);
      cell.value = headerText;
      cell.font = { name: "Arial", size: 9, bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF1F1D1A" }, // Carvão Escuro
      };
      cell.alignment = { vertical: "middle", horizontal: "center" };
      cell.border = {
        top: { style: "medium", color: { argb: "FFC86B32" } }, // Linha Brasa
        bottom: { style: "thin", color: { argb: "FF3A3A3C" } },
        left: { style: "thin", color: { argb: "FF3A3A3C" } },
        right: { style: "thin", color: { argb: "FF3A3A3C" } },
      };

      // Largura da coluna
      if (options?.colWidths && options.colWidths[colIdx]) {
        ws.getColumn(colNum).width = options.colWidths[colIdx];
      } else {
        const currentW = ws.getColumn(colNum).width || 12;
        ws.getColumn(colNum).width = Math.max(currentW, headerText.length + 5, 14);
      }
    });

    this.currentRow++;

    // 2. Linhas de Dados
    rows.forEach((rowValues, rIdx) => {
      const dataRow = ws.getRow(this.currentRow);
      dataRow.height = 19;
      const isZebra = rIdx % 2 === 1;

      rowValues.forEach((val, cIdx) => {
        const cell = dataRow.getCell(cIdx + 1);
        cell.value = val === null || val === undefined ? "-" : val;
        cell.font = { name: "Arial", size: 8.5, color: { argb: "FF27272A" } };
        
        if (isZebra) {
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFF9FAFB" },
          };
        }

        cell.border = {
          bottom: { style: "thin", color: { argb: "FFE5E7EB" } },
          left: { style: "thin", color: { argb: "FFE5E7EB" } },
          right: { style: "thin", color: { argb: "FFE5E7EB" } },
        };

        // Formatação numérica
        if (typeof val === "number") {
          cell.alignment = { horizontal: "right", vertical: "middle" };
          if (options?.numberFormats && options.numberFormats[cIdx]) {
            cell.numFmt = options.numberFormats[cIdx];
          } else if (!Number.isInteger(val)) {
            cell.numFmt = "#,##0.00";
          }
        } else {
          cell.alignment = { horizontal: cIdx === 0 ? "left" : "center", vertical: "middle" };
        }
      });

      this.currentRow++;
    });

    // 3. Linha de Total / Rodapé se fornecida
    if (options?.footers) {
      const footerRow = ws.getRow(this.currentRow);
      footerRow.height = 20;

      options.footers.forEach((fVal, cIdx) => {
        const cell = footerRow.getCell(cIdx + 1);
        cell.value = fVal === null || fVal === undefined ? "" : fVal;
        cell.font = { name: "Arial", size: 9, bold: true, color: { argb: "FF111827" } };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFE5E7EB" },
        };
        cell.border = {
          top: { style: "thin", color: { argb: "FF9CA3AF" } },
          bottom: { style: "double", color: { argb: "FF111827" } },
        };
        if (typeof fVal === "number") {
          cell.alignment = { horizontal: "right", vertical: "middle" };
          if (options?.numberFormats && options.numberFormats[cIdx]) {
            cell.numFmt = options.numberFormats[cIdx];
          }
        } else {
          cell.alignment = { horizontal: "left", vertical: "middle" };
        }
      });

      this.currentRow++;
    }

    this.currentRow += 2; // Espaçamento pós-tabela
  }

  public async getBlob(): Promise<Blob> {
    const buffer = await this.workbook.xlsx.writeBuffer();
    return new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
  }

  public async download(filename: string): Promise<void> {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return;
    }
    const blob = await this.getBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }
}
