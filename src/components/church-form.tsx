"use client";

import { useActionState } from "react";
import { createChurchAction } from "@/actions/churches";
import { useRouter } from "next/navigation";

export function ChurchForm() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    async (_prev: unknown, formData: FormData) => {
      const result = await createChurchAction({
        name: formData.get("name"),
        address: formData.get("address"),
        city: formData.get("city"),
        denomination: formData.get("denomination"),
        description: formData.get("description") || undefined,
      });

      if (result.success && result.data) {
        router.push(`/churches/${result.data.id}`);
      }

      return result;
    },
    { success: false, error: "" },
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-zinc-700">
          Nome da igreja
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          minLength={3}
          maxLength={120}
          className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
        />
        {state.fieldErrors?.name && (
          <p className="mt-1 text-sm text-red-600">{state.fieldErrors.name[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="address" className="block text-sm font-medium text-zinc-700">
          Endereço
        </label>
        <input
          id="address"
          name="address"
          type="text"
          required
          minLength={5}
          maxLength={300}
          className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
        />
        {state.fieldErrors?.address && (
          <p className="mt-1 text-sm text-red-600">{state.fieldErrors.address[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="city" className="block text-sm font-medium text-zinc-700">
          Cidade
        </label>
        <input
          id="city"
          name="city"
          type="text"
          required
          minLength={2}
          className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
        />
        {state.fieldErrors?.city && (
          <p className="mt-1 text-sm text-red-600">{state.fieldErrors.city[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="denomination" className="block text-sm font-medium text-zinc-700">
          Denominação
        </label>
        <input
          id="denomination"
          name="denomination"
          type="text"
          required
          minLength={2}
          className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
        />
        {state.fieldErrors?.denomination && (
          <p className="mt-1 text-sm text-red-600">{state.fieldErrors.denomination[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-zinc-700">
          Descrição (opcional)
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          maxLength={1000}
          className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
        />
      </div>

      {state.error && !state.fieldErrors && (
        <p className="text-sm text-red-600">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Salvando..." : "Cadastrar igreja"}
      </button>
    </form>
  );
}
