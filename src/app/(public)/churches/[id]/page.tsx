import { getChurchById } from "@/services/church.service";
import { notFound } from "next/navigation";
import Link from "next/link";
import { MapsProvider } from "@/components/maps-provider";
import { Map } from "@/components/map";

export const dynamic = "force-dynamic";

export default async function ChurchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const church = await getChurchById(id);

  if (!church || church.status !== "APPROVED") {
    notFound();
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">{church.name}</h1>
        <p className="mt-1 text-zinc-600">
          {church.city} &middot; {church.denomination}
        </p>
      </div>

      {church.description && (
        <p className="mb-6 text-zinc-700">{church.description}</p>
      )}

      <div className="mb-6 rounded-xl border border-zinc-200 p-4">
        <h2 className="font-semibold">Informações</h2>
        <p className="mt-2 text-sm text-zinc-600">
          <span className="font-medium">Endereço:</span> {church.address}
        </p>
        <p className="mt-1 text-sm text-zinc-600">
          <span className="font-medium">Denominação:</span>{" "}
          {church.denomination}
        </p>
        <p className="mt-1 text-sm text-zinc-600">
          <span className="font-medium">Seguidores:</span>{" "}
          {church._count.follows}
        </p>
        <p className="mt-1 text-sm text-zinc-600">
          <span className="font-medium">Eventos:</span>{" "}
          {church._count.events}
        </p>
      </div>

      {church.latitude && church.longitude && (
        <div className="mb-6">
          <MapsProvider>
            <Map
              center={{ lat: church.latitude, lng: church.longitude }}
              title={church.name}
            />
          </MapsProvider>
        </div>
      )}

      <div className="flex gap-3">
        <Link
          href={`/events?church=${church.id}`}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white transition hover:bg-zinc-800"
        >
          Ver eventos
        </Link>
      </div>
    </main>
  );
}
