---
name: server-action-scaffold
description: >-
  Use this skill whenever writing, editing, or reviewing a Next.js Server Action in the
  ConectaFé project (any file under src/actions/, or any function with "use server" that
  mutates data). This includes creating events, posts, comments, likes, follows, church admin
  management, approvals, and any other mutation. Also use it when the user asks to "create a
  server action", "add a mutation", "implementar a action de X", or when reviewing a PR that
  touches src/actions/. Enforces the project's mandatory pattern - zod validation, auth/role
  guards, calling into src/services/ instead of inline business logic, structured error returns
  (no silent failures), and cache revalidation.
---

# Server Action Scaffold (ConectaFé)

Toda Server Action do projeto segue o mesmo esqueleto. Não inventar variações — copiar o padrão abaixo e adaptar.

## Estrutura obrigatória

```ts
"use server";

import { z } from "zod";
import { auth } from "@/lib/auth";
import { requireChurchAdmin } from "@/lib/guards"; // ou requireAuth / requirePlatformAdmin
import { createEvent } from "@/services/event.service";
import { revalidatePath } from "next/cache";

const schema = z.object({
  title: z.string().min(3).max(120),
  date: z.coerce.date(),
  // ...demais campos, sempre com regras reais (não z.any())
});

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

export async function createChurchEventAction(
  churchId: string,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  // 1. Auth
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Não autenticado." };
  }

  // 2. Autorização (nunca pular — ver lib/guards.ts)
  const authz = await requireChurchAdmin(session.user.id, churchId);
  if (!authz.ok) {
    return { success: false, error: authz.reason };
  }

  // 3. Validação de entrada
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Dados inválidos.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  // 4. Regra de negócio SEMPRE em services/, nunca inline aqui
  try {
    const event = await createEvent({ churchId, ...parsed.data });

    // 5. Revalidação explícita — nunca deixar cache velho silenciosamente
    revalidatePath(`/churches/${churchId}`);
    revalidatePath("/events");

    return { success: true, data: { id: event.id } };
  } catch (err) {
    // 6. Nunca engolir erro. Logar com contexto e devolver algo tratável.
    console.error("[createChurchEventAction] falha ao criar evento", {
      churchId,
      userId: session.user.id,
      err,
    });
    return {
      success: false,
      error: "Não foi possível criar o evento. Tente novamente.",
    };
  }
}
```

## Checklist antes de considerar a Server Action pronta

1. **Auth primeiro, sempre.** `await auth()` é a primeira linha de lógica. Sem sessão → retorno de erro imediato, nunca prosseguir "para ver o que acontece".
2. **Guard de autorização específico da regra de negócio.** Use `requireAuth()`, `requireChurchAdmin(userId, churchId, role?)` ou `requirePlatformAdmin(userId)` de `lib/guards.ts`. Se o guard certo não existir ainda, crie-o em `guards.ts` — não escreva a checagem ad-hoc dentro da action.
3. **Validação com `zod`**, com regras reais (min/max, formato, enum) — nunca `z.any()` ou pular validação "porque o form já valida no client".
4. **Zero lógica de negócio na action.** A action só faz auth → validação → chamar `services/*.ts` → revalidar cache → formatar resposta. Query de banco, cálculo, regra de quem-pode-o-quê: tudo em `services/`.
5. **Retorno sempre estruturado** no formato `ActionResult<T>` (`success`/`error`/`data`). Nunca `throw` cru saindo da action para o client, e nunca um retorno implícito de `undefined` em caminho de erro.
6. **Todo `catch` loga com contexto** (não só `error.message` — inclua os IDs relevantes) e retorna uma mensagem amigável. Erro engolido silenciosamente é bug, não está pronto.
7. **`revalidatePath`/`revalidateTag`** para toda rota que exibe o dado alterado. Esquecer isso é a causa nº 1 de "salvei mas não aparece".
8. **Sem `any`/`@ts-ignore`** para contornar erro de tipo — corrigir o tipo.

## Client-side: como consumir

No formulário/component, usar `useActionState` (React 19 / Next.js App Router) para expor loading e erro — nunca um `onClick` que chama a action e ignora o resultado:

```tsx
"use client";
import { useActionState } from "react";
import { createChurchEventAction } from "@/actions/events";

const [state, formAction, isPending] = useActionState(
  async (_prev: unknown, formData: FormData) =>
    createChurchEventAction(churchId, Object.fromEntries(formData)),
  { success: false, error: "" },
);
```

Mostrar `state.error` / `state.fieldErrors` na UI. Nunca deixar uma falha de mutação invisível para quem preencheu o formulário.

## Depois de escrever a Server Action

Esta skill cobre só a implementação. Antes de considerar a tarefa concluída, seguir também:

- `testing-workflow` — toda Server Action nova precisa de teste de integração cobrindo autorização e o caminho de erro.
- `docs-changelog` — registrar a mudança em `docs/changes/`.
- `git-commit-flow` — branch, commit e push da mudança.
