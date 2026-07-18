import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@conectafe.app" },
    update: { isPlatformAdmin: true },
    create: {
      name: "Admin ConectaFé",
      email: "admin@conectafe.app",
      username: "admin",
      isPlatformAdmin: true,
      member: {
        create: {
          displayName: "Admin ConectaFé",
        },
      },
    },
  });

  const adminMember = await prisma.member.findUnique({
    where: { userId: adminUser.id },
  });

  const testUser = await prisma.user.upsert({
    where: { email: "teste@conectafe.app" },
    update: {
      name: "Usuário Teste",
      username: "teste",
    },
    create: {
      name: "Usuário Teste",
      email: "teste@conectafe.app",
      username: "teste",
      member: {
        create: {
          displayName: "Usuário Teste",
          city: "São Paulo",
          denomination: "Batista",
        },
      },
    },
  });

  let testMember = await prisma.member.findUnique({
    where: { userId: testUser.id },
  });

  if (!testMember) {
    testMember = await prisma.member.create({
      data: {
        userId: testUser.id,
        displayName: "Usuário Teste",
        city: "São Paulo",
        denomination: "Batista",
      },
    });
  }

  const churchData = {
    name: "Igreja Batista do Centro",
    address: "Rua Augusta, 1500 - Centro, São Paulo - SP",
    city: "São Paulo",
    denomination: "Batista",
    description: "Uma igreja acolhedora no coração de São Paulo.",
    status: "APPROVED" as const,
  };

  let church = await prisma.church.findFirst({
    where: { name: churchData.name },
  });

  if (!church) {
    church = await prisma.church.create({
      data: churchData,
    });

    if (adminMember) {
      await prisma.churchAdmin.create({
        data: {
          userId: adminUser.id,
          churchId: church.id,
          role: "MASTER",
        },
      });
    }
  }

  const church2Data = {
    name: "Comunidade Cristã Esperança",
    address: "Av. Paulista, 1000 - Bela Vista, São Paulo - SP",
    city: "São Paulo",
    denomination: "Evangélica",
    description: "Comunidade vibrante com foco em jovens.",
    status: "APPROVED" as const,
  };

  let church2 = await prisma.church.findFirst({
    where: { name: church2Data.name },
  });

  if (!church2) {
    church2 = await prisma.church.create({
      data: church2Data,
    });
  }

  const pendingChurchData = {
    name: "Igreja Aguardando Aprovação",
    address: "Rua Exemplo, 123 - Centro, Rio de Janeiro - RJ",
    city: "Rio de Janeiro",
    denomination: "Católica",
    description: "Igreja recentemente cadastrada, aguardando aprovação.",
    status: "PENDING" as const,
  };

  const pendingChurch = await prisma.church.findFirst({
    where: { name: pendingChurchData.name },
  });

  if (!pendingChurch) {
    await prisma.church.create({ data: pendingChurchData });
  }

  const seriesTitle = "Semana de Avivamento 2026";
  const existingSeries = await prisma.eventSeries.findFirst({
    where: { title: seriesTitle, churchId: church.id },
  });

  if (!existingSeries) {
    const series = await prisma.eventSeries.create({
      data: {
        churchId: church.id,
        title: seriesTitle,
      },
    });

    await prisma.event.createMany({
      data: [
        {
          title: "Noite de Louvor",
          type: "CULTO_ESPECIAL",
          authorChurchId: church.id,
          seriesId: series.id,
          date: new Date("2026-08-01T19:00:00Z"),
          address: church.address,
          city: church.city,
        },
        {
          title: "Palestra: Propósito e Fé",
          type: "CULTO_ESPECIAL",
          authorChurchId: church.id,
          seriesId: series.id,
          date: new Date("2026-08-02T19:00:00Z"),
          address: church.address,
          city: church.city,
        },
      ],
    });
  }

  const membroEvent = await prisma.event.findFirst({
    where: { title: "Célula do Bairro" },
  });

  if (!membroEvent) {
    await prisma.event.create({
      data: {
        title: "Célula do Bairro",
        type: "CELULA",
        authorMemberId: testMember.id,
        date: new Date("2026-07-25T19:30:00Z"),
        address: "Rua das Flores, 200 - São Paulo - SP",
        city: "São Paulo",
        price: "Gratuito",
      },
    });
  }

  const existingPost = await prisma.post.findFirst({
    where: { text: { startsWith: "Olá, pessoal!" } },
  });

  if (!existingPost) {
    await prisma.post.create({
      data: {
        authorMemberId: testMember.id,
        text: "Olá, pessoal! Estou muito feliz em participar do ConectaFé. Que bênção! 🙏",
      },
    });
  }

  console.log("✅ Seed concluído.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
