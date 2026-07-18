"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/types";
import { togglePostLike, toggleEventLike } from "@/services/like.service";
import { revalidatePath } from "next/cache";

export async function togglePostLikeAction(
  postId: string,
): Promise<ActionResult<{ liked: boolean }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const member = await prisma.member.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (!member) {
    return { success: false, error: "Perfil de membro não encontrado." };
  }

  try {
    const result = await togglePostLike(member.id, postId);
    revalidatePath(`/posts/${postId}`);
    revalidatePath("/app/feed");
    return { success: true, data: result };
  } catch (err) {
    console.error("[togglePostLikeAction] erro", { postId, err });
    return { success: false, error: "Erro ao curtir." };
  }
}

export async function toggleEventLikeAction(
  eventId: string,
): Promise<ActionResult<{ liked: boolean }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const member = await prisma.member.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (!member) {
    return { success: false, error: "Perfil de membro não encontrado." };
  }

  try {
    const result = await toggleEventLike(member.id, eventId);
    revalidatePath(`/events/${eventId}`);
    return { success: true, data: result };
  } catch (err) {
    console.error("[toggleEventLikeAction] erro", { eventId, err });
    return { success: false, error: "Erro ao curtir." };
  }
}
