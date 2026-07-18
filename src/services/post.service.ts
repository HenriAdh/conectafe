import { prisma } from "@/lib/prisma";

export async function createMemberPost(data: {
  authorMemberId: string;
  text?: string;
  mediaUrl?: string;
  mediaType?: "PHOTO" | "VIDEO";
}) {
  return prisma.post.create({ data });
}

export async function createChurchPost(data: {
  authorChurchId: string;
  text?: string;
  mediaUrl?: string;
  mediaType?: "PHOTO" | "VIDEO";
}) {
  return prisma.post.create({ data });
}

export async function getFeed(userId: string, cursor?: string) {
  const member = await prisma.member.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!member) return [];

  const followedChurches = await prisma.churchFollow.findMany({
    where: { followerId: member.id },
    select: { churchId: true },
  });

  const followedMembers = await prisma.userFollow.findMany({
    where: { followerId: member.id },
    select: { followingId: true },
  });

  const churchIds = followedChurches.map((f) => f.churchId);
  const memberIds = followedMembers.map((f) => f.followingId);

  memberIds.push(member.id);

  const whereChurch =
    churchIds.length > 0
      ? { authorChurchId: { in: churchIds } }
      : { authorChurchId: undefined };

  const whereMember =
    memberIds.length > 0
      ? { authorMemberId: { in: memberIds } }
      : { authorMemberId: undefined };

  const posts = await prisma.post.findMany({
    where: {
      OR: [whereChurch, whereMember].filter(
        (w) => Object.keys(w).length > 0,
      ) as Record<string, unknown>[],
    },
    include: {
      authorMember: {
        include: { user: { select: { username: true, image: true } } },
      },
      authorChurch: {
        select: { id: true, name: true, logoUrl: true },
      },
      _count: { select: { comments: true, likes: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 20,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
  });

  return posts;
}

export async function getPostById(id: string) {
  return prisma.post.findUnique({
    where: { id },
    include: {
      authorMember: {
        include: { user: { select: { username: true, image: true } } },
      },
      authorChurch: {
        select: { id: true, name: true, logoUrl: true },
      },
      comments: {
        include: {
          authorMember: {
            include: { user: { select: { username: true, image: true } } },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      _count: { select: { comments: true, likes: true } },
    },
  });
}

export async function deletePost(id: string) {
  return prisma.post.delete({ where: { id } });
}
