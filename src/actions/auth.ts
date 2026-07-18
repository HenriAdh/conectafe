"use server";

import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/types";
import { revalidatePath } from "next/cache";

const onboardingSchema = z.object({
  username: z
    .string()
    .min(3, "Username precisa ter no mínimo 3 caracteres.")
    .max(30, "Username precisa ter no máximo 30 caracteres.")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username pode conter apenas letras, números e underscore.",
    ),
  displayName: z
    .string()
    .min(2, "Nome precisa ter no mínimo 2 caracteres.")
    .max(60),
});

export async function completeOnboardingAction(
  input: unknown,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Dados inválidos.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { username, displayName } = parsed.data;
  const userId = session.user.id;

  const existingUser = await prisma.user.findUnique({
    where: { username },
    select: { id: true },
  });

  if (existingUser && existingUser.id !== userId) {
    return {
      success: false,
      error: "Este username já está em uso.",
      fieldErrors: { username: ["Username já cadastrado."] },
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { username },
      });

      await tx.member.upsert({
        where: { userId },
        update: { displayName },
        create: {
          userId,
          displayName,
        },
      });
    });

    revalidatePath("/app/feed");
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[completeOnboardingAction] erro ao finalizar onboarding", {
      userId,
      username,
      err,
    });
    return {
      success: false,
      error: "Erro ao finalizar cadastro. Tente novamente.",
    };
  }
}
