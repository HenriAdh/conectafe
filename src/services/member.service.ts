import { prisma } from "@/lib/prisma";

export async function getMemberByUserId(userId: string) {
  return prisma.member.findUnique({
    where: { userId },
  });
}

export async function getMemberByUsername(username: string) {
  return prisma.member.findFirst({
    where: { user: { username } },
    include: { user: { select: { username: true, image: true } } },
  });
}

export async function updateMemberProfile(
  userId: string,
  data: {
    displayName?: string;
    bio?: string;
    city?: string;
    denomination?: string;
    avatarUrl?: string;
  },
) {
  return prisma.member.update({
    where: { userId },
    data,
  });
}

export async function searchMembers(query: string) {
  return prisma.member.findMany({
    where: {
      OR: [
        { displayName: { contains: query, mode: "insensitive" } },
        { user: { username: { contains: query, mode: "insensitive" } } },
      ],
    },
    include: {
      user: { select: { username: true, image: true } },
    },
    take: 20,
  });
}

export async function getMemberPublicProfile(memberId: string) {
  return prisma.member.findUnique({
    where: { id: memberId },
    include: {
      user: {
        select: { username: true, image: true, createdAt: true },
      },
    },
  });
}
