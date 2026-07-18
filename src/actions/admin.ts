"use server";

import { auth } from "@/lib/auth";
import { requirePlatformAdmin } from "@/lib/guards";
import type { ActionResult } from "@/lib/types";
import { approveChurch, rejectChurch } from "@/services/church.service";
import { revalidatePath } from "next/cache";

export async function approveChurchAction(id: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const authz = await requirePlatformAdmin(session.user.id);
  if (!authz.ok) {
    return { success: false, error: authz.reason };
  }

  try {
    await approveChurch(id);
    revalidatePath("/admin/churches");
    revalidatePath("/churches");
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[approveChurchAction] erro", { churchId: id, err });
    return { success: false, error: "Erro ao aprovar igreja." };
  }
}

export async function rejectChurchAction(id: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const authz = await requirePlatformAdmin(session.user.id);
  if (!authz.ok) {
    return { success: false, error: authz.reason };
  }

  try {
    await rejectChurch(id);
    revalidatePath("/admin/churches");
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[rejectChurchAction] erro", { churchId: id, err });
    return { success: false, error: "Erro ao rejeitar igreja." };
  }
}
