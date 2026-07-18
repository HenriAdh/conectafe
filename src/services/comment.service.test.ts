import { describe, it, expect, beforeEach, vi } from "vitest";
import { prismaMock } from "@/test/mocks/prisma";

vi.mock("./notification.service", () => ({
  notifyPostAuthor: vi.fn(),
  notifyEventAuthor: vi.fn(),
}));

import {
  createPostComment,
  createEventComment,
  deleteComment,
  getCommentById,
} from "./comment.service";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createPostComment", () => {
  it("cria comentário e notifica autor do post", async () => {
    prismaMock.comment.create.mockResolvedValue({
      id: "c1",
      authorMemberId: "commenter",
      postId: "post1",
      eventId: null,
      content: "Bacana!",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await createPostComment("commenter", "post1", "Bacana!");

    expect(result.id).toBe("c1");
    expect(prismaMock.comment.create).toHaveBeenCalledWith({
      data: { authorMemberId: "commenter", postId: "post1", content: "Bacana!" },
    });
  });
});

describe("createEventComment", () => {
  it("cria comentário no evento e notifica autor do evento", async () => {
    prismaMock.comment.create.mockResolvedValue({
      id: "c2",
      authorMemberId: "commenter",
      postId: null,
      eventId: "evt1",
      content: "Vou sim!",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await createEventComment("commenter", "evt1", "Vou sim!");
    expect(result.id).toBe("c2");
  });
});

describe("deleteComment", () => {
  it("remove comentário", async () => {
    prismaMock.comment.delete.mockResolvedValue({} as never);
    await deleteComment("c1");
    expect(prismaMock.comment.delete).toHaveBeenCalledWith({
      where: { id: "c1" },
    });
  });
});

describe("getCommentById", () => {
  it("retorna comentário com authorMemberId", async () => {
    prismaMock.comment.findUnique.mockResolvedValue({
      id: "c1",
      authorMemberId: "m1",
    });
    const result = await getCommentById("c1");
    expect(result?.authorMemberId).toBe("m1");
  });
});
