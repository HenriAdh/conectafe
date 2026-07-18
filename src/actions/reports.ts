"use server";

import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/types";
import { createReport } from "@/services/report.service";

const reportSchema = z.object({
  targetType: z.enum(["POST", "EVENT", "MEMBER", "CHURCH"]),
  targetId: z.string().min(1),
  reason: z.string().min(10, "Descreva o motivo com pelo menos 10 caracteres.").max(500),
});

export async function createReportAction(
  input: unknown,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Dados inválidos.",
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
    await createReport({
      reporterId: member.id,
      ...parsed.data,
    });
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[createReportAction] erro", err);
    return { success: false, error: "Erro ao enviar denúncia." };
  }
}
