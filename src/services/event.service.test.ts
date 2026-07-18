import { describe, it, expect, beforeEach, vi } from "vitest";
import { prismaMock } from "@/test/mocks/prisma";

vi.mock("./geocoding.service", () => ({
  geocodeAddress: vi.fn().mockResolvedValue(null),
}));

vi.mock("./notification.service", () => ({
  notifyChurchFollowers: vi.fn(),
  notifyUserFollowers: vi.fn(),
}));

import {
  createMemberEvent,
  createChurchEvent,
  getEventById,
  listEvents,
  updateEvent,
  deleteEvent,
  toggleGoing,
  toggleFavorite,
} from "./event.service";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createMemberEvent", () => {
  it("cria evento de membro do tipo CELULA", async () => {
    const data = {
      title: "Célula do Bairro",
      type: "CELULA" as const,
      authorMemberId: "m1",
      date: new Date("2026-08-01"),
      address: "Rua A, 123",
      city: "São Paulo",
      price: "Gratuito",
    };

    prismaMock.event.create.mockResolvedValue({ id: "e1", ...data });

    const result = await createMemberEvent(data);
    expect(result.id).toBe("e1");
    expect(prismaMock.event.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          title: "Célula do Bairro",
          latitude: null,
          longitude: null,
        }),
      }),
    );
  });

  it("cria evento sem campos opcionais", async () => {
    const data = {
      title: "Estudo Bíblico",
      type: "ESTUDO_BIBLICO" as const,
      authorMemberId: "m1",
      date: new Date(),
      address: "Rua B, 456",
      city: "Rio de Janeiro",
    };

    prismaMock.event.create.mockResolvedValue({ id: "e2", ...data });
    const result = await createMemberEvent(data as typeof data & { price?: string });
    expect(result.id).toBe("e2");
  });
});

describe("createChurchEvent", () => {
  it("cria evento oficial de igreja", async () => {
    const data = {
      title: "Congresso de Avivamento",
      type: "CONGRESSO" as const,
      authorChurchId: "c1",
      date: new Date("2026-09-01"),
      address: "Av. Central, 1000",
      city: "São Paulo",
    };

    prismaMock.event.create.mockResolvedValue({ id: "e3", ...data });
    const result = await createChurchEvent(data);
    expect(result.id).toBe("e3");
  });
});

describe("getEventById", () => {
  it("retorna evento com includes", async () => {
    prismaMock.event.findUnique.mockResolvedValue({
      id: "e1",
      title: "Evento Teste",
      comments: [],
      _count: { likes: 3, eventInteractions: 5, comments: 1 },
    });

    const result = await getEventById("e1");
    expect(result?.title).toBe("Evento Teste");
    expect(result?._count.likes).toBe(3);
    expect(prismaMock.event.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "e1" },
        include: expect.objectContaining({
          authorMember: expect.anything(),
          comments: expect.anything(),
        }),
      }),
    );
  });
});

describe("listEvents", () => {
  it("lista eventos com filtro de cidade", async () => {
    prismaMock.event.findMany.mockResolvedValue([]);
    await listEvents({ city: "São Paulo", from: new Date() });
    const call = prismaMock.event.findMany.mock.calls[0][0];
    expect(call.where.city).toBeDefined();
    expect(call.where.date).toBeDefined();
    expect(call.orderBy).toEqual({ date: "asc" });
  });

  it("lista sem filtros", async () => {
    prismaMock.event.findMany.mockResolvedValue([]);
    await listEvents({});
    expect(prismaMock.event.findMany).toHaveBeenCalled();
  });
});

describe("updateEvent", () => {
  it("atualiza dados do evento", async () => {
    prismaMock.event.update.mockResolvedValue({
      id: "e1",
      title: "Título Atualizado",
    });

    const result = await updateEvent("e1", { title: "Título Atualizado" });
    expect(result.title).toBe("Título Atualizado");
  });
});

describe("deleteEvent", () => {
  it("remove evento", async () => {
    prismaMock.event.delete.mockResolvedValue({} as never);
    await deleteEvent("e1");
    expect(prismaMock.event.delete).toHaveBeenCalledWith({
      where: { id: "e1" },
    });
  });
});

describe("toggleGoing", () => {
  it("cria interaction com going=true quando não existe", async () => {
    prismaMock.eventInteraction.findUnique.mockResolvedValue(null);
    prismaMock.eventInteraction.create.mockResolvedValue({
      id: "ei1",
      memberId: "m1",
      eventId: "e1",
      going: true,
      favorited: false,
    });

    const result = await toggleGoing("m1", "e1");
    expect(result.going).toBe(true);
  });

  it("alterna going quando interaction já existe", async () => {
    prismaMock.eventInteraction.findUnique.mockResolvedValue({
      id: "ei1",
      memberId: "m1",
      eventId: "e1",
      going: false,
      favorited: false,
    });
    prismaMock.eventInteraction.update.mockResolvedValue({
      id: "ei1",
      memberId: "m1",
      eventId: "e1",
      going: true,
      favorited: false,
    });

    const result = await toggleGoing("m1", "e1");
    expect(result.going).toBe(true);
  });
});

describe("toggleFavorite", () => {
  it("cria interaction com favorited=true quando não existe", async () => {
    prismaMock.eventInteraction.findUnique.mockResolvedValue(null);
    prismaMock.eventInteraction.create.mockResolvedValue({
      id: "ei2",
      memberId: "m1",
      eventId: "e1",
      going: false,
      favorited: true,
    });

    const result = await toggleFavorite("m1", "e1");
    expect(result.favorited).toBe(true);
  });
});
