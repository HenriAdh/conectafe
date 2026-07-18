# Testes, upload Cloudinary, notificações e README

**Data**: 2026-07-17
**Branch/PR**: feat/testes-upload-notificacoes-readme

## O que foi feito

- Testes unitários e de integração para services e actions
- Serviço de upload de imagens via Cloudinary + componente client + route handler
- Gatilhos automáticos de notificação (FOL-02, FOL-03, FOL-04)
- README completo com instruções de setup

## Por quê

Tarefas 1, 2, 4 e 6 das recomendações pós-build do PRD — cobertura de testes, upload de mídia, notificações e documentação do projeto.

## O que mudou tecnicamente

- Schema: nenhuma mudança
- Migrations: nenhuma
- Server Actions / Route Handlers afetados: `POST /api/upload`
- Services afetados:
  - `upload.service.ts` (novo) — upload/delete no Cloudinary
  - `notification.service.ts` — novas funções `notifyChurchFollowers`, `notifyUserFollowers`, `notifyPostAuthor`, `notifyEventAuthor`
  - `event.service.ts` — `createChurchEvent` agora notifica seguidores; `toggleGoing` notifica seguidores do membro
  - `comment.service.ts` — `createPostComment` e `createEventComment` notificam autores
- Componentes: `image-upload.tsx` (novo) — upload drag/drop com preview
- Testes: `notification.service.test.ts` (novo), `comment.service.test.ts` (novo), mocks atualizados no `prisma.ts`

## Como foi testado

- Unitário: 53 testes passando (8 arquivos)
  - `services/notification.service.test.ts` (6 casos)
  - `services/comment.service.test.ts` (4 casos)
  - `services/event.service.test.ts` (11 casos) — mocks de notificação adicionados
  - Serviços existentes mantidos: church, member, post
  - Actions: admin (5), auth (4)
- E2E: n/a
- Manual: lint passa com apenas 1 warning (img tag no image-upload)

## Impacto e riscos conhecidos

Nenhum risco conhecido — mudanças são aditivas (novos services, novas funções) sem alteração de schema ou contratos de API existentes.
