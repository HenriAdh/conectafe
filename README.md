# ConectaFé

Plataforma social para cristãos descobrirem eventos, seguirem igrejas e se conectarem.

## Stack

- **Framework**: Next.js 15 (App Router)
- **ORM**: Prisma + PostgreSQL
- **Auth**: NextAuth.js (Auth.js v5) com Google OAuth
- **Validação**: Zod
- **Testes**: Vitest
- **Upload**: Cloudinary
- **Container**: Docker (PostgreSQL)

## Pré-requisitos

- Node.js >= 20
- Docker e Docker Compose
- Conta no [Google Cloud Console](https://console.cloud.google.com) (OAuth)
- Conta no [Cloudinary](https://cloudinary.com)

## Setup

```bash
# 1. Instalar dependências
npm install

# 2. Copiar env e preencher
cp .env.example .env
```

Preencha as variáveis em `.env`:

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | `postgresql://conectafe:conectafe@localhost:5432/conectafe` |
| `AUTH_SECRET` | `npx auth secret` (ou qualquer string segura) |
| `AUTH_GOOGLE_ID` | Client ID do Google OAuth |
| `AUTH_GOOGLE_SECRET` | Client Secret do Google OAuth |
| `CLOUDINARY_CLOUD_NAME` | Cloud name do Cloudinary |
| `CLOUDINARY_API_KEY` | API Key do Cloudinary |
| `CLOUDINARY_API_SECRET` | API Secret do Cloudinary |

```bash
# 3. Subir PostgreSQL com Docker
docker compose up -d

# 4. Rodar migrations + seed
npx prisma migrate dev
npx prisma db seed

# 5. Iniciar dev server
npm run dev
```

Acesse http://localhost:3000.

## Comandos

```bash
npm run dev        # Dev server
npm run build      # Build de produção
npm run lint       # ESLint
npm test           # Testes unitários + integração
npx prisma studio  # Visualizar banco
```

## Estrutura

```
src/
├── app/
│   ├── api/         # Route Handlers
│   ├── (auth)/      # Login
│   └── (app)/       # Páginas protegidas (feed, eventos, igrejas)
├── actions/         # Server Actions
├── components/      # Componentes React
├── services/        # Lógica de negócio
├── lib/             # Prisma, Auth, helpers
└── test/            # Mocks e setups de teste
```

## Testes

```bash
npm test              # Todas as suites
npx vitest run        # Modo CI
npx vitest            # Watch mode
```

## Deploy

O app está preparado para deploy na Vercel. Certifique-se de configurar todas as variáveis de ambiente no painel da Vercel.
