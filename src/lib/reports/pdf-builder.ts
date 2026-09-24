import jsPDF from "jspdf";
import autoTable, { type UserOptions } from "jspdf-autotable";
import type { ReportKPI } from "./types";

export interface PDFReportOptions {
  title: string;
  subtitle?: string;
  periodLabel: string;
  unitName?: string;
  documentCode?: string;
  responsible?: string;
  orientation?: "p" | "l" | "portrait" | "landscape";
  kpis?: ReportKPI[];
}

export class PDFReportBuilder {
  private doc: jsPDF;
  private orientation: "portrait" | "landscape";
  private pageWidth: number;
  private pageHeight: number;
  private currentY: number;

  constructor(options: PDFReportOptions) {
    this.orientation =
      options.orientation === "l" || options.orientation === "landscape"
        ? "landscape"
        : "portrait";

    this.doc = new jsPDF({
      orientation: this.orientation,
      unit: "mm",
      format: "a4",
    });

    this.pageWidth = this.doc.internal.pageSize.getWidth();
    this.pageHeight = this.doc.internal.pageSize.getHeight();
    this.currentY = 10;

    this.renderHeader(options);
    if (options.kpis && options.kpis.length > 0) {
      this.renderKPICards(options.kpis);
    }
  }

  private renderHeader(options: PDFReportOptions) {
    const margin = 12;
    const bannerHeight = 26;

    // Fundo do cabeçalho institucional (Carvão Profundo #151310)
    this.doc.setFillColor(21, 19, 16);
    this.doc.roundedRect(
      margin,
      this.currentY,
      this.pageWidth - margin * 2,
      bannerHeight,
      2,
      2,
      "F"
    );

    // Barra lateral de destaque em Brasa (#C86B32)
    this.doc.setFillColor(200, 107, 50);
    this.doc.rect(margin, this.currentY, 3.5, bannerHeight, "F");

    // Marca Principal: CARVOTRACK — MONITORAMENTO INDUSTRIAL
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(10.5);
    this.doc.setTextColor(255, 255, 255);
    this.doc.text("CARVOTRACK — MONITORAMENTO INDUSTRIAL", margin + 7, this.currentY + 6.8);

    // Nome do Relatório em Âmbar
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(9.2);
    this.doc.setTextColor(217, 154, 69);
    this.doc.text(`Relatório: ${options.title}`, margin + 7, this.currentY + 13.5);

    // Subtítulo descritivo
    if (options.subtitle) {
      this.doc.setFont("helvetica", "normal");
      this.doc.setFontSize(6.5);
      this.doc.setTextColor(180, 175, 165);
      this.doc.text(options.subtitle, margin + 7, this.currentY + 19.5);
    }

    // Metadados à Direita
    const rightX = this.pageWidth - margin - 6;
    const emitidoEm = new Date().toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const unit = options.unitName || "Unidade Industrial A";
    const responsible = options.responsible || "Sistema CARVOTRACK";

    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(6.6);
    this.doc.setTextColor(205, 200, 190);
    this.doc.text(`Período: ${options.periodLabel}`, rightX, this.currentY + 6.8, { align: "right" });
    this.doc.text(`Unidade: ${unit}`, rightX, this.currentY + 11.8, { align: "right" });
    this.doc.text(`Gerado em: ${emitidoEm}`, rightX, this.currentY + 16.8, { align: "right" });
    this.doc.text(`Responsável: ${responsible}`, rightX, this.currentY + 21.8, { align: "right" });

    this.currentY += bannerHeight + 4.0;
  }

  private renderKPICards(kpis: ReportKPI[]) {
    const margin = 12;
    const availableWidth = this.pageWidth - margin * 2;
    const gap = 3.5;
    const cardWidth = (availableWidth - gap * (kpis.length - 1)) / kpis.length;
    const cardHeight = 16.0;

    kpis.forEach((kpi, index) => {
      const cardX = margin + index * (cardWidth + gap);

      // Card Background
      this.doc.setFillColor(246, 247, 249);
      this.doc.setDrawColor(218, 222, 228);
      this.doc.roundedRect(cardX, this.currentY, cardWidth, cardHeight, 1.5, 1.5, "FD");

      // Borda decorativa lateral
      if (index === 0) {
        this.doc.setFillColor(200, 107, 50); // Brasa
      } else if (index === 1) {
        this.doc.setFillColor(132, 155, 98); // Verde
      } else if (index === 2) {
        this.doc.setFillColor(217, 154, 69); // Âmbar
      } else {
        this.doc.setFillColor(70, 130, 200); // Azul
      }
      this.doc.rect(cardX, this.currentY, 1.8, cardHeight, "F");

      // Rótulo Superior
      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(6.2);
      this.doc.setTextColor(100, 105, 115);
      this.doc.text(kpi.label.toUpperCase(), cardX + 3.8, this.currentY + 4.5);

      // Valor de Destaque
      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(9.5);
      this.doc.setTextColor(21, 19, 16);
      this.doc.text(kpi.value, cardX + 3.8, this.currentY + 10.2);

      // Subtexto explicativo
      if (kpi.subtext) {
        this.doc.setFont("helvetica", "normal");
        this.doc.setFontSize(5.6);
        this.doc.setTextColor(125, 130, 140);
        this.doc.text(kpi.subtext, cardX + 3.8, this.currentY + 14.0);
      }
    });

    this.currentY += cardHeight + 4.0;
  }

  public addSectionTitle(title: string, subtitle?: string) {
    const margin = 12;

    if (this.currentY > this.pageHeight - 32) {
      this.doc.addPage();
      this.currentY = 12;
    }

    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(8.5);
    this.doc.setTextColor(21, 19, 16);
    this.doc.text(title, margin, this.currentY + 3.5);

    this.doc.setDrawColor(200, 107, 50);
    this.doc.setLineWidth(0.35);
    this.doc.line(margin, this.currentY + 4.8, margin + 30, this.currentY + 4.8);

    if (subtitle) {
      this.doc.setFont("helvetica", "normal");
      this.doc.setFontSize(6.5);
      this.doc.setTextColor(105, 110, 120);
      this.doc.text(subtitle, margin, this.currentY + 8.5);
      this.currentY += 11.0;
    } else {
      this.currentY += 7.5;
    }
  }

  public addTable(options: UserOptions) {
    const margin = 12;
    autoTable(this.doc, {
      startY: this.currentY,
      margin: { left: margin, right: margin, bottom: 15 },
      theme: "plain",
      styles: {
        font: "helvetica",
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: [21, 19, 16],
        textColor: [255, 255, 255],
        font: "helvetica",
        fontStyle: "bold",
        fontSize: 6.8,
        cellPadding: 2.2,
        halign: "left",
      },
      bodyStyles: {
        textColor: [35, 35, 35],
        font: "helvetica",
        fontSize: 6.5,
        cellPadding: 1.8,
        lineColor: [225, 228, 232],
        lineWidth: 0.1,
      },
      alternateRowStyles: {
        fillColor: [250, 251, 252],
      },
      footStyles: {
        fillColor: [236, 239, 243],
        textColor: [15, 15, 15],
        font: "helvetica",
        fontStyle: "bold",
        fontSize: 6.8,
        cellPadding: 2.2,
      },
      ...options,
    });

    const finalY = (this.doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY;
    if (finalY) {
      this.currentY = finalY + 4.5;
    }
  }

  public addExecutiveSummaryGrid(items: { label: string; value: string; detail?: string }[]) {
    const margin = 12;
    const availableWidth = this.pageWidth - margin * 2;
    const cols = 2;
    const colWidth = (availableWidth - 6) / cols;
    const itemHeight = 11.5;
    const rows = Math.ceil(items.length / cols);
    const boxHeight = rows * itemHeight + 5;

    if (this.currentY + boxHeight > this.pageHeight - 20) {
      this.doc.addPage();
      this.currentY = 12;
    }

    // Box de fundo
    this.doc.setFillColor(249, 250, 252);
    this.doc.setDrawColor(220, 224, 230);
    this.doc.roundedRect(margin, this.currentY, availableWidth, boxHeight, 1.5, 1.5, "FD");

    items.forEach((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = margin + 4 + col * (colWidth + 6);
      const y = this.currentY + 4.5 + row * itemHeight;

      // Rótulo à esquerda
      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(6.4);
      this.doc.setTextColor(85, 90, 100);
      this.doc.text(item.label + ":", x, y);

      // Posição de início do valor calculada proporcionalmente ao espaço da coluna
      const valX = x + colWidth * 0.52;

      // Valor
      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(7.0);
      this.doc.setTextColor(21, 19, 16);
      this.doc.text(item.value, valX, y);

      // Detalhe explicativo após o valor
      if (item.detail) {
        const valWidth = this.doc.getTextWidth(item.value);
        this.doc.setFont("helvetica", "normal");
        this.doc.setFontSize(5.8);
        this.doc.setTextColor(120, 125, 135);
        this.doc.text(`(${item.detail})`, valX + valWidth + 1.8, y);
      }
    });

    this.currentY += boxHeight + 4.5;
  }

  public addNotesBox(title: string, notes: string[]) {
    const margin = 12;
    const width = this.pageWidth - margin * 2;
    const boxHeight = 5 + notes.length * 3.6;

    if (this.currentY + boxHeight > this.pageHeight - 20) {
      this.doc.addPage();
      this.currentY = 12;
    }

    this.doc.setFillColor(248, 249, 251);
    this.doc.setDrawColor(218, 222, 228);
    this.doc.roundedRect(margin, this.currentY, width, boxHeight, 1.5, 1.5, "FD");

    this.doc.setFillColor(132, 155, 98); // Verde Ambiental
    this.doc.rect(margin, this.currentY, 1.5, boxHeight, "F");

    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(6.8);
    this.doc.setTextColor(21, 19, 16);
    this.doc.text(title, margin + 4, this.currentY + 4);

    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(6.0);
    this.doc.setTextColor(75, 80, 90);

    notes.forEach((note, i) => {
      this.doc.text(`• ${note}`, margin + 4, this.currentY + 7.2 + i * 3.4);
    });

    this.currentY += boxHeight + 4.5;
  }

  public addSignatureBlock() {
    const margin = 12;
    const width = this.pageWidth - margin * 2;
    const blockHeight = 17;

    if (this.currentY + blockHeight > this.pageHeight - 16) {
      this.doc.addPage();
      this.currentY = 12;
    }

    const colWidth = (width - 20) / 2;
    const sigY = this.currentY + 10.5;

    // Assinatura 1
    this.doc.setDrawColor(180, 185, 195);
    this.doc.setLineWidth(0.2);
    this.doc.line(margin + 10, sigY, margin + 10 + colWidth - 20, sigY);

    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(6.2);
    this.doc.setTextColor(40, 40, 40);
    this.doc.text("Responsável Técnico / Engenharia de Produção", margin + 10 + (colWidth - 20) / 2, sigY + 3.2, { align: "center" });

    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(5.5);
    this.doc.setTextColor(120, 125, 135);
    this.doc.text("Sistema CARVOTRACK — Controle Industrial", margin + 10 + (colWidth - 20) / 2, sigY + 5.8, { align: "center" });

    // Assinatura 2
    const col2X = margin + colWidth + 20;
    this.doc.line(col2X + 10, sigY, col2X + 10 + colWidth - 20, sigY);

    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(6.2);
    this.doc.setTextColor(40, 40, 40);
    this.doc.text("Auditoria Operacional & Controle de Qualidade", col2X + 10 + (colWidth - 20) / 2, sigY + 3.2, { align: "center" });

    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(5.5);
    this.doc.setTextColor(120, 125, 135);
    this.doc.text("Conformidade Operacional & Rastreabilidade", col2X + 10 + (colWidth - 20) / 2, sigY + 5.8, { align: "center" });

    this.currentY += blockHeight + 2;
  }

  private applyFooters() {
    const totalPages = this.doc.getNumberOfPages();
    const margin = 12;

    for (let i = 1; i <= totalPages; i++) {
      this.doc.setPage(i);

      // Linha divisória do rodapé
      this.doc.setDrawColor(220, 224, 230);
      this.doc.setLineWidth(0.2);
      this.doc.line(margin, this.pageHeight - 8, this.pageWidth - margin, this.pageHeight - 8);

      // Texto do Rodapé obrigatório
      this.doc.setFont("helvetica", "normal");
      this.doc.setFontSize(5.8);
      this.doc.setTextColor(110, 115, 125);

      this.doc.text(
        "Documento gerado automaticamente pelo CARVOTRACK. Os indicadores são calculados a partir dos dados registrados no sistema.",
        margin,
        this.pageHeight - 4.5
      );

      this.doc.setFont("helvetica", "bold");
      this.doc.text(
        `Página ${i} de ${totalPages}`,
        this.pageWidth - margin,
        this.pageHeight - 4.5,
        { align: "right" }
      );
    }
  }

  public getBlob(): Blob {
    this.applyFooters();
    return this.doc.output("blob");
  }

  public download(filename: string) {
    this.applyFooters();
    if (typeof window !== "undefined") {
      this.doc.save(filename);
    }
  }
}
