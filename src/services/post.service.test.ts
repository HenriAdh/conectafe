import { describe, it, expect, beforeEach } from "vitest";
import { prismaMock } from "@/test/mocks/prisma";
import {
  createMemberPost,
  createChurchPost,
  getFeed,
  getPostById,
  deletePost,
} from "./post.service";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createMemberPost", () => {
  it("cria post de texto", async () => {
    const data = { authorMemberId: "m1", text: "Olá mundo!" };
    prismaMock.post.create.mockResolvedValue({ id: "p1", ...data });

    const result = await createMemberPost(data);
    expect(result.id).toBe("p1");
  });

  it("cria post com mídia", async () => {
    const data = { authorMemberId: "m1", mediaUrl: "https://exemplo.com/foto.jpg", mediaType: "PHOTO" as const };
    prismaMock.post.create.mockResolvedValue({ id: "p2", ...data });

    const result = await createMemberPost(data);
    expect(result.id).toBe("p2");
  });
});

describe("createChurchPost", () => {
  it("cria post em nome da igreja", async () => {
    const data = { authorChurchId: "c1", text: "Anúncio da igreja" };
    prismaMock.post.create.mockResolvedValue({ id: "p3", ...data });

    const result = await createChurchPost(data);
    expect(result.id).toBe("p3");
  });
});

describe("getFeed", () => {
  it("retorna posts de igrejas e membros seguidos", async () => {
    prismaMock.member.findUnique.mockResolvedValue({ id: "m1" });
    prismaMock.churchFollow.findMany.mockResolvedValue([
      { churchId: "c1" },
    ] as never[]);
    prismaMock.userFollow.findMany.mockResolvedValue([
      { followingId: "m2" },
    ] as never[]);
    prismaMock.post.findMany.mockResolvedValue([
      { id: "p1", text: "Post 1", _count: { comments: 0, likes: 0 } },
    ]);

    const result = await getFeed("u1");
    expect(result).toHaveLength(1);
  });

  it("retorna array vazio se membro não existe", async () => {
    prismaMock.member.findUnique.mockResolvedValue(null);
    const result = await getFeed("u1");
    expect(result).toEqual([]);
  });
});

describe("getPostById", () => {
  it("retorna post com includes", async () => {
    prismaMock.post.findUnique.mockResolvedValue({
      id: "p1",
      text: "Post",
      comments: [],
      _count: { comments: 2, likes: 5 },
    });

    const result = await getPostById("p1");
    expect(result?.text).toBe("Post");
    expect(result?._count.likes).toBe(5);
  });
});

describe("deletePost", () => {
  it("remove post", async () => {
    prismaMock.post.delete.mockResolvedValue({} as never);
    await deletePost("p1");
    expect(prismaMock.post.delete).toHaveBeenCalledWith({
      where: { id: "p1" },
    });
  });
});
