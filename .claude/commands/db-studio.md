# /db-studio — Abrir Prisma Studio

Abre o Prisma Studio para visualizar e editar os dados do banco via interface web.

1. Verifique se o PostgreSQL está rodando:
   ```bash
   docker compose ps postgres
   ```

2. Suba o Prisma Studio em background:
   ```bash
   cd /home/meisters/Videos/market/achouaqui
   npx prisma studio --schema=./prisma/schema.prisma > /tmp/studio.log 2>&1 &
   echo "Studio PID: $!"
   ```

3. Aguarde 3 segundos e confirme que subiu:
   ```bash
   tail -5 /tmp/studio.log
   ```

4. Informe ao usuário:
   - Prisma Studio disponível em: http://localhost:5555
   - Para fechar: `pkill -f "prisma studio"`
