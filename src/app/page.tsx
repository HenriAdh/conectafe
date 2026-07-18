import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-4 text-center">
      <h1 className="text-5xl font-bold tracking-tight">ConectaFé</h1>
      <p className="mt-4 text-lg text-zinc-600">
        Descubra eventos, siga igrejas e conecte-se com pessoas de fé.
      </p>
      <div className="mt-8 flex gap-4">
        <Link
          href="/events"
          className="rounded-lg bg-zinc-900 px-6 py-3 text-white transition hover:bg-zinc-800"
        >
          Ver eventos
        </Link>
        <Link
          href="/churches"
          className="rounded-lg border border-zinc-300 px-6 py-3 transition hover:bg-zinc-100"
        >
          Igrejas
        </Link>
      </div>
    </main>
  );
}
