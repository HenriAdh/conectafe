import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user?.isPlatformAdmin) {
    redirect("/404");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-zinc-200 bg-zinc-900">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/admin/churches" className="text-lg font-bold text-white">
            ConectaFé Admin
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link
              href="/admin/churches"
              className="text-zinc-300 hover:text-white"
            >
              Igrejas pendentes
            </Link>
            <Link href="/app/feed" className="text-zinc-300 hover:text-white">
              Voltar ao app
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        {children}
      </main>
    </div>
  );
}
