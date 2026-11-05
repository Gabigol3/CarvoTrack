import { prisma } from "../src/lib/prisma";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const filePath = path.join(process.cwd(), "prisma", "views.sql");
  const sql = fs.readFileSync(filePath, "utf-8");

  console.log("Aplicando views analíticas no PostgreSQL Neon...");
  await prisma.$executeRawUnsafe(sql);
  console.log("✓ SQL das Views executado com sucesso!");

  // Verificando dados retornados por cada view
  const v1 = await prisma.$queryRawUnsafe<any[]>(`SELECT count(*) as total FROM "vw_relatorio_rendimento_producao"`);
  const v2 = await prisma.$queryRawUnsafe<any[]>(`SELECT count(*) as total FROM "vw_auditoria_sensores_alertas"`);
  const v3 = await prisma.$queryRawUnsafe<any[]>(`SELECT count(*) as total FROM "vw_estoque_madeira_patio"`);
  const v4 = await prisma.$queryRawUnsafe<any[]>(`SELECT count(*) as total FROM "vw_pedidos_logistica_expedicao"`);

  console.log("Validação das Views no Banco de Dados:");
  console.log("- vw_relatorio_rendimento_producao:", v1[0]?.total ?? 0, "registros");
  console.log("- vw_auditoria_sensores_alertas:", v2[0]?.total ?? 0, "sensores monitorados");
  console.log("- vw_estoque_madeira_patio:", v3[0]?.total ?? 0, "grupos de estoque");
  console.log("- vw_pedidos_logistica_expedicao:", v4[0]?.total ?? 0, "pedidos rastreados");
}

main()
  .catch((e) => {
    console.error("Erro ao aplicar views:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

