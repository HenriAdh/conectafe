import { prisma } from "@/lib/prisma";
import type { NotificationType } from "@prisma/client";

export async function createNotification(data: {
  recipientId: string;
  type: NotificationType;
  referenceId: string;
}) {
  return prisma.notification.create({ data });
}

export async function listMyNotifications(recipientId: string) {
  return prisma.notification.findMany({
    where: { recipientId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

export async function markNotificationRead(id: string) {
  return prisma.notification.update({
    where: { id },
    data: { read: true },
  });
}

export async function markAllNotificationsRead(recipientId: string) {
  return prisma.notification.updateMany({
    where: { recipientId, read: false },
    data: { read: true },
  });
}

export async function countUnreadNotifications(recipientId: string) {
  return prisma.notification.count({
    where: { recipientId, read: false },
  });
}

export async function notifyChurchFollowers(
  churchId: string,
  eventId: string,
) {
  const followers = await prisma.churchFollow.findMany({
    where: { churchId },
    select: { followerId: true },
  });

  if (followers.length === 0) return;

  await prisma.notification.createMany({
    data: followers.map((f) => ({
      recipientId: f.followerId,
      type: "NEW_EVENT_FROM_FOLLOWED_CHURCH",
      referenceId: eventId,
    })),
  });
}

export async function notifyUserFollowers(
  memberId: string,
  eventId: string,
) {
  const followers = await prisma.userFollow.findMany({
    where: { followingId: memberId },
    select: { followerId: true },
  });

  if (followers.length === 0) return;

  await prisma.notification.createMany({
    data: followers.map((f) => ({
      recipientId: f.followerId,
      type: "FRIEND_GOING_TO_EVENT",
      referenceId: eventId,
    })),
  });
}

export async function notifyPostAuthor(
  postId: string,
  commentAuthorMemberId: string,
) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: {
      authorMemberId: true,
      authorChurch: { include: { admins: { select: { userId: true } } } },
    },
  });

  if (!post) return;

  const recipientIds: string[] = [];

  if (post.authorMemberId && post.authorMemberId !== commentAuthorMemberId) {
    recipientIds.push(post.authorMemberId);
  }

  if (post.authorChurch) {
    const churchAdminIds = post.authorChurch.admins.map((a) => a.userId);
    recipientIds.push(
      ...churchAdminIds.filter((id) => id !== commentAuthorMemberId),
    );
  }

  if (recipientIds.length === 0) return;

  await prisma.notification.createMany({
    data: recipientIds.map((id) => ({
      recipientId: id,
      type: "NEW_COMMENT",
      referenceId: postId,
    })),
  });
}

export async function notifyEventAuthor(
  eventId: string,
  commentAuthorMemberId: string,
) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: {
      authorMemberId: true,
      authorChurch: { include: { admins: { select: { userId: true } } } },
    },
  });

  if (!event) return;

  const recipientIds: string[] = [];

  if (event.authorMemberId && event.authorMemberId !== commentAuthorMemberId) {
    recipientIds.push(event.authorMemberId);
  }

  if (event.authorChurch) {
    const churchAdminIds = event.authorChurch.admins.map((a) => a.userId);
    recipientIds.push(
      ...churchAdminIds.filter((id) => id !== commentAuthorMemberId),
    );
  }

  if (recipientIds.length === 0) return;

  await prisma.notification.createMany({
    data: recipientIds.map((id) => ({
      recipientId: id,
      type: "NEW_COMMENT",
      referenceId: eventId,
    })),
  });
}
