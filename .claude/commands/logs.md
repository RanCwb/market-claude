# /logs — Ver logs dos serviços

Exibe os logs recentes do backend e/ou frontend.

1. Verifique quais argumentos foram passados pelo usuário:
   - `backend` ou `back` → mostrar apenas logs do backend
   - `frontend` ou `front` → mostrar apenas logs do frontend
   - sem argumento → mostrar os últimos 30 linhas de ambos

2. Para mostrar logs do **backend**:
   ```bash
   tail -50 /tmp/backend.log
   ```

3. Para mostrar logs do **frontend**:
   ```bash
   tail -50 /tmp/frontend.log
   ```

4. Se o arquivo de log não existir, informe que o serviço não está rodando e sugira usar `/dev` para iniciá-lo.

5. Após mostrar os logs, verifique se há erros evidentes (linhas com `ERROR`, `Error`, `FATAL`, `failed`) e destaque-os ao usuário.
