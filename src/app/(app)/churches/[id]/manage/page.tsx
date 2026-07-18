import { getChurchById } from "@/services/church.service";
import { auth } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";

export default async function ManageChurchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/api/auth/signin");

  const { id } = await params;
  const church = await getChurchById(id);

  if (!church) notFound();

  const isAdmin = church.admins.some((a) => a.user.id === session.user.id);
  if (!isAdmin) redirect(`/churches/${id}`);

  const currentAdmin = church.admins.find(
    (a) => a.user.id === session.user.id,
  );
  const isMaster = currentAdmin?.role === "MASTER";

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold">Gerenciar {church.name}</h1>

      <section className="mb-8">
        <h2 className="mb-3 text-lg font-semibold">Administradores</h2>
        <div className="space-y-2">
          {church.admins.map((admin) => (
            <div
              key={admin.id}
              className="flex items-center justify-between rounded-lg border border-zinc-200 p-3"
            >
              <div>
                <p className="font-medium">{admin.user.name}</p>
                <p className="text-sm text-zinc-500">@{admin.user.username}</p>
              </div>
              <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-medium">
                {admin.role === "MASTER" ? "Master" : "Colaborador"}
              </span>
            </div>
          ))}
        </div>
      </section>

      {!isMaster && (
        <p className="text-sm text-zinc-500">
          Apenas o Master pode editar dados da igreja e gerenciar
          administradores.
        </p>
      )}
    </div>
  );
}
