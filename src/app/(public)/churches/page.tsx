import { listApprovedChurches } from "@/services/church.service";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function ChurchesPage() {
  const churches = await listApprovedChurches({});

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold">Igrejas</h1>
      <p className="mt-1 text-zinc-600">
        Conheça igrejas verificadas na plataforma.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {churches.map((church) => (
          <Link
            key={church.id}
            href={`/churches/${church.id}`}
            className="rounded-xl border border-zinc-200 p-4 transition hover:border-zinc-400 hover:shadow-sm"
          >
            <h2 className="font-semibold">{church.name}</h2>
            <p className="mt-1 text-sm text-zinc-500">{church.city}</p>
            <p className="text-sm text-zinc-500">{church.denomination}</p>
            {church.description && (
              <p className="mt-2 text-sm text-zinc-600 line-clamp-2">
                {church.description}
              </p>
            )}
          </Link>
        ))}
        {churches.length === 0 && (
          <p className="col-span-full text-center text-zinc-400">
            Nenhuma igreja encontrada.
          </p>
        )}
      </div>
    </main>
  );
}
