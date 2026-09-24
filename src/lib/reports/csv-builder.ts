export interface CSVMetaOptions {
  title: string;
  subtitle?: string;
  periodLabel: string;
  documentCode?: string;
}

export class CSVReportBuilder {
  private rows: string[] = [];

  constructor(metadata?: CSVMetaOptions) {
    if (metadata) {
      this.addBanner(metadata);
    }
  }

  private addBanner(meta: CSVMetaOptions) {
    this.addComment("===============================================================================");
    this.addComment(" CARVOTRACK INDUSTRIAL - SISTEMA DE GESTÃO DE CARBONIZAÇÃO & ESG");
    this.addComment(` RELATÓRIO OFICIAL: ${meta.title.toUpperCase()}`);
    if (meta.subtitle) {
      this.addComment(` ESCOPO: ${meta.subtitle}`);
    }
    this.addComment(` PERÍODO DE REFERÊNCIA: ${meta.periodLabel}`);
    this.addComment(` DATA E HORA DE EMISSÃO: ${new Date().toLocaleString("pt-BR")}`);
    this.addComment(` CÓDIGO DO DOCUMENTO: ${meta.documentCode || `CVT-${new Date().getFullYear()}/${(new Date().getMonth() + 1).toString().padStart(2, "0")}`}`);
    this.addComment(" PLANTA: Unidade Industrial Integrada - Controle Operacional");
    this.addComment("===============================================================================");
    this.addBlankLine();
  }

  public addComment(text: string) {
    this.rows.push(`# ${text}`);
  }

  public addBlankLine() {
    this.rows.push("");
  }

  public addSectionHeader(title: string, note?: string) {
    this.addBlankLine();
    this.addComment(`-------------------------------------------------------------------------------`);
    this.addComment(`>>> SEÇÃO: ${title.toUpperCase()}`);
    if (note) {
      this.addComment(`    ${note}`);
    }
    this.addComment(`-------------------------------------------------------------------------------`);
  }

  public addRow(values: (string | number | boolean | null | undefined)[]) {
    const formatted = values.map((val) => {
      if (val === null || val === undefined) return "";
      
      // Se for número, converte ponto decimal para vírgula no padrão brasileiro do Excel
      if (typeof val === "number") {
        if (Number.isInteger(val)) {
          return val.toString();
        }
        return val.toString().replace(".", ",");
      }

      const str = String(val);
      // Se contiver delimitadores ou aspas, escapa com aspas duplas
      if (str.includes(";") || str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    });

    // Padrão de separador ponto e vírgula (;) adotado para Excel no Brasil
    this.rows.push(formatted.join(";"));
  }

  public addTable(
    headers: string[],
    data: (string | number | boolean | null | undefined)[][],
    footerTotal?: (string | number | boolean | null | undefined)[]
  ) {
    this.addRow(headers);
    data.forEach((row) => this.addRow(row));
    if (footerTotal) {
      this.addRow(footerTotal);
    }
  }

  public getContent(): string {
    return this.rows.join("\r\n");
  }

  public getBlob(): Blob {
    // Adiciona o caractere BOM (\uFEFF) para que o Microsoft Excel abra em UTF-8 com acentos corretos
    const bom = "\uFEFF";
    const csvContent = bom + this.getContent();
    return new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  }

  public download(filename: string) {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return;
    }
    const blob = this.getBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename.endsWith(".csv") ? filename : `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }
}
