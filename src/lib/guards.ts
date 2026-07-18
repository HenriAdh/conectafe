import { auth } from "./auth";
import { prisma } from "./prisma";

export type AuthResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; reason: string };

export async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false as const, reason: "Não autenticado." };
  }
  return { ok: true as const, data: session.user };
}

export async function requireChurchAdmin(
  userId: string,
  churchId: string,
): Promise<AuthResult<{ role: "MASTER" | "COLLABORATOR" }>> {
  const admin = await prisma.churchAdmin.findUnique({
    where: { userId_churchId: { userId, churchId } },
    select: { role: true },
  });

  if (!admin) {
    return { ok: false, reason: "Você não é administrador desta igreja." };
  }

  return { ok: true, data: { role: admin.role } };
}

export async function requireChurchMaster(
  userId: string,
  churchId: string,
): Promise<AuthResult> {
  const admin = await prisma.churchAdmin.findUnique({
    where: { userId_churchId: { userId, churchId } },
    select: { role: true },
  });

  if (!admin) {
    return { ok: false, reason: "Você não é administrador desta igreja." };
  }

  if (admin.role !== "MASTER") {
    return { ok: false, reason: "Apenas o Master pode executar esta ação." };
  }

  return { ok: true, data: undefined };
}

export async function requirePlatformAdmin(userId: string): Promise<AuthResult> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isPlatformAdmin: true },
  });

  if (!user?.isPlatformAdmin) {
    return { ok: false, reason: "Acesso restrito a administradores da plataforma." };
  }

  return { ok: true, data: undefined };
}
