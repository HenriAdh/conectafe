"use server";

import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/types";
import {
  createPostComment,
  createEventComment,
  deleteComment,
  getCommentById,
} from "@/services/comment.service";
import { revalidatePath } from "next/cache";

const commentSchema = z.object({
  content: z.string().min(1).max(1000),
});

export async function createPostCommentAction(
  postId: string,
  input: unknown,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const parsed = commentSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Comentário inválido.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const member = await prisma.member.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (!member) {
    return { success: false, error: "Perfil de membro não encontrado." };
  }

  try {
    await createPostComment(member.id, postId, parsed.data.content);
    revalidatePath(`/posts/${postId}`);
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[createPostCommentAction] erro", { postId, err });
    return { success: false, error: "Erro ao comentar." };
  }
}

export async function createEventCommentAction(
  eventId: string,
  input: unknown,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const parsed = commentSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Comentário inválido.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const member = await prisma.member.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (!member) {
    return { success: false, error: "Perfil de membro não encontrado." };
  }

  try {
    await createEventComment(member.id, eventId, parsed.data.content);
    revalidatePath(`/events/${eventId}`);
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[createEventCommentAction] erro", { eventId, err });
    return { success: false, error: "Erro ao comentar." };
  }
}

export async function deleteCommentAction(
  commentId: string,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const comment = await getCommentById(commentId);
  if (!comment) {
    return { success: false, error: "Comentário não encontrado." };
  }

  const member = await prisma.member.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (!member || member.id !== comment.authorMemberId) {
    return {
      success: false,
      error: "Você não pode remover este comentário.",
    };
  }

  try {
    await deleteComment(commentId);
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[deleteCommentAction] erro", { commentId, err });
    return { success: false, error: "Erro ao remover comentário." };
  }
}
