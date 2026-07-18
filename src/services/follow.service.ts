import { prisma } from "@/lib/prisma";

export async function toggleMemberFollow(
  followerMemberId: string,
  followingMemberId: string,
) {
  const existing = await prisma.userFollow.findUnique({
    where: {
      followerId_followingId: {
        followerId: followerMemberId,
        followingId: followingMemberId,
      },
    },
  });

  if (existing) {
    await prisma.userFollow.delete({ where: { id: existing.id } });
    return { following: false };
  }

  await prisma.userFollow.create({
    data: {
      followerId: followerMemberId,
      followingId: followingMemberId,
    },
  });
  return { following: true };
}

export async function toggleChurchFollow(
  followerMemberId: string,
  churchId: string,
) {
  const existing = await prisma.churchFollow.findUnique({
    where: {
      followerId_churchId: {
        followerId: followerMemberId,
        churchId,
      },
    },
  });

  if (existing) {
    await prisma.churchFollow.delete({ where: { id: existing.id } });
    return { following: false };
  }

  await prisma.churchFollow.create({
    data: { followerId: followerMemberId, churchId },
  });
  return { following: true };
}

export async function listMyFollowing(followerMemberId: string) {
  const memberFollows = await prisma.userFollow.findMany({
    where: { followerId: followerMemberId },
    include: {
      following: {
        include: { user: { select: { username: true, image: true } } },
      },
    },
  });

  const churchFollows = await prisma.churchFollow.findMany({
    where: { followerId: followerMemberId },
    include: {
      church: { select: { id: true, name: true, logoUrl: true } },
    },
  });

  return { members: memberFollows, churches: churchFollows };
}

export async function getMemberFollowers(memberId: string) {
  return prisma.userFollow.findMany({
    where: { followingId: memberId },
    include: {
      follower: {
        include: { user: { select: { username: true, image: true } } },
      },
    },
  });
}
