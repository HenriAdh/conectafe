# ConectaFé — PRD Técnico

## 1. Visão Geral

### Conceito

**ConectaFé** é uma plataforma social para cristãos descobrirem eventos, seguirem igrejas e se conectarem por meio de fé, comunidade e atividades.

### Problema

Cristãos têm dificuldade de descobrir eventos de igrejas e comunidades locais (cultos especiais, congressos, células, estudos bíblicos) e de se conectar com outras pessoas de fé além do círculo da própria igreja. Hoje essa descoberta acontece de forma fragmentada — grupos de WhatsApp, redes sociais genéricas, boca a boca — sem um lugar central pensado para esse propósito.

### Proposta de valor / Diferencial

Não é só uma agenda de eventos. É uma rede social cristã viva.

O usuário não entra só para ver datas, mas para:

- Conhecer eventos por perto
- Fazer amigos
- Fortalecer a fé
- Descobrir igrejas

### Mercado inicial

Lançamento focado no Brasil.

## 2. Personas e Tipos de Usuário

O sistema possui três tipos de agente, sendo que uma mesma conta de usuário pode acumular múltiplos papéis (ex: ser Membro e também administrador de uma ou mais Igrejas).

### 2.1 Membro

Uma conta = uma pessoa física.

**Pode:**

- Criar e editar perfil
- Seguir igrejas
- Seguir outras pessoas
- Favoritar eventos
- Confirmar participação em eventos ("Vou")
- Criar eventos "menores", sem necessidade de aprovação:
  - Célula
  - Culto no lar
  - Estudo bíblico
- Postar fotos, vídeos e textos no feed
- Curtir, comentar e compartilhar publicações e eventos

### 2.2 Igreja

Entidade própria (não é uma conta de usuário) — funciona como um "perfil institucional", semelhante a uma empresa. Uma conta de usuário pode administrar **múltiplas** igrejas.

Cadastro de uma nova Igreja fica **pendente de aprovação manual** por um Admin da plataforma antes de ficar público e verificado.

Dentro de cada Igreja existem dois papéis (roles) de administração:

| Role            | Permissões                                                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Master**      | Editar dados da igreja, gerenciar outros administradores (adicionar/remover Colaboradores), tudo que o Colaborador pode fazer               |
| **Colaborador** | Criar eventos oficiais, postar fotos/vídeos, criar séries de eventos — não pode editar dados da igreja nem gerenciar outros administradores |

**Uma Igreja (via seus administradores) pode:**

- Ter perfil verificado (após aprovação)
- Criar eventos oficiais:
  - Congresso
  - Cantata
  - Cultos especiais
- Postar fotos e vídeos
- Criar séries de eventos (ex: "Semana de Avivamento")
- Ver quem favoritou / vai participar dos eventos

### 2.3 Admin da Plataforma

Papel interno, gerenciado via painel administrativo próprio (não é autoatendimento). Responsável por:

- Aprovar (ou rejeitar) cadastros de novas Igrejas _(ativo no MVP)_
- Moderação de conteúdo e denúncias _(responsabilidade futura da role — sem fluxo ativo no MVP, ver seção 3 e 8.4)_

> Escopo do painel de Admin no MVP detalhado na seção 3 (Escopo do MVP).

## 3. Escopo do MVP

### Entra no MVP

- Cadastro/login com OAuth
- Perfil de Membro
- Perfil de Igreja (cadastro com aprovação manual + roles Master/Colaborador)
- Painel de Admin da plataforma — **apenas** aprovação/rejeição de cadastro de Igrejas
- Criação de evento:
  - Membro: eventos "menores" (Célula, Culto no lar, Estudo bíblico)
  - Igreja: eventos oficiais (Congresso, Cantata, Cultos especiais) e séries de eventos
- Listagem de eventos por cidade
- Ações em evento: "Vou" e "Favoritar"
- Feed com posts (foto, vídeo, texto)
- Curtir e comentar (posts e eventos)
- Compartilhar: geração de link público do post/evento (sem repost interno por enquanto)
- Sistema de seguidores (seguir Igreja e seguir Pessoa)
- Notificações in-app quando:
  - Igreja seguida posta um evento
  - Amigo seguido confirma participação em algo
  - Alguém comenta uma publicação sua

### Fica para depois (ver Roadmap Pós-MVP, seção 9)

- Notificações push e por email
- Repost / compartilhamento interno (feed nativo)
- Galeria de fotos pós-evento
- Versículo do dia e frases cristãs automatizadas no feed
- Moderação de conteúdo e denúncias no painel de Admin
- Multi-cidade avançado, multi-idioma, app mobile nativo

## 4. Requisitos Funcionais

Requisitos numerados por módulo para facilitar rastreabilidade (ex: ao abrir tarefas/issues).

### 4.1 Autenticação (AUTH)

| ID      | Requisito                                                                                                                                                                               |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AUTH-01 | O sistema deve permitir cadastro e login via OAuth (Google e Apple), implementado com **NextAuth.js (Auth.js)** e o `PrismaAdapter`                                                     |
| AUTH-02 | No primeiro login, o sistema deve pré-preencher nome de exibição e avatar a partir do `profile` retornado pelo provider OAuth (Google/Apple) no callback `signIn`/`jwt` do NextAuth     |
| AUTH-03 | O usuário deve escolher um **username** único no primeiro login — implementado como etapa de onboarding pós-login (redirect controlado por middleware enquanto `username` for nulo)     |
| AUTH-04 | O usuário deve poder editar o nome de exibição e o username posteriormente (respeitando unicidade do username), via Server Action                                                       |
| AUTH-05 | O sistema deve manter sessão autenticada via **NextAuth com estratégia `session.strategy = "jwt"`** (cookie httpOnly assinado, sem tabela `Session` no banco)                           |
| AUTH-06 | O `session.user` deve ser enriquecido no callback `session` do NextAuth com `id`, `username` e `isPlatformAdmin`, para uso direto em Server Components, Server Actions e Route Handlers |

### 4.2 Perfil de Membro (MEM)

| ID     | Requisito                                                                                                |
| ------ | -------------------------------------------------------------------------------------------------------- |
| MEM-01 | O Membro possui: username, nome de exibição, foto de perfil, bio                                         |
| MEM-02 | O Membro pode informar (opcional) localização (cidade) e denominação                                     |
| MEM-03 | Localização e denominação são usadas para filtrar/sugerir eventos e conteúdo relevante                   |
| MEM-04 | O Membro pode seguir e deixar de seguir Igrejas                                                          |
| MEM-05 | O Membro pode seguir e deixar de seguir outros Membros                                                   |
| MEM-06 | O Membro pode favoritar e desfavoritar eventos                                                           |
| MEM-07 | O Membro pode confirmar presença ("Vou") em eventos                                                      |
| MEM-08 | O Membro pode criar eventos do tipo Célula, Culto no lar ou Estudo bíblico, sem necessidade de aprovação |
| MEM-09 | O Membro pode publicar posts (foto, vídeo ou texto) no feed                                              |
| MEM-10 | O Membro pode curtir, comentar e gerar link de compartilhamento de posts e eventos                       |
| MEM-11 | O Membro pode denunciar um post, evento ou perfil                                                        |

### 4.3 Igreja (CHU)

| ID     | Requisito                                                                                                                                       |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| CHU-01 | Qualquer Membro autenticado pode cadastrar uma nova Igreja                                                                                      |
| CHU-02 | O cadastro de Igreja inclui: nome, endereço, denominação, descrição (opcional), foto/logo (opcional), redes sociais (opcional)                  |
| CHU-03 | Toda Igreja recém-cadastrada entra com status "pendente" e não é pública até aprovação de um Admin                                              |
| CHU-04 | Ao aprovar, a Igreja recebe selo de perfil verificado e passa a ser pública/pesquisável                                                         |
| CHU-05 | O criador da Igreja se torna automaticamente administrador com role **Master**                                                                  |
| CHU-06 | O Master pode editar os dados da Igreja                                                                                                         |
| CHU-07 | O Master pode adicionar e remover outros administradores (role Colaborador)                                                                     |
| CHU-08 | O Colaborador pode criar eventos oficiais e publicar posts em nome da Igreja, mas não pode editar dados da Igreja nem gerenciar administradores |
| CHU-09 | Uma mesma conta de usuário pode administrar múltiplas Igrejas                                                                                   |
| CHU-10 | A Igreja (via Master ou Colaborador) pode criar eventos oficiais: Congresso, Cantata, Cultos especiais                                          |
| CHU-11 | A Igreja pode agrupar eventos em séries (ex: "Semana de Avivamento")                                                                            |
| CHU-12 | A Igreja pode publicar posts (foto/vídeo) no feed                                                                                               |
| CHU-13 | A Igreja pode visualizar quem favoritou e quem confirmou presença em seus eventos                                                               |

### 4.4 Eventos (EVT)

| ID     | Requisito                                                                                                                                                                                         |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EVT-01 | Todo evento possui: título, organizador (Membro ou Igreja), data e horário, local (endereço + coordenadas via Google Maps), tipo, banner (opcional), valor (opcional — texto livre ou "gratuito") |
| EVT-02 | O tipo de evento define quem pode criá-lo: eventos "menores" (Célula, Culto no lar, Estudo bíblico) → qualquer Membro; eventos oficiais (Congresso, Cantata, Culto especial) → apenas Igreja      |
| EVT-03 | O sistema deve listar eventos filtráveis por cidade                                                                                                                                               |
| EVT-04 | Usuários podem confirmar presença ("Vou") e favoritar eventos                                                                                                                                     |
| EVT-05 | Usuários podem comentar em eventos                                                                                                                                                                |
| EVT-06 | O sistema deve gerar um link público compartilhável para cada evento                                                                                                                              |
| EVT-07 | O organizador do evento pode ver a lista de quem favoritou e de quem confirmou presença                                                                                                           |
| EVT-08 | Usuários podem denunciar um evento                                                                                                                                                                |
| EVT-09 | Um evento oficial de Igreja pode ser editado ou removido por **qualquer** administrador (Master ou Colaborador) da Igreja organizadora, independentemente de quem o criou                         |

### 4.5 Feed / Posts (FEED)

| ID      | Requisito                                                                                                              |
| ------- | ---------------------------------------------------------------------------------------------------------------------- |
| FEED-01 | O feed exibe posts de Igrejas e Membros que o usuário segue, em ordem cronológica (sem algoritmo de relevância no MVP) |
| FEED-02 | Um post pertence sempre a um autor: um Membro ou uma Igreja                                                            |
| FEED-03 | Um post pode conter foto, vídeo ou texto                                                                               |
| FEED-04 | Usuários podem curtir e comentar em posts                                                                              |
| FEED-05 | O sistema deve gerar um link público compartilhável para cada post                                                     |
| FEED-06 | Usuários podem denunciar um post                                                                                       |

### 4.6 Seguidores e Notificações (FOL)

| ID     | Requisito                                                                                       |
| ------ | ----------------------------------------------------------------------------------------------- |
| FOL-01 | Um Membro pode seguir Igrejas e outros Membros                                                  |
| FOL-02 | O sistema deve gerar notificação in-app quando uma Igreja seguida publica um novo evento        |
| FOL-03 | O sistema deve gerar notificação in-app quando um Membro seguido confirma presença em um evento |
| FOL-04 | O sistema deve gerar notificação in-app quando alguém comenta em uma publicação do usuário      |
| FOL-05 | O usuário pode visualizar suas notificações e marcá-las como lidas                              |

### 4.7 Denúncias (REPORT)

| ID        | Requisito                                                                                                 |
| --------- | --------------------------------------------------------------------------------------------------------- |
| REPORT-01 | Usuários podem denunciar posts, eventos e perfis, informando um motivo                                    |
| REPORT-02 | Denúncias ficam registradas para revisão manual futura por um Admin (sem fluxo de moderação ativo no MVP) |

### 4.8 Administração da Plataforma (ADM)

| ID     | Requisito                                                                                                                               |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| ADM-01 | Existe um painel de Admin separado (rota `/admin` protegida por middleware), acessível apenas por usuários com `isPlatformAdmin = true` |
| ADM-02 | O Admin pode visualizar a lista de Igrejas pendentes de aprovação                                                                       |
| ADM-03 | O Admin pode aprovar ou rejeitar o cadastro de uma Igreja                                                                               |

## 5. Modelagem de Dados

Modelagem pensada para virar diretamente o `schema.prisma`. Onde uma entidade pode pertencer tanto a um Membro quanto a uma Igreja (autoria de post/evento, comentários, curtidas), optamos por dois campos de chave estrangeira opcionais (padrão mais simples que polimorfismo genérico no Prisma), com regra de negócio garantindo que exatamente um dos dois esteja preenchido.

O modelo `User` segue o formato esperado pelo **`@auth/prisma-adapter`** do NextAuth.js, com os modelos auxiliares `Account` e `VerificationToken`. Como a sessão usa estratégia `jwt`, o modelo `Session` do adapter **não é necessário** (NextAuth não persiste sessão em banco nesse modo).

### 5.1 User

Conta de autenticação. Gerenciada pelo `PrismaAdapter` do NextAuth — os campos `name`, `email`, `emailVerified` e `image` seguem a convenção exigida pelo adapter.

| Campo                 | Tipo      | Observação                                                                     |
| --------------------- | --------- | ------------------------------------------------------------------------------ |
| id                    | uuid      | PK (`cuid()` por padrão do adapter)                                            |
| name                  | string?   | preenchido pelo provider OAuth no primeiro login                               |
| email                 | string?   | único                                                                          |
| emailVerified         | datetime? | campo padrão do NextAuth (não usado ativamente no MVP, providers são só OAuth) |
| image                 | string?   | avatar vindo do provider OAuth                                                 |
| username              | string?   | único, nulo até o usuário concluir o onboarding                                |
| isPlatformAdmin       | boolean   | default false                                                                  |
| accounts              | Account[] | relação 1:N com contas OAuth vinculadas                                        |
| member                | Member?   | relação 1:1 com o perfil de Membro                                             |
| createdAt / updatedAt | datetime  |                                                                                |

### 5.2 Account

Modelo padrão do `@auth/prisma-adapter`, guarda o vínculo entre o `User` e cada provider OAuth (Google, Apple).

| Campo             | Tipo    | Observação                |
| ----------------- | ------- | ------------------------- |
| id                | uuid    | PK                        |
| userId            | uuid    | FK → User                 |
| type              | string  | ex: "oauth"               |
| provider          | string  | "google" \| "apple"       |
| providerAccountId | string  | id do usuário no provider |
| refresh_token     | string? |                           |
| access_token      | string? |                           |
| expires_at        | int?    |                           |
| token_type        | string? |                           |
| scope             | string? |                           |
| id_token          | string? |                           |
| session_state     | string? |                           |

Constraint: único por (provider, providerAccountId).

### 5.3 VerificationToken

Modelo padrão do adapter, usado por fluxos de e-mail/magic link. Não é utilizado ativamente no MVP (login é 100% OAuth), mas mantido no schema por ser exigido pelo `PrismaAdapter`.

### 5.4 Member

Perfil público de Membro. Relação 1:1 com `User`.

| Campo        | Tipo    | Observação               |
| ------------ | ------- | ------------------------ |
| id           | uuid    | PK                       |
| userId       | uuid    | FK → User, único         |
| displayName  | string  | pré-preenchido via OAuth |
| avatarUrl    | string? |                          |
| bio          | string? |                          |
| city         | string? | opcional                 |
| denomination | string? | opcional                 |

### 5.5 Church

| Campo                 | Tipo                               | Observação                                         |
| --------------------- | ---------------------------------- | -------------------------------------------------- |
| id                    | uuid                               | PK                                                 |
| name                  | string                             |                                                    |
| address               | string                             |                                                    |
| city                  | string                             | derivada/extraída do endereço, usada para listagem |
| denomination          | string                             |                                                    |
| description           | string?                            | opcional                                           |
| logoUrl               | string?                            | opcional                                           |
| socialLinks           | json?                              | opcional (ex: `{instagram, youtube}`)              |
| status                | enum (PENDING, APPROVED, REJECTED) | default PENDING                                    |
| createdAt / updatedAt | datetime                           |                                                    |

### 5.6 ChurchAdmin

Tabela de ligação User ↔ Church com role.

| Campo    | Tipo                        | Observação  |
| -------- | --------------------------- | ----------- |
| id       | uuid                        | PK          |
| userId   | uuid                        | FK → User   |
| churchId | uuid                        | FK → Church |
| role     | enum (MASTER, COLLABORATOR) |             |

Constraint: único por (userId, churchId).

### 5.7 EventSeries

| Campo     | Tipo     | Observação                 |
| --------- | -------- | -------------------------- |
| id        | uuid     | PK                         |
| churchId  | uuid     | FK → Church                |
| title     | string   | ex: "Semana de Avivamento" |
| createdAt | datetime |                            |

### 5.8 Event

| Campo                 | Tipo                                                                         | Observação                                    |
| --------------------- | ---------------------------------------------------------------------------- | --------------------------------------------- |
| id                    | uuid                                                                         | PK                                            |
| title                 | string                                                                       |                                               |
| type                  | enum (CELULA, CULTO_LAR, ESTUDO_BIBLICO, CONGRESSO, CANTATA, CULTO_ESPECIAL) | define regra de quem pode criar               |
| authorMemberId        | uuid?                                                                        | FK → Member (preenchido se criado por Membro) |
| authorChurchId        | uuid?                                                                        | FK → Church (preenchido se criado por Igreja) |
| seriesId              | uuid?                                                                        | FK → EventSeries, opcional                    |
| date                  | datetime                                                                     |                                               |
| address               | string                                                                       |                                               |
| latitude / longitude  | float                                                                        | via Google Maps                               |
| bannerUrl             | string?                                                                      | opcional                                      |
| price                 | string?                                                                      | texto livre ou "Gratuito"                     |
| createdAt / updatedAt | datetime                                                                     |                                               |

### 5.9 Post

| Campo          | Tipo                 | Observação    |
| -------------- | -------------------- | ------------- |
| id             | uuid                 | PK            |
| authorMemberId | uuid?                | FK → Member   |
| authorChurchId | uuid?                | FK → Church   |
| text           | string?              |               |
| mediaUrl       | string?              | foto ou vídeo |
| mediaType      | enum (PHOTO, VIDEO)? |               |
| createdAt      | datetime             |               |

### 5.10 Comment

Comentário em Post ou Event.

| Campo          | Tipo     | Observação                                                |
| -------------- | -------- | --------------------------------------------------------- |
| id             | uuid     | PK                                                        |
| authorMemberId | uuid     | FK → Member (quem comenta é sempre um Membro autenticado) |
| postId         | uuid?    | FK → Post                                                 |
| eventId        | uuid?    | FK → Event                                                |
| content        | string   |                                                           |
| createdAt      | datetime |                                                           |

### 5.11 Like

Curtida em Post ou Event.

| Campo     | Tipo     | Observação  |
| --------- | -------- | ----------- |
| id        | uuid     | PK          |
| memberId  | uuid     | FK → Member |
| postId    | uuid?    | FK → Post   |
| eventId   | uuid?    | FK → Event  |
| createdAt | datetime |             |

Constraint: único por (memberId, postId) e por (memberId, eventId).

### 5.12 UserFollow

Membro segue Membro.

| Campo       | Tipo     | Observação  |
| ----------- | -------- | ----------- |
| id          | uuid     | PK          |
| followerId  | uuid     | FK → Member |
| followingId | uuid     | FK → Member |
| createdAt   | datetime |             |

### 5.13 ChurchFollow

Membro segue Igreja.

| Campo      | Tipo     | Observação  |
| ---------- | -------- | ----------- |
| id         | uuid     | PK          |
| followerId | uuid     | FK → Member |
| churchId   | uuid     | FK → Church |
| createdAt  | datetime |             |

### 5.14 EventInteraction

Une "Vou" e "Favoritar" — estados independentes por Membro/Evento.

| Campo     | Tipo    | Observação    |
| --------- | ------- | ------------- |
| id        | uuid    | PK            |
| memberId  | uuid    | FK → Member   |
| eventId   | uuid    | FK → Event    |
| going     | boolean | default false |
| favorited | boolean | default false |

Constraint: único por (memberId, eventId).

### 5.15 Notification

| Campo       | Tipo                                                                      | Observação                                      |
| ----------- | ------------------------------------------------------------------------- | ----------------------------------------------- |
| id          | uuid                                                                      | PK                                              |
| recipientId | uuid                                                                      | FK → Member                                     |
| type        | enum (NEW_EVENT_FROM_FOLLOWED_CHURCH, FRIEND_GOING_TO_EVENT, NEW_COMMENT) |                                                 |
| referenceId | uuid                                                                      | id da entidade relacionada (evento, post, etc.) |
| read        | boolean                                                                   | default false                                   |
| createdAt   | datetime                                                                  |                                                 |

### 5.16 Report

| Campo      | Tipo                               | Observação                |
| ---------- | ---------------------------------- | ------------------------- |
| id         | uuid                               | PK                        |
| reporterId | uuid                               | FK → Member               |
| targetType | enum (POST, EVENT, MEMBER, CHURCH) |                           |
| targetId   | uuid                               | id da entidade denunciada |
| reason     | string                             |                           |
| status     | enum (PENDING, REVIEWED)           | default PENDING           |
| createdAt  | datetime                           |                           |

## 6. Arquitetura Técnica

### 6.1 Stack

| Camada              | Tecnologia                                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------------------------- |
| Framework fullstack | **Next.js (App Router)**                                                                                   |
| Camada de dados     | Server Actions (mutações) + Route Handlers (leitura pública/futuro consumo mobile)                         |
| ORM                 | Prisma                                                                                                     |
| Banco de dados      | PostgreSQL                                                                                                 |
| UI                  | React (Server + Client Components), Tailwind CSS                                                           |
| Autenticação        | **NextAuth.js (Auth.js)** com `PrismaAdapter`, providers Google e Apple, sessão em `jwt`                   |
| Mapas               | Google Maps API (geocoding + exibição)                                                                     |
| Upload de mídia     | Cloudinary (fotos e vídeos)                                                                                |
| Notificações        | In-app apenas no MVP (push/email no roadmap)                                                               |
| Ambiente local      | Docker (Postgres via container)                                                                            |
| Deploy              | Vercel recomendado (fit natural para Next.js); alternativa em aberto para decidir na fase de implementação |

**Justificativa Cloudinary**: menor esforço de setup comparado a S3 (sem necessidade de configurar bucket, IAM e CDN manualmente), plano free adequado para MVP, e já entrega otimização/transformação de imagem e vídeo e CDN prontos.

**Justificativa Next.js fullstack**: elimina a necessidade de manter e sincronizar dois repositórios/deploys (API + frontend), reduz boilerplate de comunicação HTTP entre camadas via Server Actions, e mantém uma opção de saída para consumo externo (app mobile nativo, no roadmap) através dos Route Handlers em `/api`, que expõem os mesmos casos de uso via REST.

**Justificativa NextAuth.js**: integra nativamente com o App Router (Server Components, Middleware), já resolve o fluxo OAuth (Google/Apple) com less código próprio para gerenciar tokens/refresh, e o `PrismaAdapter` persiste `User`/`Account` direto no mesmo banco Postgres usado pelo resto da aplicação.

### 6.2 Estrutura de Repositório

**Um único repositório**, `conectafe-app`, contendo frontend e backend no mesmo projeto Next.js.

Gerenciador de pacotes: **npm**.

### 6.3 Estrutura do Projeto (Next.js App Router)

```
src/
  app/
    (public)/                    # rotas públicas (SSR/SSG), sem exigir sessão
      churches/
        page.tsx                 # listagem de igrejas
        [id]/page.tsx            # perfil público da igreja
      events/
        page.tsx                 # listagem de eventos (filtro por cidade)
        [id]/page.tsx            # detalhe do evento
      posts/
        [id]/page.tsx            # post individual (link compartilhável)
      members/
        [id]/page.tsx            # perfil público do membro
    (app)/                       # rotas autenticadas, protegidas por middleware
      feed/page.tsx
      notifications/page.tsx
      churches/new/page.tsx
      churches/[id]/manage/page.tsx
      events/new/page.tsx
      onboarding/username/page.tsx
    admin/                       # painel de Admin da plataforma
      churches/page.tsx          # fila de aprovação
    api/                         # Route Handlers (REST) — usados por integrações
      auth/[...nextauth]/route.ts
      churches/route.ts
      churches/[id]/route.ts
      events/route.ts
      events/[id]/route.ts
      posts/route.ts
      posts/[id]/route.ts
      admin/churches/route.ts
      admin/churches/[id]/approve/route.ts
      admin/churches/[id]/reject/route.ts
    layout.tsx
  actions/                       # Server Actions, organizadas por domínio
    auth.ts                      # concluir onboarding (definir username)
    churches.ts                  # criar igreja, editar, adicionar/remover admin
    events.ts                    # criar/editar/remover evento, going/favorite
    posts.ts                     # criar/remover post
    comments.ts
    likes.ts
    follows.ts
    notifications.ts
    reports.ts
  services/                      # regra de negócio pura, reaproveitada por
                                  # Server Actions e Route Handlers
    church.service.ts
    event.service.ts
    post.service.ts
    notification.service.ts
    ...
  lib/
    auth.ts                      # config do NextAuth (providers, callbacks, adapter)
    prisma.ts                    # instância singleton do PrismaClient
    guards.ts                    # requireAuth(), requireChurchAdmin(), requirePlatformAdmin()
  components/                    # componentes de UI (Server e Client Components)
  prisma/
    schema.prisma
  middleware.ts                  # protege /app/* e /admin/*, redireciona onboarding pendente
```

### 6.4 Convenções e Boas Práticas

- Validação de entrada via `zod`, tanto em Server Actions quanto em Route Handlers
- Variáveis de ambiente via `.env` local (Next.js `process.env`) e `.env.example` versionado
- Autenticação via `auth()` (helper do NextAuth v5) chamado em Server Components, Server Actions e Route Handlers; `middleware.ts` protege rotas de app/admin antes mesmo de renderizar
- Autorização por role (Membro, Master/Colaborador de Igreja, Admin da plataforma) centralizada em `lib/guards.ts`, chamada no início de cada Server Action / Route Handler sensível
- Migrations do banco gerenciadas pelo Prisma (`prisma migrate`)
- Regra de negócio isolada em `src/services`, para que Server Actions (fluxo web) e Route Handlers (fluxo REST/mobile futuro) nunca dupliquem lógica
- Lint e formatação: ESLint (config padrão Next.js) + Prettier

## 7. API — Visão Geral

No modelo fullstack em Next.js, a maior parte das **mutações** (criar, editar, curtir, seguir, etc.) é feita via **Server Actions**, chamadas diretamente por formulários e componentes — sem endpoint HTTP explícito. Os **Route Handlers** (`/app/api/**/route.ts`) são reservados para:

- Leitura pública que precisa ser consumida fora de um Server Component (ex: SSR de terceiros, compartilhamento)
- Todo o cadastro/login (NextAuth exige rota própria)
- Casos que servirão de base para o **app mobile nativo** do roadmap (seção 9), que não terá acesso a Server Actions e precisará de uma API REST tradicional

A tabela abaixo mantém o mapeamento funcional do MVP, indicando o mecanismo usado em cada caso.

### 7.1 Auth

| Mecanismo     | Rota / Ação                        | Descrição                                                                   |
| ------------- | ---------------------------------- | --------------------------------------------------------------------------- |
| Route Handler | `GET/POST /api/auth/[...nextauth]` | Login/cadastro/callback via OAuth Google e Apple (gerenciado pelo NextAuth) |
| Server Action | `completeOnboarding(username)`     | Define o username único no primeiro login                                   |

### 7.2 Members

| Mecanismo     | Rota / Ação                 | Descrição                                                        |
| ------------- | --------------------------- | ---------------------------------------------------------------- |
| Server Action | `updateMemberProfile(data)` | Editar perfil (nome, username, bio, cidade, denominação, avatar) |
| Route Handler | `GET /api/members/:id`      | **Pública.** Ver perfil público de um Membro                     |
| Route Handler | `GET /api/members?search=`  | **Pública.** Buscar membros por nome/username                    |

### 7.3 Churches

| Mecanismo     | Rota / Ação                                     | Descrição                                             |
| ------------- | ----------------------------------------------- | ----------------------------------------------------- |
| Server Action | `createChurch(data)`                            | Cadastrar nova Igreja (status inicial: PENDING)       |
| Route Handler | `GET /api/churches?city=&denomination=&search=` | **Pública.** Listar/buscar igrejas aprovadas          |
| Route Handler | `GET /api/churches/:id`                         | **Pública.** Ver perfil de uma Igreja                 |
| Server Action | `updateChurch(id, data)`                        | Editar dados da Igreja (apenas Master)                |
| Server Action | `listChurchAdmins(id)`                          | Listar administradores da Igreja (Master/Colaborador) |
| Server Action | `addChurchAdmin(id, userId)`                    | Adicionar administrador (apenas Master)               |
| Server Action | `removeChurchAdmin(id, userId)`                 | Remover administrador (apenas Master)                 |
| Server Action | `listMyChurches()`                              | Listar igrejas que o usuário autenticado administra   |

### 7.4 Events

| Mecanismo     | Rota / Ação                                       | Descrição                                                                                   |
| ------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Server Action | `createMemberEvent(data)`                         | Criar evento "menor" (Célula, Culto no lar, Estudo bíblico) — qualquer Membro               |
| Server Action | `createChurchEvent(churchId, data)`               | Criar evento oficial (Congresso, Cantata, Culto especial) — Master ou Colaborador da Igreja |
| Route Handler | `GET /api/events?city=&type=&churchId=&from=&to=` | **Pública.** Listar/filtrar eventos                                                         |
| Route Handler | `GET /api/events/:id`                             | **Pública.** Detalhe do evento                                                              |
| Server Action | `updateEvent(id, data)`                           | Editar evento (autor, se Membro; qualquer admin da Igreja organizadora, se evento oficial)  |
| Server Action | `deleteEvent(id)`                                 | Remover evento (autor, se Membro; qualquer admin da Igreja organizadora, se evento oficial) |
| Server Action | `toggleGoing(eventId)`                            | Marcar/desmarcar "Vou"                                                                      |
| Server Action | `toggleFavorite(eventId)`                         | Marcar/desmarcar "Favoritar"                                                                |
| Server Action | `listEventAttendees(eventId)`                     | Listar quem confirmou presença / favoritou                                                  |
| Server Action | `createEventSeries(churchId, title)`              | Criar série de eventos                                                                      |
| Route Handler | `GET /api/event-series/:id`                       | **Pública.** Ver série e seus eventos                                                       |

### 7.5 Posts

| Mecanismo     | Rota / Ação                        | Descrição                                            |
| ------------- | ---------------------------------- | ---------------------------------------------------- |
| Server Action | `createMemberPost(data)`           | Criar post como Membro                               |
| Server Action | `createChurchPost(churchId, data)` | Criar post em nome da Igreja (Master ou Colaborador) |
| Server Action | `getFeed()`                        | Feed do usuário autenticado (posts de quem segue)    |
| Route Handler | `GET /api/posts/:id`               | **Pública.** Ver post individual                     |
| Server Action | `deletePost(id)`                   | Remover post (autor)                                 |

### 7.6 Comments & Likes

| Mecanismo     | Rota / Ação                            | Descrição                  |
| ------------- | -------------------------------------- | -------------------------- |
| Server Action | `createPostComment(postId, content)`   | Comentar em post           |
| Server Action | `createEventComment(eventId, content)` | Comentar em evento         |
| Server Action | `deleteComment(id)`                    | Remover comentário (autor) |
| Server Action | `togglePostLike(postId)`               | Curtir/descurtir post      |
| Server Action | `toggleEventLike(eventId)`             | Curtir/descurtir evento    |

### 7.7 Follows

| Mecanismo     | Rota / Ação                      | Descrição                                   |
| ------------- | -------------------------------- | ------------------------------------------- |
| Server Action | `toggleMemberFollow(memberId)`   | Seguir/deixar de seguir Membro              |
| Server Action | `toggleChurchFollow(churchId)`   | Seguir/deixar de seguir Igreja              |
| Server Action | `listMyFollowing()`              | Listar quem/quais igrejas o usuário segue   |
| Route Handler | `GET /api/members/:id/followers` | **Pública.** Listar seguidores de um Membro |

### 7.8 Notifications

| Mecanismo     | Rota / Ação                  | Descrição                                  |
| ------------- | ---------------------------- | ------------------------------------------ |
| Server Action | `listMyNotifications()`      | Listar notificações do usuário autenticado |
| Server Action | `markNotificationRead(id)`   | Marcar notificação como lida               |
| Server Action | `markAllNotificationsRead()` | Marcar todas como lidas                    |

### 7.9 Reports

| Mecanismo     | Rota / Ação          | Descrição                                |
| ------------- | -------------------- | ---------------------------------------- |
| Server Action | `createReport(data)` | Denunciar post, evento, membro ou igreja |

### 7.10 Admin (painel interno)

| Mecanismo     | Rota / Ação                              | Descrição                                                          |
| ------------- | ---------------------------------------- | ------------------------------------------------------------------ |
| Route Handler | `GET /api/admin/churches?status=PENDING` | Listar igrejas pendentes de aprovação (apenas Admin da plataforma) |
| Server Action | `approveChurch(id)`                      | Aprovar igreja                                                     |
| Server Action | `rejectChurch(id)`                       | Rejeitar igreja                                                    |

> Os endpoints do painel de Admin usam Route Handler para leitura (mais simples de proteger via middleware baseado em path `/api/admin/**`) e Server Action para as mutações de aprovação/rejeição, chamadas diretamente da UI do painel.

## 8. Requisitos Não-Funcionais

### 8.1 Segurança

- Toda comunicação via HTTPS
- Autenticação via NextAuth.js (Google/Apple), sessão `jwt` em cookie httpOnly assinado, sem armazenamento de senha
- Autorização baseada em roles (Membro, Master/Colaborador de Igreja, Admin da plataforma) validada em `lib/guards.ts` e reforçada em `middleware.ts` para as rotas de `/app` e `/admin`
- Rate limiting básico em Route Handlers públicos e no fluxo de autenticação, para mitigar spam e criação de contas falsas
- Validação de entrada em todas as Server Actions e Route Handlers (schemas `zod`)

### 8.2 Privacidade e LGPD

Tratamento de dados pessoais em conformidade com a LGPD: coleta mínima necessária de dados, política de privacidade acessível ao usuário, e possibilidade de exclusão de conta e dos dados associados a pedido do usuário.

### 8.3 Performance e Escalabilidade

Sem metas numéricas específicas nesta fase — o MVP deve suportar um volume inicial pequeno de usuários (algumas centenas) sem necessidade de otimizações prematuras (cache, filas, etc.). Essas otimizações entram no roadmap conforme a necessidade real de escala se apresentar (ver seção 9).

### 8.4 Moderação de Conteúdo

No MVP não há fluxo ativo de moderação. Denúncias (seção 4.7) ficam registradas para revisão manual futura — a definição de um processo formal de moderação é item de roadmap.

### 8.5 Disponibilidade e Backup

Rotina de backup do banco de dados e estratégia de disponibilidade serão definidas na fase de deploy, fora do escopo deste documento.

## 9. Roadmap Pós-MVP

1. Multi-cidade avançado (recomendação geográfica, busca por proximidade)
2. Multi-idioma
3. App mobile nativo — consumirá os Route Handlers já expostos em `/api`
4. Notificações push e por email
5. Repost/compartilhamento interno no feed (além do link público)
6. Galeria de fotos pós-evento
7. Versículo do dia e frases cristãs automatizadas no feed
8. Moderação de conteúdo ativa (fluxo de revisão de denúncias, ações do Admin)
9. Granularidade adicional de roles dentro da Igreja (mais de 2 níveis)
10. Recomendação de eventos/igrejas baseada em algoritmo (feed com relevância)
