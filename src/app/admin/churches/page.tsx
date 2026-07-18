import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { listPendingChurches } from "@/services/church.service";
import { ApproveRejectButtons } from "@/components/approve-reject-buttons";

export const dynamic = "force-dynamic";

export default async function AdminChurchesPage() {
  const session = await auth();
  if (!session?.user?.isPlatformAdmin) {
    redirect("/404");
  }

  const churches = await listPendingChurches();

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold">
        Igrejas pendentes de aprovação
      </h1>

      {churches.length === 0 ? (
        <p className="text-zinc-500">Nenhuma igreja pendente.</p>
      ) : (
        <div className="space-y-4">
          {churches.map((church) => (
            <div
              key={church.id}
              className="rounded-xl border border-zinc-200 p-4"
            >
              <h2 className="text-lg font-semibold">{church.name}</h2>
              <p className="text-sm text-zinc-600">
                {church.city} &middot; {church.denomination}
              </p>
              {church.description && (
                <p className="mt-2 text-sm text-zinc-500">
                  {church.description}
                </p>
              )}
              <div className="mt-4 flex gap-3">
                <ApproveRejectButtons churchId={church.id} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
