import { prisma } from "@/lib/prisma";
import type { ChurchStatus, ChurchRole } from "@prisma/client";

export async function createChurch(data: {
  name: string;
  address: string;
  city: string;
  denomination: string;
  description?: string;
  logoUrl?: string;
  socialLinks?: Record<string, string>;
}) {
  return prisma.church.create({ data });
}

export async function getChurchById(id: string) {
  return prisma.church.findUnique({
    where: { id },
    include: {
      admins: {
        include: {
          user: {
            select: { id: true, name: true, image: true, username: true },
          },
        },
      },
      _count: { select: { follows: true, events: true } },
    },
  });
}

export async function listApprovedChurches(params: {
  city?: string;
  denomination?: string;
  search?: string;
}) {
  const where: Record<string, unknown> = { status: "APPROVED" as ChurchStatus };

  if (params.city) {
    where.city = { contains: params.city, mode: "insensitive" };
  }
  if (params.denomination) {
    where.denomination = { contains: params.denomination, mode: "insensitive" };
  }
  if (params.search) {
    where.OR = [
      { name: { contains: params.search, mode: "insensitive" } },
      { city: { contains: params.search, mode: "insensitive" } },
    ];
  }

  return prisma.church.findMany({
    where,
    select: {
      id: true,
      name: true,
      city: true,
      denomination: true,
      logoUrl: true,
      description: true,
      _count: { select: { follows: true } },
    },
    orderBy: { name: "asc" },
    take: 50,
  });
}

export async function updateChurch(
  id: string,
  data: {
    name?: string;
    address?: string;
    city?: string;
    denomination?: string;
    description?: string;
    logoUrl?: string;
    socialLinks?: Record<string, string>;
  },
) {
  return prisma.church.update({ where: { id }, data });
}

export async function listChurchAdmins(churchId: string) {
  return prisma.churchAdmin.findMany({
    where: { churchId },
    include: {
      user: {
        select: { id: true, name: true, image: true, username: true },
      },
    },
  });
}

export async function addChurchAdmin(
  churchId: string,
  userId: string,
  role: ChurchRole,
) {
  return prisma.churchAdmin.create({
    data: { churchId, userId, role },
  });
}

export async function removeChurchAdmin(churchId: string, userId: string) {
  return prisma.churchAdmin.delete({
    where: { userId_churchId: { userId, churchId } },
  });
}

export async function listMyChurches(userId: string) {
  return prisma.churchAdmin.findMany({
    where: { userId },
    include: {
      church: {
        select: { id: true, name: true, city: true, status: true, logoUrl: true },
      },
    },
  });
}

export async function approveChurch(id: string) {
  return prisma.church.update({
    where: { id },
    data: { status: "APPROVED" },
  });
}

export async function rejectChurch(id: string) {
  return prisma.church.update({
    where: { id },
    data: { status: "REJECTED" },
  });
}

export async function listPendingChurches() {
  return prisma.church.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "desc" },
  });
}
