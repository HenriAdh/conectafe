"use client";

import { useActionState } from "react";
import { approveChurchAction, rejectChurchAction } from "@/actions/admin";
import { useRouter } from "next/navigation";

export function ApproveRejectButtons({ churchId }: { churchId: string }) {
  const router = useRouter();

  const [, approveAction, approvePending] = useActionState(
    async () => {
      const result = await approveChurchAction(churchId);
      if (result.success) router.refresh();
      return result;
    },
    { success: false, error: "" },
  );

  const [, rejectAction, rejectPending] = useActionState(
    async () => {
      const result = await rejectChurchAction(churchId);
      if (result.success) router.refresh();
      return result;
    },
    { success: false, error: "" },
  );

  return (
    <>
      <form action={approveAction}>
        <button
          type="submit"
          disabled={approvePending}
          className="rounded-lg bg-green-600 px-4 py-2 text-sm text-white transition hover:bg-green-700 disabled:opacity-50"
        >
          {approvePending ? "Aprovando..." : "Aprovar"}
        </button>
      </form>
      <form action={rejectAction}>
        <button
          type="submit"
          disabled={rejectPending}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white transition hover:bg-red-700 disabled:opacity-50"
        >
          {rejectPending ? "Rejeitando..." : "Rejeitar"}
        </button>
      </form>
    </>
  );
}
