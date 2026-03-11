# AchouAqui — Instruções para Claude Code

## Visão Geral
Marketplace SaaS multi-tenant (estilo Mercado Livre/Shopee).
Monorepo npm workspaces: `apps/backend` (NestJS), `apps/frontend` (Next.js 14), `packages/types`.

## Stack
- **Backend**: NestJS + Prisma + PostgreSQL + JWT + Socket.io — porta `3001`
- **Frontend**: Next.js 14 App Router + TypeScript + TailwindCSS + React Query + Zustand — porta `3000`
- **Infra**: PostgreSQL `5433`, Redis `6379` (Docker)
- **Schema Prisma**: `/prisma/schema.prisma` (raiz, não dentro do backend)

## Comandos Principais
```bash
# Subir infra
docker compose up -d postgres redis

# Backend
cd apps/backend && npm run dev

# Frontend
cd apps/frontend && npm run dev

# DB
npm run db:generate   # prisma generate
npm run db:migrate    # prisma migrate dev
npm run db:seed       # seed com dados de exemplo
npm run db:studio     # Prisma Studio na porta 5555
```

## Convenções de Código

### Backend (NestJS)
- Módulos em `apps/backend/src/<nome>/`
- Cada módulo tem: `<nome>.module.ts`, `<nome>.controller.ts`, `<nome>.service.ts`, `dto/`
- DTOs sempre com `class-validator` decorators
- Guards JWT em rotas protegidas com `@UseGuards(JwtAuthGuard)`
- Roles com `@Roles(UserRole.STORE_OWNER)` + `RolesGuard`
- Respostas paginadas: `{ data: [], total, page, limit }`
- Nunca expor senhas ou `refreshToken` nas respostas

### Frontend (Next.js)
- App Router — tudo em `apps/frontend/src/app/`
- Componentes reutilizáveis em `apps/frontend/src/components/`
- Estado global com Zustand em `apps/frontend/src/store/`
- Chamadas API com React Query (`useQuery`, `useMutation`)
- Autenticação: token JWT no `localStorage`, refresh automático
- Estilização com TailwindCSS — sem CSS modules ou styled-components

### Prisma / DB
- Schema em `/prisma/schema.prisma`
- Seed em `/prisma/seed.ts`
- Migrations em `/prisma/migrations/`
- Rodar `db:generate` sempre após alterar o schema

## Estrutura de Módulos Backend
```
src/
  auth/         # login, register, refresh, JWT strategy
  users/        # perfil, listagem
  stores/       # CRUD loja, slug
  products/     # CRUD produto, filtros, slug
  categories/   # árvore de categorias
  posts/        # posts/anúncios das lojas
  chat/         # WebSocket Socket.io namespace /chat
  cart/         # carrinho de compras
  orders/       # pedidos e status
  reviews/      # avaliações de produto
  notifications/# notificações in-app
  admin/        # painel super admin
  upload/       # upload de imagens (multer)
  prisma/       # PrismaService global
```

## Contas de Teste (após seed)
| Email | Senha | Role |
|-------|-------|------|
| admin@achouaqui.com | password123 | SUPER_ADMIN |
| techstore@achouaqui.com | password123 | STORE_OWNER |
| fashionstore@achouaqui.com | password123 | STORE_OWNER |
| customer@achouaqui.com | password123 | CUSTOMER |

## Logs
- Backend: `tail -f /tmp/backend.log`
- Frontend: `tail -f /tmp/frontend.log`

## Regras Importantes
- Não commitar `.env` — usar `.env.example` como referência
- Nunca usar `any` no TypeScript sem justificativa
- Sempre validar inputs com DTOs no backend
- Imagens de upload servidas em `/uploads/` (estático no NestJS)
- WebSocket chat: autenticar com token JWT no handshake
