import { getEventById } from "@/services/event.service";
import { notFound } from "next/navigation";
import Link from "next/link";
import { MapsProvider } from "@/components/maps-provider";
import { Map } from "@/components/map";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await getEventById(id);

  if (!event) notFound();

  const dateStr = event.date.toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const timeStr = event.date.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <span className="inline-block rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium">
          {event.type.replace(/_/g, " ")}
        </span>
        <h1 className="mt-2 text-3xl font-bold">{event.title}</h1>
      </div>

      <div className="mb-6 rounded-xl border border-zinc-200 p-4">
        <h2 className="font-semibold">Detalhes</h2>
        <p className="mt-2 text-sm text-zinc-600">
          <span className="font-medium">Data:</span> {dateStr} às {timeStr}
        </p>
        <p className="mt-1 text-sm text-zinc-600">
          <span className="font-medium">Local:</span> {event.address}
        </p>
        <p className="mt-1 text-sm text-zinc-600">
          <span className="font-medium">Cidade:</span> {event.city}
        </p>
        {event.price && (
          <p className="mt-1 text-sm text-zinc-600">
            <span className="font-medium">Valor:</span> {event.price}
          </p>
        )}
        {event.series && (
          <p className="mt-1 text-sm text-zinc-600">
            <span className="font-medium">Série:</span> {event.series.title}
          </p>
        )}
      </div>

      {event.latitude && event.longitude && (
        <div className="mb-6">
          <MapsProvider>
            <Map
              center={{ lat: event.latitude, lng: event.longitude }}
              title={event.title}
            />
          </MapsProvider>
        </div>
      )}

      <div className="mb-6 rounded-xl border border-zinc-200 p-4">
        <h2 className="font-semibold">Organizador</h2>
        {event.authorChurch ? (
          <Link
            href={`/churches/${event.authorChurch.id}`}
            className="mt-1 block text-sm text-zinc-600 underline"
          >
            {event.authorChurch.name}
          </Link>
        ) : event.authorMember ? (
          <p className="mt-1 text-sm text-zinc-600">
            {event.authorMember.user.username}
          </p>
        ) : (
          <p className="mt-1 text-sm text-zinc-400">Desconhecido</p>
        )}
      </div>

      {event.comments.length > 0 && (
        <div className="rounded-xl border border-zinc-200 p-4">
          <h2 className="mb-3 font-semibold">
            Comentários ({event._count.comments})
          </h2>
          <div className="space-y-3">
            {event.comments.map((comment) => (
              <div key={comment.id} className="text-sm">
                <span className="font-medium">
                  {comment.authorMember?.user.username ?? "Anônimo"}
                </span>
                <p className="mt-0.5 text-zinc-600">{comment.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
