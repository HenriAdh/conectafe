"use client";

import { useActionState } from "react";
import { completeOnboardingAction } from "@/actions/auth";

export function OnboardingForm() {
  const [state, formAction, isPending] = useActionState(
    async (_prev: unknown, formData: FormData) => {
      return completeOnboardingAction({
        username: formData.get("username"),
        displayName: formData.get("displayName"),
      });
    },
    { success: false, error: "" },
  );

  return (
    <form action={formAction} className="mx-auto max-w-md space-y-6">
      <div>
        <label htmlFor="displayName" className="block text-sm font-medium text-zinc-700">
          Nome de exibição
        </label>
        <input
          id="displayName"
          name="displayName"
          type="text"
          required
          minLength={2}
          maxLength={60}
          className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
        />
        {state.fieldErrors?.displayName && (
          <p className="mt-1 text-sm text-red-600">
            {state.fieldErrors.displayName[0]}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="username" className="block text-sm font-medium text-zinc-700">
          Username
        </label>
        <input
          id="username"
          name="username"
          type="text"
          required
          minLength={3}
          maxLength={30}
          pattern="^[a-zA-Z0-9_]+$"
          className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
        />
        <p className="mt-1 text-xs text-zinc-500">
          Letras, números e underscore. Será seu identificador único.
        </p>
        {state.fieldErrors?.username && (
          <p className="mt-1 text-sm text-red-600">
            {state.fieldErrors.username[0]}
          </p>
        )}
      </div>

      {state.error && !state.fieldErrors && (
        <p className="text-sm text-red-600">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Salvando..." : "Concluir cadastro"}
      </button>
    </form>
  );
}
