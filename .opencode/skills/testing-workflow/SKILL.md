---
name: testing-workflow
description: Use this skill for every code change in the ConectaFé project that touches src/services/, src/actions/, app/api/**/route.ts, or any component with non-trivial logic — creating events, posts, follows, church approval, permissions, etc. Trigger it whenever the user asks to implement a feature, fix a bug, or says "escreve os testes", "testa isso", "cobre esse caso" — and proactively even if they don't ask, since every behavior change in this project requires tests. Covers unit tests for services, integration tests for Server Actions/Route Handlers (authorization + business rules), and E2E tests for critical flows (onboarding, create event, follow church, approve church). Also covers regression tests for bug fixes.
---

# Testing Workflow (ConectaFé)

Neste projeto nenhuma mudança de comportamento é considerada pronta sem teste (ver AGENTS.md, seção "Testes"). Esta skill define **qual tipo de teste escrever para cada camada** e o mínimo de casos exigido.

## 1. Decidir o nível do teste

| Camada alterada                                                  | Tipo de teste                                        |
| ---------------------------------------------------------------- | ---------------------------------------------------- |
| Função pura em `src/services/*.ts`                               | **Unitário**                                         |
| Server Action em `src/actions/*.ts`                              | **Integração** (banco de teste ou mock do Prisma)    |
| Route Handler em `app/api/**/route.ts`                           | **Integração** (request/response real)               |
| Fluxo de várias telas (onboarding, criar evento, aprovar igreja) | **E2E**                                              |
| Bug corrigido, qualquer camada                                   | Regressão: teste que falha sem o fix e passa com ele |

Se a mudança tocar mais de uma camada (ex: Server Action nova que chama service novo), escrever teste unitário do service **e** teste de integração da action — não é "ou".

## 2. Testes unitários de `services/`

Cobrir sempre:

- Caminho feliz.
- Cada regra de negócio do PRD relevante à função (ex: `EVT-09` — qualquer admin da igreja pode editar/remover evento oficial, independente de quem criou).
- Casos de borda: entrada vazia/nula em campo opcional, valores no limite (ex: `title` com 3 caracteres, o mínimo do schema `zod`).
- Erros esperados (ex: tentar criar evento oficial vinculado a igreja com `status !== APPROVED"`).

```ts
// src/services/event.service.test.ts
describe("createEvent", () => {
  it("cria evento oficial quando a igreja está aprovada", async () => { ... });
  it("rejeita evento oficial de igreja pendente", async () => { ... });
  it("permite qualquer admin (master ou colaborador) editar o evento oficial", async () => { ... }); // EVT-09
});
```

## 3. Testes de integração de Server Actions / Route Handlers

O foco aqui é **autorização** e **contrato de resposta**, não reimplementar o teste unitário do service:

- Sem sessão → retorno de erro apropriado (nunca sucesso, nunca exceção não tratada).
- Usuário autenticado sem a role certa → erro de autorização (ex: Membro comum tentando `approveChurchAction`, Colaborador tentando `updateChurchAction`).
- Usuário autorizado + payload inválido → `fieldErrors` preenchido, `success: false`.
- Usuário autorizado + payload válido → `success: true`, dado persistido de fato (checar no banco de teste, não só o retorno da action).
- Efeito colateral esperado ocorreu (ex: notificação criada quando igreja é aprovada).

Usar banco de teste isolado (Postgres via Docker, resetado entre suites) sempre que a Server Action grava dados reais — mock de Prisma só quando o teste for puramente sobre a lógica de orquestração, não sobre a query em si.

## 4. Testes de Route Handlers públicos

Além do checklist acima, cobrir:

- Paginação (cursor) funciona e não duplica/pula itens.
- Filtros (`city`, `type`, `from/to`) aplicados corretamente.
- Status HTTP corretos: `200` sucesso, `400` validação, `401`/`403` auth, `404` não encontrado — nunca `200` com corpo vazio para representar erro.

## 5. Testes E2E (fluxos críticos)

Cobrir pelo menos:

1. Login/onboarding: OAuth (mock do provider) → obrigatoriedade de escolher username único antes de acessar `/feed`.
2. Criar evento como Membro (tipo menor) e como Igreja (tipo oficial), incluindo o caso de tentar criar tipo oficial sem ser admin de igreja (deve falhar).
3. Seguir igreja → notificação in-app aparece quando essa igreja publica evento.
4. Aprovar/rejeitar igreja como Admin da plataforma, incluindo tentativa de acesso por usuário não-admin (deve ser bloqueado antes mesmo de renderizar, via middleware).

## 6. Regras que não podem ser quebradas

- Nunca `it.skip`/`test.todo` sem justificar explicitamente no arquivo de `docs/changes/` da tarefa (ver skill `docs-changelog`).
- Rodar a suíte completa (`npm test` ou o comando configurado) antes de considerar a tarefa concluída — não só o arquivo novo.
- Todo teste que depende de banco deve limpar seu próprio estado (setup/teardown), para não deixar testes acoplados por ordem de execução.
- Teste de regressão de bug: nomear de forma que a intenção fique óbvia, ex: `it("não deixa Colaborador remover outro admin (regressão #123)")`.

## Depois de escrever os testes

Seguir também `docs-changelog` (registrar como foi testado) e `git-commit-flow` (commitar testes junto com o código, no mesmo commit lógico — nunca testes num commit separado "depois").
