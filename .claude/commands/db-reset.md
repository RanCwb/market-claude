# /db-reset — Resetar e re-popular o banco

Apaga todos os dados do banco e recria do zero com o seed.

**ATENÇÃO**: Esta operação é destrutiva e apaga todos os dados existentes. Confirme com o usuário antes de prosseguir.

1. Peça confirmação explícita ao usuário antes de continuar.

2. Resete o banco (drop e recria todas as tabelas):
   ```bash
   cd /home/meisters/Videos/market/achouaqui
   npx prisma db push --schema=./prisma/schema.prisma --force-reset
   ```

3. Regenere o Prisma Client:
   ```bash
   npx prisma generate --schema=./prisma/schema.prisma
   ```

4. Execute o seed:
   ```bash
   npx ts-node prisma/seed.ts
   ```

5. Confirme que o seed foi concluído com sucesso e informe as contas recriadas.
