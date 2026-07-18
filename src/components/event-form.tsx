"use client";

import { useActionState } from "react";
import {
  createMemberEventAction,
  createChurchEventAction,
} from "@/actions/events";
import { useRouter } from "next/navigation";

interface AdminChurch {
  churchId: string;
  church: { id: string; name: string };
}

export function EventForm({
  adminChurches,
}: {
  adminChurches: AdminChurch[];
}) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    async (_prev: unknown, formData: FormData) => {
      const eventType = formData.get("type") as string;
      const churchId = formData.get("churchId") as string;

      const commonFields = {
        title: formData.get("title"),
        type: formData.get("type"),
        date: formData.get("date"),
        address: formData.get("address"),
        city: formData.get("city"),
        price: formData.get("price") || undefined,
      };

      const memberTypes = ["CELULA", "CULTO_LAR", "ESTUDO_BIBLICO"];
      const isMemberEvent = memberTypes.includes(eventType);

      if (isMemberEvent) {
        const result = await createMemberEventAction(commonFields);
        if (result.success && result.data) router.push(`/events/${result.data.id}`);
        return result;
      }

      if (!churchId) {
        return {
          success: false,
          error: "Selecione uma igreja para criar este tipo de evento.",
        };
      }

      const result = await createChurchEventAction(churchId, commonFields);
      if (result.success && result.data) router.push(`/events/${result.data.id}`);
      return result;
    },
    { success: false, error: "" },
  );

  const isOfficial = (type: string) =>
    ["CONGRESSO", "CANTATA", "CULTO_ESPECIAL"].includes(type);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-zinc-700">
          Título
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          minLength={3}
          maxLength={120}
          className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
        />
        {state.fieldErrors?.title && (
          <p className="mt-1 text-sm text-red-600">{state.fieldErrors.title[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="type" className="block text-sm font-medium text-zinc-700">
          Tipo
        </label>
        <select
          id="type"
          name="type"
          required
          className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
          onChange={(e) => {
            const churchSelect = document.getElementById(
              "church-select",
            ) as HTMLDivElement;
            if (churchSelect) {
              churchSelect.style.display = isOfficial(e.target.value)
                ? "block"
                : "none";
            }
          }}
        >
          <option value="CELULA">Célula</option>
          <option value="CULTO_LAR">Culto no lar</option>
          <option value="ESTUDO_BIBLICO">Estudo bíblico</option>
          <option value="CONGRESSO">Congresso</option>
          <option value="CANTATA">Cantata</option>
          <option value="CULTO_ESPECIAL">Culto especial</option>
        </select>
        {state.fieldErrors?.type && (
          <p className="mt-1 text-sm text-red-600">{state.fieldErrors.type[0]}</p>
        )}
      </div>

      <div id="church-select" style={{ display: "none" }}>
        <label htmlFor="churchId" className="block text-sm font-medium text-zinc-700">
          Igreja organizadora
        </label>
        <select
          id="churchId"
          name="churchId"
          className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
        >
          <option value="">Selecione uma igreja</option>
          {adminChurches.map((ac) => (
            <option key={ac.churchId} value={ac.churchId}>
              {ac.church.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="date" className="block text-sm font-medium text-zinc-700">
          Data e horário
        </label>
        <input
          id="date"
          name="date"
          type="datetime-local"
          required
          className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
        />
        {state.fieldErrors?.date && (
          <p className="mt-1 text-sm text-red-600">{state.fieldErrors.date[0]}</p>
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
          className="mt-1 block w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
        />
        {state.fieldErrors?.city && (
          <p className="mt-1 text-sm text-red-600">{state.fieldErrors.city[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="price" className="block text-sm font-medium text-zinc-700">
          Valor (opcional)
        </label>
        <input
          id="price"
          name="price"
          type="text"
          maxLength={100}
          placeholder='Ex: "Gratuito", "R$ 20,00"'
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
        {isPending ? "Salvando..." : "Criar evento"}
      </button>
    </form>
  );
}
