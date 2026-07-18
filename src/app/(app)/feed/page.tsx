import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getFeed } from "@/services/post.service";
import { FeedPostList } from "@/components/feed-post-list";

export const dynamic = "force-dynamic";

export default async function FeedPage() {
  const session = await auth();
  if (!session?.user) redirect("/api/auth/signin");
  if (!session.user.username) redirect("/app/onboarding/username");

  const posts = await getFeed(session.user.id);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold">Feed</h1>
        <div className="flex gap-2">
          <Link
            href="/events/new"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white transition hover:bg-zinc-800"
          >
            Criar evento
          </Link>
          <Link
            href="/churches/new"
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm transition hover:bg-zinc-100"
          >
            Cadastrar igreja
          </Link>
        </div>
      </div>

      <FeedPostList posts={posts} />
    </div>
  );
}
