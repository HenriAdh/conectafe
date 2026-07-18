import { getPostById } from "@/services/post.service";
import { notFound } from "next/navigation";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getPostById(id);

  if (!post) notFound();

  const authorName =
    post.authorMember?.user.username ??
    post.authorChurch?.name ??
    "Desconhecido";

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <article className="rounded-xl border border-zinc-200 p-6">
        <p className="text-sm text-zinc-500">
          Por {authorName} &middot;{" "}
          {post.createdAt.toLocaleDateString("pt-BR")}
        </p>

        {post.text && (
          <p className="mt-4 whitespace-pre-wrap text-zinc-900">{post.text}</p>
        )}

        {post.mediaUrl && (
          <div className="mt-4">
            {post.mediaType === "VIDEO" ? (
              <video
                src={post.mediaUrl}
                controls
                className="w-full rounded-lg"
              />
            ) : (
              <Image
                src={post.mediaUrl}
                alt="Mídia do post"
                width={800}
                height={450}
                className="w-full rounded-lg"
                unoptimized
              />
            )}
          </div>
        )}

        <div className="mt-4 flex gap-4 text-sm text-zinc-500">
          <span>{post._count.likes} curtidas</span>
          <span>{post._count.comments} comentários</span>
        </div>
      </article>

      {post.comments.length > 0 && (
        <div className="mt-6 space-y-3">
          <h2 className="font-semibold">
            Comentários ({post._count.comments})
          </h2>
          {post.comments.map((comment) => (
            <div key={comment.id} className="rounded-lg border border-zinc-100 p-3 text-sm">
              <span className="font-medium">
                {comment.authorMember?.user.username ?? "Anônimo"}
              </span>
              <p className="mt-0.5 text-zinc-600">{comment.content}</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
