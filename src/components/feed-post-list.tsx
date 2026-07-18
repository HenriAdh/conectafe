import Link from "next/link";

interface Post {
  id: string;
  text: string | null;
  mediaUrl: string | null;
  mediaType: string | null;
  createdAt: Date;
  authorMember: {
    user: { username: string | null; image: string | null };
  } | null;
  authorChurch: { id: string; name: string; logoUrl: string | null } | null;
  _count: { comments: number; likes: number };
}

export function FeedPostList({ posts }: { posts: Post[] }) {
  if (posts.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-200 p-8 text-center">
        <p className="text-zinc-500">
          Nenhum post no feed ainda. Siga igrejas e pessoas para ver conteúdo
          aqui.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => {
        const authorName =
          post.authorMember?.user.username ?? post.authorChurch?.name ?? "Desconhecido";
        const authorLink = post.authorChurch
          ? `/churches/${post.authorChurch.id}`
          : "#";

        return (
          <Link
            key={post.id}
            href={`/posts/${post.id}`}
            className="block rounded-xl border border-zinc-200 p-4 transition hover:border-zinc-400"
          >
            <p className="text-xs text-zinc-500">
              {authorName} &middot;{" "}
              {post.createdAt.toLocaleDateString("pt-BR")}
            </p>
            {post.text && (
              <p className="mt-2 text-sm text-zinc-800 line-clamp-3">
                {post.text}
              </p>
            )}
            <div className="mt-3 flex gap-3 text-xs text-zinc-400">
              <span>{post._count.likes} curtidas</span>
              <span>{post._count.comments} comentários</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
