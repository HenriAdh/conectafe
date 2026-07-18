import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { markAllNotificationsReadAction } from "@/actions/notifications";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const session = await auth();
  if (!session?.user) redirect("/api/auth/signin");
  if (!session.user.username) redirect("/app/onboarding/username");

  const member = await prisma.member.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (!member) {
    return <p className="text-zinc-500">Perfil não encontrado.</p>;
  }

  const notifications = await prisma.notification.findMany({
    where: { recipientId: member.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold">Notificações</h1>
        {notifications.some((n) => !n.read) && (
          <form action={async () => { await markAllNotificationsReadAction(); }}>
            <button
              type="submit"
              className="text-sm text-zinc-600 underline hover:text-zinc-900"
            >
              Marcar todas como lidas
            </button>
          </form>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="text-center text-zinc-500">
          Nenhuma notificação ainda.
        </p>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-lg border p-3 ${n.read ? "border-zinc-100" : "border-zinc-300 bg-zinc-50"}`}
            >
              <p className="text-sm text-zinc-800">
                {n.type.replace(/_/g, " ")}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {n.createdAt.toLocaleDateString("pt-BR")}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
