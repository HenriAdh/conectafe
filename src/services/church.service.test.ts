import { describe, it, expect, beforeEach, vi } from "vitest";
import { prismaMock } from "@/test/mocks/prisma";

vi.mock("./geocoding.service", () => ({
  geocodeAddress: vi.fn().mockResolvedValue(null),
}));

import {
  createChurch,
  getChurchById,
  listApprovedChurches,
  updateChurch,
  approveChurch,
  rejectChurch,
  addChurchAdmin,
  removeChurchAdmin,
  listMyChurches,
} from "./church.service";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createChurch", () => {
  it("cria igreja com dados válidos", async () => {
    const data = {
      name: "Igreja Teste",
      address: "Rua A, 123",
      city: "São Paulo",
      denomination: "Batista",
    };
    prismaMock.church.create.mockResolvedValue({ id: "c1", ...data, status: "PENDING" });

    const result = await createChurch(data);
    expect(result.id).toBe("c1");
    expect(result.status).toBe("PENDING");
    expect(prismaMock.church.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: "Igreja Teste",
          address: "Rua A, 123",
          city: "São Paulo",
          denomination: "Batista",
          latitude: null,
          longitude: null,
        }),
      }),
    );
  });
});

describe("getChurchById", () => {
  it("retorna igreja com admins e contagens", async () => {
    prismaMock.church.findUnique.mockResolvedValue({
      id: "c1",
      name: "Igreja Teste",
      admins: [],
      _count: { follows: 5, events: 3 },
    });

    const result = await getChurchById("c1");
    expect(result?.name).toBe("Igreja Teste");
    expect(result?._count.follows).toBe(5);
  });

  it("retorna null para igreja inexistente", async () => {
    prismaMock.church.findUnique.mockResolvedValue(null);
    const result = await getChurchById("inexistente");
    expect(result).toBeNull();
  });
});

describe("listApprovedChurches", () => {
  it("retorna apenas igrejas aprovadas", async () => {
    prismaMock.church.findMany.mockResolvedValue([]);
    await listApprovedChurches({});
    expect(prismaMock.church.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: "APPROVED" },
        take: 50,
      }),
    );
  });

  it("filtra por cidade", async () => {
    await listApprovedChurches({ city: "São Paulo" });
    const call = prismaMock.church.findMany.mock.calls[0][0];
    expect(call.where.city).toBeDefined();
  });
});

describe("updateChurch", () => {
  it("atualiza dados da igreja", async () => {
    const data = { name: "Novo Nome" };
    prismaMock.church.update.mockResolvedValue({ id: "c1", ...data });

    const result = await updateChurch("c1", data);
    expect(result.name).toBe("Novo Nome");
  });
});

describe("approveChurch / rejectChurch", () => {
  it("aprova igreja", async () => {
    prismaMock.church.update.mockResolvedValue({ id: "c1", status: "APPROVED" });
    const result = await approveChurch("c1");
    expect(result.status).toBe("APPROVED");
  });

  it("rejeita igreja", async () => {
    prismaMock.church.update.mockResolvedValue({ id: "c1", status: "REJECTED" });
    const result = await rejectChurch("c1");
    expect(result.status).toBe("REJECTED");
  });
});

describe("addChurchAdmin", () => {
  it("adiciona admin com role", async () => {
    prismaMock.churchAdmin.create.mockResolvedValue({
      id: "ca1",
      churchId: "c1",
      userId: "u1",
      role: "COLLABORATOR",
    });

    const result = await addChurchAdmin("c1", "u1", "COLLABORATOR");
    expect(result.role).toBe("COLLABORATOR");
  });
});

describe("removeChurchAdmin", () => {
  it("remove admin", async () => {
    prismaMock.churchAdmin.delete.mockResolvedValue({} as never);
    await removeChurchAdmin("c1", "u1");
    expect(prismaMock.churchAdmin.delete).toHaveBeenCalledWith({
      where: { userId_churchId: { userId: "u1", churchId: "c1" } },
    });
  });
});

describe("listMyChurches", () => {
  it("lista igrejas que o usuário administra", async () => {
    prismaMock.churchAdmin.findMany.mockResolvedValue([
      { id: "ca1", church: { id: "c1", name: "Igreja", city: "SP", status: "APPROVED", logoUrl: null } },
    ] as never[]);

    const result = await listMyChurches("u1");
    expect(result).toHaveLength(1);
  });
});
