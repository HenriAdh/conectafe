"use server";

import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireChurchAdmin } from "@/lib/guards";
import type { ActionResult } from "@/lib/types";
import {
  createMemberEvent,
  createChurchEvent,
  updateEvent,
  deleteEvent,
  toggleGoing,
  toggleFavorite,
  listEventAttendees,
  getMemberByUserId,
} from "@/services/event.service";
import { createEventSeries } from "@/services/event-series.service";
import { revalidatePath } from "next/cache";

const memberEventSchema = z.object({
  title: z.string().min(3).max(120),
  type: z.enum(["CELULA", "CULTO_LAR", "ESTUDO_BIBLICO"]),
  date: z.coerce.date(),
  address: z.string().min(5).max(300),
  city: z.string().min(2).max(100),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  bannerUrl: z.string().url().optional().or(z.literal("")),
  price: z.string().max(100).optional(),
});

const churchEventSchema = z.object({
  title: z.string().min(3).max(120),
  type: z.enum(["CONGRESSO", "CANTATA", "CULTO_ESPECIAL"]),
  seriesId: z.string().optional(),
  date: z.coerce.date(),
  address: z.string().min(5).max(300),
  city: z.string().min(2).max(100),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  bannerUrl: z.string().url().optional().or(z.literal("")),
  price: z.string().max(100).optional(),
});

const updateEventSchema = z.object({
  title: z.string().min(3).max(120).optional(),
  date: z.coerce.date().optional(),
  address: z.string().min(5).max(300).optional(),
  city: z.string().min(2).max(100).optional(),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  bannerUrl: z.string().url().optional().or(z.literal("")),
  price: z.string().max(100).optional(),
});

const eventSeriesSchema = z.object({
  title: z.string().min(3).max(120),
});

export async function createMemberEventAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const parsed = memberEventSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Dados inválidos.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const member = await getMemberByUserId(session.user.id);
  if (!member) {
    return {
      success: false,
      error: "Perfil de membro não encontrado.",
    };
  }

  try {
    const event = await createMemberEvent({
      ...parsed.data,
      authorMemberId: member.id,
    });

    revalidatePath("/events");
    revalidatePath("/app/feed");
    return { success: true, data: { id: event.id } };
  } catch (err) {
    console.error("[createMemberEventAction] erro", {
      userId: session.user.id,
      err,
    });
    return {
      success: false,
      error: "Erro ao criar evento. Tente novamente.",
    };
  }
}

export async function createChurchEventAction(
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

  const parsed = churchEventSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Dados inválidos.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const event = await createChurchEvent({
      ...parsed.data,
      authorChurchId: churchId,
    });

    revalidatePath(`/churches/${churchId}`);
    revalidatePath("/events");
    revalidatePath("/app/feed");
    return { success: true, data: { id: event.id } };
  } catch (err) {
    console.error("[createChurchEventAction] erro", {
      churchId,
      userId: session.user.id,
      err,
    });
    return {
      success: false,
      error: "Erro ao criar evento. Tente novamente.",
    };
  }
}

export async function updateEventAction(
  eventId: string,
  input: unknown,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const parsed = updateEventSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Dados inválidos.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { authorMemberId: true, authorChurchId: true },
  });

  if (!event) {
    return { success: false, error: "Evento não encontrado." };
  }

  if (event.authorMemberId) {
    const member = await prisma.member.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    if (!member || member.id !== event.authorMemberId) {
      return {
        success: false,
        error: "Você não tem permissão para editar este evento.",
      };
    }
  }

  if (event.authorChurchId) {
    const authz = await requireChurchAdmin(
      session.user.id,
      event.authorChurchId,
    );
    if (!authz.ok) {
      return { success: false, error: authz.reason };
    }
  }

  try {
    await updateEvent(eventId, parsed.data);
    revalidatePath(`/events/${eventId}`);
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[updateEventAction] erro", { eventId, err });
    return {
      success: false,
      error: "Erro ao atualizar evento.",
    };
  }
}

export async function deleteEventAction(
  eventId: string,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { authorMemberId: true, authorChurchId: true },
  });

  if (!event) {
    return { success: false, error: "Evento não encontrado." };
  }

  if (event.authorMemberId) {
    const member = await prisma.member.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    if (!member || member.id !== event.authorMemberId) {
      return {
        success: false,
        error: "Você não tem permissão para remover este evento.",
      };
    }
  }

  if (event.authorChurchId) {
    const authz = await requireChurchAdmin(
      session.user.id,
      event.authorChurchId,
    );
    if (!authz.ok) {
      return { success: false, error: authz.reason };
    }
  }

  try {
    await deleteEvent(eventId);
    revalidatePath("/events");
    revalidatePath("/app/feed");
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[deleteEventAction] erro", { eventId, err });
    return {
      success: false,
      error: "Erro ao remover evento.",
    };
  }
}

export async function toggleGoingAction(
  eventId: string,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const member = await getMemberByUserId(session.user.id);
  if (!member) {
    return { success: false, error: "Perfil de membro não encontrado." };
  }

  try {
    await toggleGoing(member.id, eventId);
    revalidatePath(`/events/${eventId}`);
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[toggleGoingAction] erro", { eventId, err });
    return { success: false, error: "Erro ao confirmar presença." };
  }
}

export async function toggleFavoriteAction(
  eventId: string,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado." };
  }

  const member = await getMemberByUserId(session.user.id);
  if (!member) {
    return { success: false, error: "Perfil de membro não encontrado." };
  }

  try {
    await toggleFavorite(member.id, eventId);
    revalidatePath(`/events/${eventId}`);
    return { success: true, data: undefined };
  } catch (err) {
    console.error("[toggleFavoriteAction] erro", { eventId, err });
    return { success: false, error: "Erro ao favoritar." };
  }
}

export async function createEventSeriesAction(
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

  const parsed = eventSeriesSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Dados inválidos.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const series = await createEventSeries(churchId, parsed.data.title);
    revalidatePath(`/app/churches/${churchId}/manage`);
    return { success: true, data: { id: series.id } };
  } catch (err) {
    console.error("[createEventSeriesAction] erro", { churchId, err });
    return {
      success: false,
      error: "Erro ao criar série de eventos.",
    };
  }
}
