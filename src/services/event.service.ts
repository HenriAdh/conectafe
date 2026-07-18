import { prisma } from "@/lib/prisma";
import {
  notifyChurchFollowers,
  notifyUserFollowers,
} from "./notification.service";
import type { EventType } from "@prisma/client";

export async function createMemberEvent(data: {
  title: string;
  type: EventType;
  authorMemberId: string;
  date: Date;
  address: string;
  city: string;
  latitude?: number;
  longitude?: number;
  bannerUrl?: string;
  price?: string;
}) {
  return prisma.event.create({
    data: {
      title: data.title,
      type: data.type,
      authorMemberId: data.authorMemberId,
      date: data.date,
      address: data.address,
      city: data.city,
      latitude: data.latitude,
      longitude: data.longitude,
      bannerUrl: data.bannerUrl,
      price: data.price,
    },
  });
}

export async function createChurchEvent(data: {
  title: string;
  type: EventType;
  authorChurchId: string;
  seriesId?: string;
  date: Date;
  address: string;
  city: string;
  latitude?: number;
  longitude?: number;
  bannerUrl?: string;
  price?: string;
}) {
  const event = await prisma.event.create({ data });

  await notifyChurchFollowers(data.authorChurchId, event.id);

  return event;
}

export async function getEventById(id: string) {
  return prisma.event.findUnique({
    where: { id },
    include: {
      authorMember: {
        include: { user: { select: { username: true, image: true } } },
      },
      authorChurch: {
        select: { id: true, name: true, logoUrl: true },
      },
      series: true,
      comments: {
        include: {
          authorMember: {
            include: { user: { select: { username: true, image: true } } },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      _count: {
        select: {
          likes: true,
          eventInteractions: true,
          comments: true,
        },
      },
    },
  });
}

export async function listEvents(params: {
  city?: string;
  type?: EventType;
  churchId?: string;
  from?: Date;
  to?: Date;
}) {
  const where: Record<string, unknown> = {};

  if (params.city) {
    where.city = { contains: params.city, mode: "insensitive" };
  }
  if (params.type) {
    where.type = params.type;
  }
  if (params.churchId) {
    where.authorChurchId = params.churchId;
  }
  if (params.from || params.to) {
    where.date = {};
    if (params.from) (where.date as Record<string, unknown>).gte = params.from;
    if (params.to) (where.date as Record<string, unknown>).lte = params.to;
  }

  return prisma.event.findMany({
    where,
    include: {
      authorMember: {
        include: { user: { select: { username: true, image: true } } },
      },
      authorChurch: {
        select: { id: true, name: true, logoUrl: true },
      },
      _count: { select: { eventInteractions: true } },
    },
    orderBy: { date: "asc" },
    take: 50,
  });
}

export async function updateEvent(
  id: string,
  data: {
    title?: string;
    date?: Date;
    address?: string;
    city?: string;
    latitude?: number;
    longitude?: number;
    bannerUrl?: string;
    price?: string;
    seriesId?: string | null;
  },
) {
  return prisma.event.update({ where: { id }, data });
}

export async function deleteEvent(id: string) {
  return prisma.event.delete({ where: { id } });
}

export async function toggleGoing(memberId: string, eventId: string) {
  const existing = await prisma.eventInteraction.findUnique({
    where: { memberId_eventId: { memberId, eventId } },
  });

  if (existing) {
    return prisma.eventInteraction.update({
      where: { memberId_eventId: { memberId, eventId } },
      data: { going: !existing.going },
    });
  }

  const interaction = await prisma.eventInteraction.create({
    data: { memberId, eventId, going: true },
  });

  await notifyUserFollowers(memberId, eventId);

  return interaction;
}

export async function toggleFavorite(memberId: string, eventId: string) {
  const existing = await prisma.eventInteraction.findUnique({
    where: { memberId_eventId: { memberId, eventId } },
  });

  if (existing) {
    return prisma.eventInteraction.update({
      where: { memberId_eventId: { memberId, eventId } },
      data: { favorited: !existing.favorited },
    });
  }

  return prisma.eventInteraction.create({
    data: { memberId, eventId, favorited: true },
  });
}

export async function listEventAttendees(eventId: string) {
  return prisma.eventInteraction.findMany({
    where: { eventId },
    include: {
      member: {
        include: { user: { select: { username: true, image: true } } },
      },
    },
  });
}

export async function getMemberByUserId(userId: string) {
  return prisma.member.findUnique({ where: { userId } });
}
