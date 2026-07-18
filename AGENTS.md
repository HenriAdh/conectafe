# AGENTS.md — ConectaFé

Instruções para qualquer agente de código (Claude Code, Copilot, Cursor, etc.) que trabalhar neste repositório. Estas regras têm prioridade sobre atalhos de conveniência — se uma tarefa parecer exigir quebrar alguma regra abaixo, pare e sinalize isso em vez de contornar.

## 1. Stack do projeto (contexto obrigatório)

- **Framework**: Next.js (App Router), sempre a versão estável mais recente disponível no `package.json` — não fazer downgrade "para simplificar".
- **ORM/Banco**: Prisma + PostgreSQL.
- **Auth**: NextAuth.js (Auth.js) com `PrismaAdapter`, sessão `jwt`.
- **Validação**: `zod` em toda Server Action e Route Handler.
- **Estrutura**: ver `docs/prd.md` (ou o PRD vigente) para a árvore de pastas (`app/`, `actions/`, `services/`, `lib/`, `prisma/`).

Antes de propor uma solução, o agente deve verificar a versão real do Next.js instalada (`package.json`) e usar os padrões correspondentes a ela (ex: `use cache`, `after()`, Server Actions estáveis, etc. — não usar API depreciada de versões antigas do Pages Router nem inventar API que não existe na versão instalada).

## 2. Next.js — melhores práticas obrigatórias

- **Server Components por padrão.** Só usar `"use client"` quando houver necessidade real de interatividade/estado/efeitos no browser. Justificar no código (comentário curto) quando um Client Component for grande.
- **Server Actions** para toda mutação chamada pela própria aplicação web. **Route Handlers** (`app/api/**/route.ts`) reservados para leitura pública e para o que futuramente será consumido pelo app mobile — não duplicar lógica entre os dois; ambos devem chamar a mesma função em `src/services/`.
- **Nunca** colocar lógica de negócio direto em componentes de página — página/rota chama Server Action/Route Handler, que chama `services/`.
- Usar `revalidatePath` / `revalidateTag` de forma explícita após mutações que afetam dados exibidos em outras rotas. Não deixar cache desatualizado silenciosamente.
- Formulários usam `useActionState`/`useFormStatus` (ou o hook equivalente da versão instalada) para exibir estado de loading e erro — nunca um `try/catch` mudo que só loga no console.
- Metadata (`generateMetadata`), `loading.tsx` e `error.tsx` devem existir em toda rota pública relevante (evento, igreja, post — que geram link compartilhável).

## 3. Banco de dados — uso eficiente do Prisma

- **Nunca fazer N+1.** Usar `include`/`select` para trazer relações necessárias em uma única query. Se um loop está chamando `prisma.*.findUnique` dentro de um `.map`/`for`, isso é bug, não estilo.
- **`select` explícito** sempre que a query não precisar do registro inteiro — evitar trafegar colunas desnecessárias (ex: não puxar `Church` inteira só para pegar o `name`).
- Operações relacionadas que precisam ser atômicas (ex: aprovar igreja + criar notificação; criar evento + vincular à série) devem usar `prisma.$transaction`.
- Índices: toda coluna usada em `where`/`orderBy` com frequência (ex: `Event.city`, `Event.date`, `Post.createdAt`, chaves estrangeiras de listagem) precisa ter índice no `schema.prisma` — não deixar para depois.
- Paginação obrigatória em qualquer listagem que pode crescer sem limite (feed, eventos, seguidores, notificações). Usar cursor-based pagination (`cursor` + `take`), não `OFFSET` alto.
- Uma única instância singleton do `PrismaClient` (`lib/prisma.ts`), nunca instanciar `new PrismaClient()` dentro de rota/action/serviço.
- Migrations sempre via `prisma migrate dev` (dev) / `prisma migrate deploy` (produção) — nunca editar o schema do banco direto ou usar `db push` em produção.

## 4. Proibido erro silencioso

- **Nunca** usar `catch (e) {}` vazio, nem `catch` que só faz `console.log` e segue como se nada tivesse acontecido.
- Todo `catch` deve: (a) logar com contexto suficiente para debug (não só `error.message`), e (b) propagar um erro tratável para quem chamou — lançar exceção tipada, retornar `{ error }` explícito, ou usar `error.tsx`/`notFound()` do Next, dependendo da camada.
- Server Actions devem retornar um formato de resultado explícito (ex: `{ success: boolean; error?: string; data?: T }`), nunca falhar sem o client saber — nada de mutação que "parece" ter funcionado no formulário mas não persistiu.
- Erros de validação (`zod`) devem ser retornados de forma estruturada (campo + mensagem), nunca engolidos.
- Não usar `// @ts-ignore` ou `any` para "fazer o erro sumir" — corrigir a tipagem ou, se for realmente necessário um escape, usar `// @ts-expect-error` com comentário explicando por quê, e isso deve ser exceção rara, não hábito.
- Erros inesperados em Route Handlers devem retornar status HTTP correto (4xx/5xx) com corpo de erro consistente, nunca `200` com corpo vazio ou inconsistente.

## 5. Lint — zero tolerância a supressão

- Rodar `next lint` (ou o comando de lint configurado) antes de considerar qualquer tarefa concluída. Build/PR com lint quebrado não é uma entrega válida.
- **Proibido**: `eslint-disable`, `eslint-disable-next-line`, ou qualquer comentário de supressão de regra, salvo se:
  1. Não houver nenhuma forma razoável de corrigir o código-fonte, **e**
  2. O agente explicar no próprio PR/commit por que a exceção é necessária, **e**
  3. For usado no escopo mais estreito possível (linha específica, nunca arquivo inteiro, nunca regra desligada globalmente no `eslint.config.*`).
- Não editar `eslint.config.*`/`.eslintrc*` para afrouxar regras (remover regra, baixar de `error` para `warn`, adicionar pasta a `ignorePatterns`) como forma de "passar no lint" — o objetivo é corrigir o código, não a régua.
- Regras de tipagem do TypeScript (`strict` no `tsconfig.json`) permanecem ativas; não desabilitar `strict` nem campos relacionados (`strictNullChecks`, etc.) para fazer erro de tipo sumir.

## 6. Testes — sempre, sem exceção

Toda alteração de comportamento (Server Action, Route Handler, função de `services/`, componente com lógica não trivial) deve vir acompanhada de teste. "Depois eu escrevo o teste" não é aceitável como entrega.

- **Unitário**: funções em `src/services/` — cobrir o caminho feliz e os principais casos de erro/borda (ex: `createChurchEvent` sem ser admin da igreja deve rejeitar).
- **Integração**: Server Actions e Route Handlers que tocam o banco — usar banco de teste (Postgres local via Docker ou similar) ou mocks do Prisma Client, cobrindo autorização (Membro comum não pode aprovar igreja, Colaborador não pode editar dados da igreja, etc.) e regras de negócio do PRD (ex: `EVT-09`, unicidade de `username`).
- **E2E (quando aplicável)**: fluxos críticos de usuário — login/onboarding, criar evento, seguir igreja, aprovar igreja como Admin.
- Testes de regressão: todo bug corrigido ganha um teste que falha sem o fix e passa com ele.
- Rodar a suíte de testes completa antes de considerar a tarefa concluída. Task com teste quebrado não está pronta.
- Não marcar teste como `skip`/`todo`/`it.skip` para "resolver depois" sem justificativa explícita registrada na documentação (seção 7).

## 7. Documentação obrigatória de cada mudança

Toda tarefa relevante (feature nova, mudança de schema, fix de bug não trivial, mudança de arquitetura) deve gerar um registro em `docs/`:

```
docs/
  changes/
    YYYY-MM-DD-titulo-curto.md
```

Cada arquivo de mudança deve conter, de forma objetiva:

- **O que foi feito** (resumo de 2–4 linhas)
- **Por quê** (qual requisito do PRD / bug / decisão motivou)
- **O que mudou tecnicamente** (schema, rotas/actions afetadas, migrations)
- **Como foi testado** (quais testes foram criados/atualizados, e se algo foi testado manualmente e por quê não foi possível automatizar)
- **Impacto/riscos conhecidos** (ex: migration destrutiva, mudança de contrato de API usada pelo roadmap mobile)

Mudanças de schema do banco também devem atualizar a seção 5 do PRD (Modelagem de Dados) quando o modelo lógico mudar, não só o `schema.prisma`.

Se o repositório ainda não tiver `docs/`, o agente deve criá-la nesta primeira tarefa que a exigir.

## 8. Git — commit e push obrigatórios ao final de cada tarefa

Nenhuma tarefa termina só "no disco". Ao concluir uma tarefa que passou pelos critérios da seção 9, o agente deve versionar e subir a mudança.

- **Branch**: nunca commitar direto em `main`/`master`. Criar uma branch por tarefa, nomeada `tipo/descricao-curta` (ex: `feat/criar-evento-membro`, `fix/n+1-listagem-eventos`, `chore/indices-event-city`).
- **Commits atômicos**: cada commit deve representar uma mudança coesa e compilável (não misturar feature nova + refactor não relacionado no mesmo commit). Preferir várias mensagens pequenas a uma gigante.
- **Mensagens de commit**: usar [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`), em português, no imperativo, descrevendo o efeito da mudança — não o processo (ex: `feat: permite Colaborador criar evento oficial`, não `feat: mexendo no events.ts`).
- **Nunca commitar**:
  - Arquivos de ambiente (`.env`, `.env.local`) ou qualquer segredo/token/chave de API.
  - `node_modules`, artefatos de build (`.next/`), ou dumps de banco.
  - Código com lint quebrado, testes falhando, ou supressões de lint não justificadas (seções 5 e 6).
- **Antes de dar `push`**, o agente deve confirmar que os critérios 1–6 da seção 9 estão satisfeitos — commit e push só acontecem depois disso, nunca antes.
- **Push**: subir a branch para o remoto (`git push -u origin <branch>`) ao final da tarefa. Se o fluxo do time usar Pull Request, abrir o PR com uma descrição curta apontando para o arquivo criado em `docs/changes/` daquela tarefa (não duplicar o conteúdo, apenas linkar/referenciar).
- **PR sempre para develop**: todo Pull Request deve ter `develop` como branch de destino (base). Nunca abrir PR direto para `main`. Se o projeto ainda não tiver `develop` no remoto, criar a branch `develop` a partir de `main` antes de abrir o PR.
- **Nunca usar `--force` / `--force-with-lease`** em branch compartilhada (`main`, `develop`) e nunca reescrever histórico (`rebase -i`, `commit --amend`) de commits que já foram enviados a uma branch compartilhada.
- Se o agente não tiver certeza sobre credenciais de push, permissão de branch protegida, ou se algo no fluxo de git parecer arriscado (ex: precisa de force push para resolver conflito), deve parar e perguntar em vez de decidir sozinho.

## 9. Definição de "tarefa concluída"

Uma tarefa só é considerada concluída quando **todos** os itens abaixo forem verdadeiros:

1. Código segue Server Components/Server Actions/Route Handlers conforme seção 2.
2. Nenhuma query N+1 introduzida; queries novas revisadas quanto a `select`/índice/paginação (seção 3).
3. Nenhum erro é engolido silenciosamente (seção 4).
4. `next lint` passa sem supressões novas (seção 5).
5. Testes novos/atualizados existem e a suíte completa passa (seção 6).
6. Registro criado/atualizado em `docs/changes/` (seção 7).
7. Mudanças commitadas em branch própria, com mensagens no padrão da seção 8, e enviadas (`push`) ao remoto.

Se qualquer item não puder ser cumprido, o agente deve parar e explicar o motivo em vez de entregar a tarefa como concluída.
