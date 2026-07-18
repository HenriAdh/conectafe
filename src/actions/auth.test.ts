import { describe, it, expect, beforeEach, vi } from "vitest";
import { authMock, mockSession } from "@/test/mocks/auth";

vi.mock("@/lib/auth", () => ({
  auth: authMock,
  signIn: vi.fn(),
  signOut: vi.fn(),
  handlers: { GET: vi.fn(), POST: vi.fn() },
}));

import { prismaMock } from "@/test/mocks/prisma";
import { completeOnboardingAction } from "./auth";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

beforeEach(() => {
  vi.clearAllMocks();
});

describe("completeOnboardingAction", () => {
  it("rejeita se não autenticado", async () => {
    authMock.mockResolvedValue(null);
    const result = await completeOnboardingAction({
      username: "joao",
      displayName: "João",
    });
    expect(result.success).toBe(false);
    expect(result.error).toBe("Não autenticado.");
  });

  it("rejeita username curto", async () => {
    authMock.mockResolvedValue(mockSession);
    const result = await completeOnboardingAction({
      username: "ab",
      displayName: "João",
    });
    expect(result.success).toBe(false);
    expect(result.fieldErrors?.username).toBeDefined();
  });

  it("rejeita username com caracteres especiais", async () => {
    authMock.mockResolvedValue(mockSession);
    const result = await completeOnboardingAction({
      username: "joão@teste",
      displayName: "João",
    });
    expect(result.success).toBe(false);
    expect(result.fieldErrors?.username).toBeDefined();
  });

  it("completa onboarding com dados válidos", async () => {
    authMock.mockResolvedValue(mockSession);
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.$transaction.mockImplementation(
      async (fn: (tx: typeof prismaMock) => unknown) => fn(prismaMock),
    );

    const result = await completeOnboardingAction({
      username: "joao",
      displayName: "João Silva",
    });
    expect(result.success).toBe(true);
  });
});
