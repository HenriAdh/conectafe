import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/api/auth/signin");
  }

  if (!session.user.username) {
    redirect("/app/onboarding/username");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/app/feed" className="text-lg font-bold">
            ConectaFé
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link
              href="/app/feed"
              className="text-zinc-600 hover:text-zinc-900"
            >
              Feed
            </Link>
            <Link
              href="/events"
              className="text-zinc-600 hover:text-zinc-900"
            >
              Eventos
            </Link>
            <Link
              href="/churches"
              className="text-zinc-600 hover:text-zinc-900"
            >
              Igrejas
            </Link>
            <Link
              href="/app/notifications"
              className="text-zinc-600 hover:text-zinc-900"
            >
              Notificações
            </Link>
            <span className="text-xs text-zinc-400">
              {session.user.username}
            </span>
            <form action="/api/auth/signout" method="POST">
              <input type="hidden" name="_csrf" value="" />
              <button
                type="submit"
                className="text-xs text-red-600 hover:text-red-700"
              >
                Sair
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        {children}
      </main>
    </div>
  );
}
