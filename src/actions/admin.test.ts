import { describe, it, expect, beforeEach, vi } from "vitest";
import { authMock, mockSession, mockAdminSession } from "@/test/mocks/auth";

vi.mock("@/lib/auth", () => ({
  auth: authMock,
  signIn: vi.fn(),
  signOut: vi.fn(),
  handlers: { GET: vi.fn(), POST: vi.fn() },
}));

import { prismaMock } from "@/test/mocks/prisma";
import { approveChurchAction, rejectChurchAction } from "./admin";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

beforeEach(() => {
  vi.clearAllMocks();
});

describe("approveChurchAction", () => {
  it("rejeita se não autenticado", async () => {
    authMock.mockResolvedValue(null);
    const result = await approveChurchAction("c1");
    expect(result.success).toBe(false);
    expect(result.error).toBe("Não autenticado.");
  });

  it("rejeita se não é admin da plataforma", async () => {
    authMock.mockResolvedValue(mockSession);
    const result = await approveChurchAction("c1");
    expect(result.success).toBe(false);
    expect(result.error).toContain("administradores");
  });

  it("aprova igreja quando admin da plataforma", async () => {
    authMock.mockResolvedValue(mockAdminSession);
    prismaMock.user.findUnique.mockResolvedValue({
      id: "admin-test-id",
      isPlatformAdmin: true,
    });
    prismaMock.church.update.mockResolvedValue({
      id: "c1",
      status: "APPROVED",
    });

    const result = await approveChurchAction("c1");
    expect(result.success).toBe(true);
    expect(prismaMock.church.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "c1" },
        data: { status: "APPROVED" },
      }),
    );
  });
});

describe("rejectChurchAction", () => {
  it("rejeita se não autenticado", async () => {
    authMock.mockResolvedValue(null);
    const result = await rejectChurchAction("c1");
    expect(result.success).toBe(false);
  });

  it("rejeita igreja quando admin da plataforma", async () => {
    authMock.mockResolvedValue(mockAdminSession);
    prismaMock.user.findUnique.mockResolvedValue({
      id: "admin-test-id",
      isPlatformAdmin: true,
    });
    prismaMock.church.update.mockResolvedValue({
      id: "c1",
      status: "REJECTED",
    });

    const result = await rejectChurchAction("c1");
    expect(result.success).toBe(true);
  });
});
