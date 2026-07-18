"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/types";
import {
  listMyNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  countUnreadNotifications,
} from "@/services/notification.service";
import { revalidatePath } from "next/cache";

export async function listMyNotificationsAction(): Promise<ActionResult<unknown>> {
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
    const notifications = await listMyNotifications(member.id);
    return { success: true, data: notifications };
  } catch (err) {
    console.error("[listMyNotificationsAction] erro", err);
    return { success: false, error: "Erro ao listar notificações." };
  }
}

export async function markNotificationReadAction(
  notificationId: string,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  try {
    await markNotificationRead(notificationId);
    revalidatePath("/app/notifications");
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[markNotificationReadAction] erro", { notificationId, err });
    return { success: false, error: "Erro ao marcar notificação." };
  }
}

export async function markAllNotificationsReadAction(
  _formData?: FormData,
): Promise<ActionResult> {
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
    await markAllNotificationsRead(member.id);
    revalidatePath("/app/notifications");
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[markAllNotificationsReadAction] erro", err);
    return { success: false, error: "Erro ao marcar notificações." };
  }
}

export async function countUnreadNotificationsAction(): Promise<
  ActionResult<{ count: number }>
> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const member = await prisma.member.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (!member) {
    return { success: true, data: { count: 0 } };
  }

  try {
    const count = await countUnreadNotifications(member.id);
    return { success: true, data: { count } };
  } catch {
    return { success: true, data: { count: 0 } };
  }
}
