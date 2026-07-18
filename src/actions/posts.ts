"use server";

import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireChurchAdmin } from "@/lib/guards";
import type { ActionResult } from "@/lib/types";
import {
  createMemberPost,
  createChurchPost,
  getFeed,
  deletePost,
} from "@/services/post.service";
import { revalidatePath } from "next/cache";

const createPostSchema = z.object({
  text: z.string().max(2000).optional(),
  mediaUrl: z.string().url().optional().or(z.literal("")),
  mediaType: z.enum(["PHOTO", "VIDEO"]).optional(),
});

export async function createMemberPostAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const parsed = createPostSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Dados inválidos.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  if (!parsed.data.text && !parsed.data.mediaUrl) {
    return {
      success: false,
      error: "O post precisa ter texto ou mídia.",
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
    const post = await createMemberPost({
      authorMemberId: member.id,
      text: parsed.data.text,
      mediaUrl: parsed.data.mediaUrl || undefined,
      mediaType: parsed.data.mediaType,
    });

    revalidatePath("/app/feed");
    return { success: true, data: { id: post.id } };
  } catch (err) {
    console.error("[createMemberPostAction] erro", {
      userId: session.user.id,
      err,
    });
    return { success: false, error: "Erro ao criar post." };
  }
}

export async function createChurchPostAction(
  churchId: string,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const authz = await requireChurchAdmin(session.user.id, churchId);
  if (!authz.ok) {
    return { success: false, error: authz.reason };
  }

  const parsed = createPostSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Dados inválidos.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  if (!parsed.data.text && !parsed.data.mediaUrl) {
    return {
      success: false,
      error: "O post precisa ter texto ou mídia.",
    };
  }

  try {
    const post = await createChurchPost({
      authorChurchId: churchId,
      text: parsed.data.text,
      mediaUrl: parsed.data.mediaUrl || undefined,
      mediaType: parsed.data.mediaType,
    });

    revalidatePath("/app/feed");
    return { success: true, data: { id: post.id } };
  } catch (err) {
    console.error("[createChurchPostAction] erro", { churchId, err });
    return { success: false, error: "Erro ao criar post." };
  }
}

export async function getFeedAction(): Promise<ActionResult<unknown>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  try {
    const posts = await getFeed(session.user.id);
    return { success: true, data: posts };
  } catch (err) {
    console.error("[getFeedAction] erro", { userId: session.user.id, err });
    return { success: false, error: "Erro ao carregar feed." };
  }
}

export async function deletePostAction(
  postId: string,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { authorMemberId: true, authorChurchId: true },
  });

  if (!post) {
    return { success: false, error: "Post não encontrado." };
  }

  if (post.authorMemberId) {
    const member = await prisma.member.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    if (!member || member.id !== post.authorMemberId) {
      return { success: false, error: "Você não pode remover este post." };
    }
  }

  if (post.authorChurchId) {
    const authz = await requireChurchAdmin(
      session.user.id,
      post.authorChurchId,
    );
    if (!authz.ok) {
      return { success: false, error: authz.reason };
    }
  }

  try {
    await deletePost(postId);
    revalidatePath("/app/feed");
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[deletePostAction] erro", { postId, err });
    return { success: false, error: "Erro ao remover post." };
  }
}
