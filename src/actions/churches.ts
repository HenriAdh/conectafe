"use server";

import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireChurchMaster } from "@/lib/guards";
import type { ActionResult } from "@/lib/types";
import {
  createChurch,
  updateChurch,
  listChurchAdmins,
  addChurchAdmin,
  removeChurchAdmin,
  listMyChurches,
} from "@/services/church.service";
import { revalidatePath } from "next/cache";

const createChurchSchema = z.object({
  name: z.string().min(3).max(120),
  address: z.string().min(5).max(300),
  city: z.string().min(2).max(100),
  denomination: z.string().min(2).max(100),
  description: z.string().max(1000).optional(),
  logoUrl: z.string().url().optional().or(z.literal("")),
});

const updateChurchSchema = createChurchSchema.partial();

const addAdminSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["MASTER", "COLLABORATOR"]),
});

export async function createChurchAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const parsed = createChurchSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Dados inválidos.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const church = await createChurch(parsed.data);

    await addChurchAdmin(church.id, session.user.id, "MASTER");

    revalidatePath("/churches");
    return { success: true, data: { id: church.id } };
  } catch (err) {
    console.error("[createChurchAction] erro ao criar igreja", {
      userId: session.user.id,
      err,
    });
    return { success: false, error: "Erro ao criar igreja. Tente novamente." };
  }
}

export async function updateChurchAction(
  churchId: string,
  input: unknown,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const authz = await requireChurchMaster(session.user.id, churchId);
  if (!authz.ok) {
    return { success: false, error: authz.reason };
  }

  const parsed = updateChurchSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Dados inválidos.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await updateChurch(churchId, parsed.data);
    revalidatePath(`/churches/${churchId}`);
    revalidatePath(`/app/churches/${churchId}/manage`);
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[updateChurchAction] erro", { churchId, err });
    return {
      success: false,
      error: "Erro ao atualizar igreja. Tente novamente.",
    };
  }
}

export async function addChurchAdminAction(
  churchId: string,
  input: unknown,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const authz = await requireChurchMaster(session.user.id, churchId);
  if (!authz.ok) {
    return { success: false, error: authz.reason };
  }

  const parsed = addAdminSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Dados inválidos.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await addChurchAdmin(churchId, parsed.data.userId, parsed.data.role);
    revalidatePath(`/app/churches/${churchId}/manage`);
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[addChurchAdminAction] erro", { churchId, err });
    return {
      success: false,
      error: "Erro ao adicionar administrador.",
    };
  }
}

export async function removeChurchAdminAction(
  churchId: string,
  userId: string,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const authz = await requireChurchMaster(session.user.id, churchId);
  if (!authz.ok) {
    return { success: false, error: authz.reason };
  }

  try {
    await removeChurchAdmin(churchId, userId);
    revalidatePath(`/app/churches/${churchId}/manage`);
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[removeChurchAdminAction] erro", { churchId, err });
    return {
      success: false,
      error: "Erro ao remover administrador.",
    };
  }
}

export async function listMyChurchesAction(): Promise<
  ActionResult<unknown>
> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  try {
    const churches = await listMyChurches(session.user.id);
    return { success: true, data: churches };
  } catch (err) {
    console.error("[listMyChurchesAction] erro", err);
    return { success: false, error: "Erro ao listar igrejas." };
  }
}

export async function listChurchAdminsAction(
  churchId: string,
): Promise<ActionResult<unknown>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  try {
    const admins = await listChurchAdmins(churchId);
    return { success: true, data: admins };
  } catch (err) {
    console.error("[listChurchAdminsAction] erro", { churchId, err });
    return { success: false, error: "Erro ao listar administradores." };
  }
}
