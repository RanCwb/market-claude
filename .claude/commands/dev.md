# /dev — Subir o projeto completo

Siga estes passos para subir o ambiente de desenvolvimento do AchouAqui:

1. Verifique se o Docker está rodando e suba PostgreSQL e Redis:
   ```bash
   docker compose up -d postgres redis
   ```

2. Aguarde os containers ficarem saudáveis, depois verifique se há dependências instaladas (`apps/backend/node_modules` e `apps/frontend/node_modules`). Se não, rode `npm install` na raiz.

3. Verifique se o Prisma Client está gerado. Se não, rode:
   ```bash
   npx prisma generate --schema=./prisma/schema.prisma
   ```

4. Suba o backend em background (logs em `/tmp/backend.log`):
   ```bash
   cd apps/backend && npm run dev > /tmp/backend.log 2>&1 &
   ```

5. Suba o frontend em background (logs em `/tmp/frontend.log`):
   ```bash
   cd apps/frontend && npm run dev > /tmp/frontend.log 2>&1 &
   ```

6. Aguarde ~8 segundos e confirme que ambos subiram com sucesso lendo os logs.

7. Informe ao usuário os endereços:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001/api
   - Swagger: http://localhost:3001/api/docs
   - Logs backend: `tail -f /tmp/backend.log`
   - Logs frontend: `tail -f /tmp/frontend.log`
