---
name: docs-changelog
description: Use this skill at the end of every non-trivial task in the ConectaFé project — new feature, schema change, non-trivial bug fix, or architecture change — to create the required record in docs/changes/. Trigger it whenever the user says "documenta isso", "registra a mudança", or whenever you (the agent) are about to mark a task as done, per AGENTS.md's "Definição de tarefa concluída". Do not trigger for pure formatting/typo fixes with no behavior change.
---

# Docs Changelog (ConectaFé)

Toda tarefa relevante gera um arquivo em `docs/changes/`. Isso é parte da definição de "tarefa concluída" no `AGENTS.md` — não é opcional nem algo para "fazer depois em lote".

## Quando criar o registro

Criar para: feature nova, mudança de schema do Prisma, fix de bug não trivial, mudança de arquitetura/decisão técnica.

Não criar para: typo, reformatação, ajuste de lint sem mudança de comportamento.

## Onde e como nomear

```
docs/changes/YYYY-MM-DD-titulo-curto-em-kebab-case.md
```

Usar a data real da tarefa. Se já existir um arquivo com o mesmo nome no mesmo dia, sufixar `-2`, `-3`, etc. — nunca sobrescrever o registro de outra tarefa.

Se `docs/` ou `docs/changes/` ainda não existir no repositório, criar a pasta nesta primeira tarefa que a exigir.

## Template obrigatório

```markdown
# <Título curto e descritivo>

**Data**: YYYY-MM-DD
**Branch/PR**: <nome da branch ou #número do PR, se já souber>

## O que foi feito

<2–4 linhas, direto ao ponto, sem repetir o título>

## Por quê

<Qual requisito do PRD motivou (ex: EVT-09, CHU-07), qual bug, ou qual decisão de arquitetura. Referenciar o ID do requisito quando existir.>

## O que mudou tecnicamente

- Schema: <tabelas/campos alterados, ou "nenhuma mudança de schema">
- Migrations: <nome da migration gerada, ou "nenhuma">
- Server Actions / Route Handlers afetados: <lista>
- Services afetados: <lista>

## Como foi testado

- Unitário: <arquivos/casos novos ou atualizados>
- Integração: <arquivos/casos novos ou atualizados>
- E2E: <se aplicável>
- Manual: <o que foi testado manualmente e por que não foi possível automatizar — se não houve, escrever "n/a">

## Impacto e riscos conhecidos

<Ex: migration destrutiva, mudança de contrato de rota usada pelo roadmap mobile, necessidade de backfill de dados, nenhum risco conhecido, etc.>
```

## Regras

1. **Preencher todos os campos.** Se algo genuinamente não se aplica, escrever "n/a" explicitamente — não deletar a seção nem deixar em branco, para deixar claro que foi considerado e não esquecido.
2. **"Como foi testado" tem que corresponder à realidade.** Se um teste E2E foi pulado (`test.todo`), esse é o lugar para justificar por quê — não deixar isso só como comentário perdido no código.
3. **Mudança de schema do Prisma sempre atualiza também a seção 5 do PRD** (Modelagem de Dados) quando o modelo lógico mudar — o registro em `docs/changes/` não substitui isso, é complementar.
4. **Não duplicar o diff no arquivo.** O registro é um resumo para humano entender rapidamente o "porquê" e "o quê" — não copiar blocos de código inteiros; linkar para os arquivos/PRs quando precisar de detalhe.
5. Se o fluxo do time usa Pull Request (ver skill `git-commit-flow`), a descrição do PR deve referenciar este arquivo em vez de duplicar o conteúdo.

## Exemplo mínimo válido

```markdown
# Permite Colaborador criar série de eventos

**Data**: 2026-07-17
**Branch/PR**: feat/colaborador-cria-serie

## O que foi feito

Server Action `createEventSeriesAction` passou a aceitar chamadas de usuários com role
COLLABORATOR na igreja, não só MASTER.

## Por quê

Requisito CHU-11 permite que a Igreja (Master ou Colaborador) agrupe eventos em séries;
a implementação anterior restringia incorretamente a Master.

## O que mudou tecnicamente

- Schema: nenhuma mudança
- Migrations: nenhuma
- Server Actions / Route Handlers afetados: `createEventSeriesAction`
- Services afetados: `event-series.service.ts` (guard trocado de requireChurchMaster para requireChurchAdmin)

## Como foi testado

- Unitário: `event-series.service.test.ts` — caso "colaborador pode criar série" adicionado
- Integração: `actions/events.test.ts` — caso de autorização atualizado
- E2E: n/a
- Manual: n/a

## Impacto e riscos conhecidos

Nenhum risco conhecido — mudança restrita a autorização, sem alteração de schema ou contrato de API.
```
