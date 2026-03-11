# /stop — Parar todos os serviços

Pare o backend, frontend e os containers Docker do AchouAqui:

1. Encontre e mate os processos do backend (NestJS) e frontend (Next.js):
   ```bash
   pkill -f "nest start" 2>/dev/null || true
   pkill -f "next dev" 2>/dev/null || true
   pkill -f "next-server" 2>/dev/null || true
   ```

2. Confirme que não há mais processos rodando nas portas 3000 e 3001:
   ```bash
   lsof -ti:3000,3001
   ```
   Se ainda houver, mate com `kill -9 <PID>`.

3. Pergunte ao usuário se deseja parar também os containers Docker (postgres e redis). Se sim:
   ```bash
   cd /home/meisters/Videos/market/achouaqui && docker compose stop postgres redis
   ```

4. Confirme que tudo foi parado com sucesso.
