---
name: git-commit-flow
description: Use this skill whenever a ConectaFé task is finished and needs to be committed and pushed to git — after implementing a feature, fixing a bug, or making any change that passed lint and tests. Trigger on phrases like "sobe isso no git", "commita", "abre um PR", or proactively at the end of any coding task per AGENTS.md's "Definição de tarefa concluída". Covers branch naming, Conventional Commits messages in Portuguese, pre-push checks, and what must never be committed or force-pushed.
---

# Git Commit Flow (ConectaFé)

Regras de versionamento do projeto (ver `AGENTS.md`, seção Git). Commit e push só acontecem **depois** que lint, testes e documentação (`docs-changelog`) já estiverem prontos — esta skill é o último passo de uma tarefa, não o primeiro.

## 1. Checklist pré-commit (bloqueante)

Antes de rodar qualquer `git add`/`git commit`, confirmar:

- [ ] `next lint` passa, sem `eslint-disable` novo não justificado
- [ ] Suíte de testes completa passa (ver skill `testing-workflow`)
- [ ] Registro criado em `docs/changes/` (ver skill `docs-changelog`)
- [ ] Nenhum arquivo sensível no diff: `.env`, `.env.local`, chaves/tokens, `node_modules/`, `.next/`

Se qualquer item falhar, **parar e resolver antes** — não commitar "pra não perder o trabalho" e arrumar depois.

```bash
git status
git diff --stat
```

Revisar a lista de arquivos alterados antes de adicionar — se aparecer algo de `.env*`, `*.pem`, `*.key`, ou pasta de build, remover do stage (`git restore --staged <arquivo>`) e checar o `.gitignore`.

## 2. Branch

Nunca commitar direto em `main`/`master`. Criar (ou confirmar que já está em) uma branch por tarefa:

```bash
git checkout -b <tipo>/<descricao-curta>
```

Prefixos de tipo (mesmos do Conventional Commits): `feat`, `fix`, `refactor`, `test`, `docs`, `chore`.

Exemplos: `feat/criar-evento-membro`, `fix/n-mais-1-listagem-eventos`, `chore/indices-event-city`.

## 3. Commits

Atômicos: um commit = uma mudança coesa que compila e passa nos testes sozinha. Não misturar feature + refactor não relacionado.

Mensagem no padrão [Conventional Commits](https://www.conventionalcommits.org/), **em português**, no imperativo, descrevendo o efeito:

```
<tipo>(<escopo opcional>): <descrição no imperativo, efeito da mudança>

[corpo opcional explicando o "porquê", se não for óbvio]
```

Exemplos bons:

```
feat(events): permite Colaborador criar série de eventos
fix(events): corrige N+1 na listagem de eventos por cidade
test(churches): cobre autorização de aprovação de igreja
docs: registra mudança de permissão de série de eventos
```

Exemplos ruins (evitar): `feat: mexendo no events.ts`, `fix: ajustes`, `wip`, `commit`.

Código de teste vai **no mesmo commit** da mudança que ele cobre — nunca em commit separado "de teste" depois.

```bash
git add <arquivos relevantes>
git commit -m "feat(events): permite Colaborador criar série de eventos"
```

## 4. Push

```bash
git push -u origin <nome-da-branch>
```

Se o fluxo do time usa Pull Request: abrir o PR com descrição curta (2-4 linhas) apontando para o arquivo correspondente em `docs/changes/` — não duplicar o conteúdo do changelog na descrição do PR, só referenciar.

## 5. Proibições absolutas

- **Nunca** `git push --force` / `--force-with-lease` em branch compartilhada (`main`, `develop`).
- **Nunca** `git rebase -i` ou `git commit --amend` em commits já enviados a uma branch compartilhada.
- **Nunca** commitar segredos. Se um segredo foi commitado por engano mesmo em branch local não enviada, remover do commit (`git reset`/recriar o commit) antes de dar push — não só adicionar ao `.gitignore` daqui pra frente.
- **Nunca** decidir sozinho em caso de conflito que pareça exigir force push ou reescrita de histórico compartilhado — parar e perguntar ao usuário.

## 6. Se não tiver certeza

Credenciais de push ausentes, branch protegida, remoto não configurado, ou qualquer situação de git que pareça arriscada: parar e perguntar antes de agir, em vez de tentar contornar (ex: não trocar de estratégia de auth do git sozinho, não desabilitar proteção de branch).
