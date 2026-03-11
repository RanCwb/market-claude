# /seed — Popular o banco com dados de exemplo

Rode o seed do AchouAqui para criar usuários, lojas, produtos, categorias e pedidos de exemplo.

1. Certifique-se de que o PostgreSQL está rodando:
   ```bash
   docker compose ps postgres
   ```

2. Execute o seed:
   ```bash
   cd /home/meisters/Videos/market/achouaqui && npx ts-node prisma/seed.ts
   ```

3. Se o seed falhar por conta de dados duplicados (erro de unique constraint), pergunte ao usuário se deseja resetar o banco antes de seedar novamente (use `/db-reset` para isso).

4. Ao terminar, informe as contas criadas:
   | Email | Senha | Role |
   |-------|-------|------|
   | admin@achouaqui.com | password123 | SUPER_ADMIN |
   | techstore@achouaqui.com | password123 | STORE_OWNER |
   | fashionstore@achouaqui.com | password123 | STORE_OWNER |
   | customer@achouaqui.com | password123 | CUSTOMER |
