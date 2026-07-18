import { prisma } from "@/lib/prisma";

export async function createEventSeries(churchId: string, title: string) {
  return prisma.eventSeries.create({
    data: { churchId, title },
  });
}

export async function getEventSeriesById(id: string) {
  return prisma.eventSeries.findUnique({
    where: { id },
    include: {
      church: { select: { id: true, name: true } },
      events: {
        orderBy: { date: "asc" },
      },
    },
  });
}

export async function listChurchSeries(churchId: string) {
  return prisma.eventSeries.findMany({
    where: { churchId },
    include: { _count: { select: { events: true } } },
    orderBy: { createdAt: "desc" },
  });
}
