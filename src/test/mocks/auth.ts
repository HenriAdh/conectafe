import { vi } from "vitest";

export const authMock = vi.fn().mockResolvedValue(null);

export const mockSession = {
  user: {
    id: "user-test-id",
    name: "Usuário Teste",
    email: "teste@teste.com",
    username: "teste",
    isPlatformAdmin: false,
    image: null,
  },
  expires: new Date(Date.now() + 86400000).toISOString(),
};

export const mockAdminSession = {
  ...mockSession,
  user: {
    ...mockSession.user,
    id: "admin-test-id",
    username: "admin",
    isPlatformAdmin: true,
  },
};
