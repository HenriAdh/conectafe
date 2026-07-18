import { prisma } from "@/lib/prisma";
import { notifyPostAuthor, notifyEventAuthor } from "./notification.service";

export async function createPostComment(
  authorMemberId: string,
  postId: string,
  content: string,
) {
  const comment = await prisma.comment.create({
    data: { authorMemberId, postId, content },
  });

  await notifyPostAuthor(postId, authorMemberId);

  return comment;
}

export async function createEventComment(
  authorMemberId: string,
  eventId: string,
  content: string,
) {
  const comment = await prisma.comment.create({
    data: { authorMemberId, eventId, content },
  });

  await notifyEventAuthor(eventId, authorMemberId);

  return comment;
}

export async function deleteComment(id: string) {
  return prisma.comment.delete({ where: { id } });
}

export async function getCommentById(id: string) {
  return prisma.comment.findUnique({
    where: { id },
    select: { authorMemberId: true },
  });
}
