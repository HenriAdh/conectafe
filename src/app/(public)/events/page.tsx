import { listEvents } from "@/services/event.service";
import Link from "next/link";
import { MapsProvider } from "@/components/maps-provider";
import { EventsMap } from "@/components/events-map";

export const dynamic = "force-dynamic";

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>;
}) {
  const { city } = await searchParams;
  const events = await listEvents({ city, from: new Date() });

  const pins = events
    .filter((e) => e.latitude && e.longitude)
    .map((e) => ({
      id: e.id,
      title: e.title,
      lat: e.latitude!,
      lng: e.longitude!,
    }));

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold">Eventos</h1>
      <p className="mt-1 text-zinc-600">
        {city ? `Eventos em ${city}` : "Descubra eventos perto de você"}
      </p>

      {pins.length > 0 && (
        <div className="mt-4">
          <MapsProvider>
            <EventsMap events={pins} />
          </MapsProvider>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => {
          const dateStr = event.date.toLocaleDateString("pt-BR", {
            day: "numeric",
            month: "short",
            year: "numeric",
          });
          const authorName =
            event.authorChurch?.name ??
            event.authorMember?.user.username ??
            "Desconhecido";

          return (
            <Link
              key={event.id}
              href={`/events/${event.id}`}
              className="rounded-xl border border-zinc-200 p-4 transition hover:border-zinc-400 hover:shadow-sm"
            >
              <span className="inline-block rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium">
                {event.type.replace(/_/g, " ")}
              </span>
              <h2 className="mt-2 font-semibold">{event.title}</h2>
              <p className="mt-1 text-sm text-zinc-500">{dateStr}</p>
              <p className="text-sm text-zinc-500">{event.city}</p>
              <p className="mt-2 text-xs text-zinc-400">Por {authorName}</p>
            </Link>
          );
        })}
        {events.length === 0 && (
          <p className="col-span-full text-center text-zinc-400">
            Nenhum evento encontrado.
          </p>
        )}
      </div>
    </main>
  );
}
