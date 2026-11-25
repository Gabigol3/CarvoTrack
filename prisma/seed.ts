import { prisma } from "../src/lib/prisma";
import bcrypt from "bcryptjs";

async function main() {
  console.log("Verificando integridade dos dados essenciais do sistema...");

  // 1. Garante empresa padrão
  let empresa = await prisma.empresa.findFirst({
    where: { deletadoEm: null },
  });

  if (!empresa) {
    empresa = await prisma.empresa.create({
      data: {
        nome: "CarvoTrack Bioenergia e Carvão Vegetal",
        razaoSocial: "CarvoTrack Indústria e Comércio Ltda",
        cnpj: "12.345.678/0001-90",
      },
    });
    console.log("✓ Empresa padrão criada:", empresa.nome);
  }

  // 2. Garante unidade padrão
  let unidade = await prisma.unidade.findFirst({
    where: { empresaId: empresa.id, deletadoEm: null },
  });

  if (!unidade) {
    unidade = await prisma.unidade.create({
      data: {
        empresaId: empresa.id,
        nome: "Unidade Matriz - Planta Sul",
        codigo: "UND-01",
        cidade: "Curvelo",
        estado: "MG",
        ativo: true,
      },
    });
    console.log("✓ Unidade padrão criada:", unidade.nome);
  }

  // 3. Garante usuários fundamentais com senha padrão '123456'
  const defaultPasswordHash = await bcrypt.hash("123456", 12);

  const initialUsers = [
    {
      nome: "Pedro Henrique",
      email: "pedrosilveira@carvotrack.com",
      papel: "ADMIN" as const,
      iniciaisAvatar: "PH",
    },
    {
      nome: "Gabri",
      email: "gabri@carvotrack.com",
      papel: "ADMIN" as const,
      iniciaisAvatar: "GA",
    },
    {
      nome: "Vinicius",
      email: "vinicius@carvotrack.com",
      papel: "LOGISTICA" as const,
      iniciaisAvatar: "VI",
    },
    {
      nome: "Operador Teste",
      email: "teste@gmail.com",
      papel: "OPERADOR" as const,
      iniciaisAvatar: "OP",
    },
  ];

  for (const u of initialUsers) {
    const existing = await prisma.usuario.findFirst({
      where: { email: { equals: u.email, mode: "insensitive" } },
    });

    if (!existing) {
      await prisma.usuario.create({
        data: {
          nome: u.nome,
          email: u.email.toLowerCase(),
          senhaHash: defaultPasswordHash,
          papel: u.papel,
          iniciaisAvatar: u.iniciaisAvatar,
          unidadeId: unidade.id,
          status: "ativo",
        },
      });
      console.log(`✓ Usuário criado: ${u.email} (${u.papel})`);
    } else {
      // Garante sincronia do papel
      if (existing.papel !== u.papel) {
        await prisma.usuario.update({
          where: { id: existing.id },
          data: { papel: u.papel },
        });
        console.log(`✓ Papel atualizado: ${u.email} -> ${u.papel}`);
      }
    }
  }

  console.log("Seed concluído com sucesso!");
}

main()
  .catch((e) => {
    console.error("Erro no seed:", e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
