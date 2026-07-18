import { describe, it, expect, beforeEach } from "vitest";
import { prismaMock } from "@/test/mocks/prisma";
import {
  notifyChurchFollowers,
  notifyUserFollowers,
  notifyPostAuthor,
  notifyEventAuthor,
} from "./notification.service";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("notifyChurchFollowers", () => {
  it("cria notificações para seguidores da igreja", async () => {
    prismaMock.churchFollow.findMany.mockResolvedValue([
      { followerId: "m1" },
      { followerId: "m2" },
    ] as never[]);

    await notifyChurchFollowers("c1", "evt1");

    expect(prismaMock.notification.createMany).toHaveBeenCalledWith({
      data: expect.arrayContaining([
        expect.objectContaining({
          recipientId: "m1",
          type: "NEW_EVENT_FROM_FOLLOWED_CHURCH",
          referenceId: "evt1",
        }),
        expect.objectContaining({
          recipientId: "m2",
          type: "NEW_EVENT_FROM_FOLLOWED_CHURCH",
          referenceId: "evt1",
        }),
      ]),
    });
  });

  it("não cria notificações se não há seguidores", async () => {
    prismaMock.churchFollow.findMany.mockResolvedValue([]);
    await notifyChurchFollowers("c1", "evt1");
    expect(prismaMock.notification.createMany).not.toHaveBeenCalled();
  });
});

describe("notifyUserFollowers", () => {
  it("cria notificações para seguidores do usuário", async () => {
    prismaMock.userFollow.findMany.mockResolvedValue([
      { followerId: "m3" },
    ] as never[]);

    await notifyUserFollowers("m1", "evt1");

    expect(prismaMock.notification.createMany).toHaveBeenCalledWith({
      data: [
        expect.objectContaining({
          recipientId: "m3",
          type: "FRIEND_GOING_TO_EVENT",
          referenceId: "evt1",
        }),
      ],
    });
  });
});

describe("notifyPostAuthor", () => {
  it("notifica autor do post quando outro membro comenta", async () => {
    prismaMock.post.findUnique.mockResolvedValue({
      authorMemberId: "author-m1",
      authorChurch: null,
    });

    await notifyPostAuthor("post1", "commenter-m2");

    expect(prismaMock.notification.createMany).toHaveBeenCalledWith({
      data: [
        expect.objectContaining({
          recipientId: "author-m1",
          type: "NEW_COMMENT",
          referenceId: "post1",
        }),
      ],
    });
  });

  it("não notifica se o autor é o mesmo que comentou", async () => {
    prismaMock.post.findUnique.mockResolvedValue({
      authorMemberId: "m1",
      authorChurch: null,
    });

    await notifyPostAuthor("post1", "m1");

    expect(prismaMock.notification.createMany).not.toHaveBeenCalled();
  });
});

describe("notifyEventAuthor", () => {
  it("notifica autor do evento quando outro membro comenta", async () => {
    prismaMock.event.findUnique.mockResolvedValue({
      authorMemberId: "author-m1",
      authorChurch: null,
    });

    await notifyEventAuthor("evt1", "commenter-m2");

    expect(prismaMock.notification.createMany).toHaveBeenCalledWith({
      data: [
        expect.objectContaining({
          recipientId: "author-m1",
          type: "NEW_COMMENT",
          referenceId: "evt1",
        }),
      ],
    });
  });
});
