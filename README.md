# AchouAqui - Multi-tenant SaaS Marketplace

AchouAqui is a modern multi-store SaaS marketplace platform similar to Mercado Livre or Shopee, where multiple stores can register and sell products.

## Tech Stack

### Backend
- NestJS (Node.js framework)
- Prisma ORM
- PostgreSQL
- JWT Authentication
- WebSockets (Socket.io)
- REST API

### Frontend
- Next.js 14 (App Router)
- TypeScript
- TailwindCSS
- Shadcn UI
- React Query
- Axios

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- Docker (optional)

### Quick Start with Docker

```bash
# Clone and enter the project
cd achouaqui

# Copy environment variables
cp .env.example .env

# Start all services
docker-compose up -d

# Run database migrations
npm run db:migrate

# Seed the database
npm run db:seed
```

### Manual Setup

```bash
# Install dependencies
npm install

# Start PostgreSQL and Redis (or use Docker)
docker-compose up -d postgres redis

# Copy and configure environment variables
cp .env.example .env

# Run database migrations
npm run db:migrate

# Seed the database
npm run db:seed

# Start development servers
npm run dev
```

## Project Structure

```
achouaqui/
├── apps/
│   ├── backend/          # NestJS REST API + WebSocket server
│   └── frontend/         # Next.js marketplace frontend
├── packages/
│   ├── types/            # Shared TypeScript types
│   └── ui/               # Shared UI components
├── prisma/               # Database schema and migrations
├── docker/               # Docker configuration files
└── docker-compose.yml    # Development docker setup
```

## Roles

- **SUPER_ADMIN**: Platform management, analytics, moderation
- **STORE_OWNER**: Store management, products, orders, team
- **STORE_STAFF**: Products, posts, customer chat
- **CUSTOMER**: Browse, purchase, review, chat

## API Documentation

After starting the backend, visit: `http://localhost:3001/api/docs`

## License

MIT
