import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EventForm } from "@/components/event-form";

export default async function NewEventPage() {
  const session = await auth();
  if (!session?.user) redirect("/api/auth/signin");

  const adminChurches = await prisma.churchAdmin.findMany({
    where: { userId: session.user.id },
    include: { church: { select: { id: true, name: true } } },
  });

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-6 text-2xl font-bold">Criar evento</h1>
      <EventForm adminChurches={adminChurches} />
    </div>
  );
}
