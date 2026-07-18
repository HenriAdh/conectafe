"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/types";
import {
  toggleMemberFollow,
  toggleChurchFollow,
  listMyFollowing,
} from "@/services/follow.service";
import { revalidatePath } from "next/cache";

export async function toggleMemberFollowAction(
  targetMemberId: string,
): Promise<ActionResult<{ following: boolean }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const follower = await prisma.member.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (!follower) {
    return { success: false, error: "Perfil de membro não encontrado." };
  }

  try {
    const result = await toggleMemberFollow(follower.id, targetMemberId);
    return { success: true, data: result };
  } catch (err) {
    console.error("[toggleMemberFollowAction] erro", { targetMemberId, err });
    return { success: false, error: "Erro ao seguir." };
  }
}

export async function toggleChurchFollowAction(
  churchId: string,
): Promise<ActionResult<{ following: boolean }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const follower = await prisma.member.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (!follower) {
    return { success: false, error: "Perfil de membro não encontrado." };
  }

  try {
    const result = await toggleChurchFollow(follower.id, churchId);
    revalidatePath(`/churches/${churchId}`);
    return { success: true, data: result };
  } catch (err) {
    console.error("[toggleChurchFollowAction] erro", { churchId, err });
    return { success: false, error: "Erro ao seguir igreja." };
  }
}

export async function listMyFollowingAction(): Promise<ActionResult<unknown>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const follower = await prisma.member.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (!follower) {
    return { success: false, error: "Perfil de membro não encontrado." };
  }

  try {
    const result = await listMyFollowing(follower.id);
    return { success: true, data: result };
  } catch (err) {
    console.error("[listMyFollowingAction] erro", err);
    return { success: false, error: "Erro ao listar seguidores." };
  }
}
