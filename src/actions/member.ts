"use server";

import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateMemberProfile } from "@/services/member.service";
import type { ActionResult } from "@/lib/types";
import { revalidatePath } from "next/cache";

const profileSchema = z.object({
  displayName: z.string().min(2).max(60).optional(),
  bio: z.string().max(500).optional(),
  city: z.string().max(100).optional(),
  denomination: z.string().max(100).optional(),
  avatarUrl: z.string().url().optional().or(z.literal("")),
});

const usernameSchema = z.object({
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/),
});

export async function updateMemberProfileAction(
  input: unknown,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Dados inválidos.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await updateMemberProfile(session.user.id, parsed.data);
    revalidatePath("/app/feed");
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[updateMemberProfileAction] erro", {
      userId: session.user.id,
      err,
    });
    return {
      success: false,
      error: "Erro ao atualizar perfil. Tente novamente.",
    };
  }
}

export async function updateUsernameAction(
  input: unknown,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const parsed = usernameSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Username inválido.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { username } = parsed.data;

  const existing = await prisma.user.findUnique({
    where: { username },
    select: { id: true },
  });

  if (existing && existing.id !== session.user.id) {
    return {
      success: false,
      error: "Username já está em uso.",
      fieldErrors: { username: ["Este username já pertence a outro usuário."] },
    };
  }

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { username },
    });

    revalidatePath("/app/feed");
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[updateUsernameAction] erro", {
      userId: session.user.id,
      err,
    });
    return {
      success: false,
      error: "Erro ao atualizar username. Tente novamente.",
    };
  }
}
