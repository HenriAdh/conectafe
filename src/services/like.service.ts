import { prisma } from "@/lib/prisma";

export async function togglePostLike(memberId: string, postId: string) {
  const existing = await prisma.like.findUnique({
    where: { memberId_postId: { memberId, postId } },
  });

  if (existing) {
    await prisma.like.delete({
      where: { memberId_postId: { memberId, postId } },
    });
    return { liked: false };
  }

  await prisma.like.create({
    data: { memberId, postId },
  });
  return { liked: true };
}

export async function toggleEventLike(memberId: string, eventId: string) {
  const existing = await prisma.like.findUnique({
    where: { memberId_eventId: { memberId, eventId } },
  });

  if (existing) {
    await prisma.like.delete({
      where: { memberId_eventId: { memberId, eventId } },
    });
    return { liked: false };
  }

  await prisma.like.create({
    data: { memberId, eventId },
  });
  return { liked: true };
}
