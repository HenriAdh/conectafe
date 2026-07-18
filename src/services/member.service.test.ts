import { describe, it, expect, beforeEach } from "vitest";
import { prismaMock } from "@/test/mocks/prisma";
import {
  getMemberByUserId,
  getMemberByUsername,
  updateMemberProfile,
  searchMembers,
} from "./member.service";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("getMemberByUserId", () => {
  it("retorna o member quando encontrado", async () => {
    const fakeMember = { id: "m1", userId: "u1", displayName: "Teste" };
    prismaMock.member.findUnique.mockResolvedValue(fakeMember);

    const result = await getMemberByUserId("u1");
    expect(result).toEqual(fakeMember);
    expect(prismaMock.member.findUnique).toHaveBeenCalledWith({
      where: { userId: "u1" },
    });
  });

  it("retorna null quando não encontrado", async () => {
    prismaMock.member.findUnique.mockResolvedValue(null);
    const result = await getMemberByUserId("inexistente");
    expect(result).toBeNull();
  });
});

describe("getMemberByUsername", () => {
  it("retorna member com user quando username existe", async () => {
    const fakeMember = {
      id: "m1",
      user: { username: "joao", image: null },
    };
    prismaMock.member.findFirst.mockResolvedValue(fakeMember);

    const result = await getMemberByUsername("joao");
    expect(result).toEqual(fakeMember);
  });
});

describe("updateMemberProfile", () => {
  it("atualiza dados do perfil", async () => {
    const data = { displayName: "João Atualizado", bio: "Nova bio" };
    prismaMock.member.update.mockResolvedValue({ id: "m1", ...data });

    const result = await updateMemberProfile("u1", data);
    expect(prismaMock.member.update).toHaveBeenCalledWith({
      where: { userId: "u1" },
      data,
    });
    expect(result.displayName).toBe("João Atualizado");
  });
});

describe("searchMembers", () => {
  it("busca membros por displayName ou username", async () => {
    prismaMock.member.findMany.mockResolvedValue([]);
    await searchMembers("joao");
    expect(prismaMock.member.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          OR: [
            { displayName: { contains: "joao", mode: "insensitive" } },
            { user: { username: { contains: "joao", mode: "insensitive" } } },
          ],
        },
        take: 20,
      }),
    );
  });
});
