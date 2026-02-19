# Docker Troubleshooting Guide

## Problemas Comuns

### 1. `Error response from daemon: port is already allocated`

**Causa:** Porta 3000 ou 5432 já em uso por outro serviço.

**Solução:**
```bash
# Verifique o que está usando a porta
sudo lsof -i :3000
sudo lsof -i :5432

# Ou altere as portas no docker-compose.yml:
#   - "8080:3000"   # para API
#   - "5433:5432"   # para PostgreSQL
```

### 2. `Connection refused` ou `DB connection error`

**Causa:** O container postgres ainda não terminou de iniciar.

**Solução:**
```bash
# Aguarde alguns segundos e verifique logs
docker-compose logs postgres

# O container API espera até 65s pelo DB, mas se persistir:
docker-compose restart api
```

### 3. Emails não enviados

**Causa:** `SENDGRID_API_KEY` inválido ou `SENDER_EMAIL` não verificado.

**Solução:**
- Verifique no SendGrid se a API key está ativa e tem permissão de `Mail Send`
- Confirme que o email remetente está verificado (Domain or Single Sender)
- Teste a conexão: `docker-compose exec api env | grep SENDGRID`

### 4. Containers morrem logo após iniciar

**Causa:** Erro na aplicação (ex: schema não aplicado, seed falhou).

**Solução:**
```bash
# Veja logs
docker-compose logs -f api

# Ajuste e recrie
docker-compose build --no-cache api
docker-compose up -d
```

### 5. Volume de dados desaparece ao reiniciar

**Causa:** Você usou `docker-compose down -v` ou o volume não foi criado corretamente.

**Solução:**
- Não use `-v` a menos que queira apagar dados
- Verifique volumes: `docker volume ls | grep postgres_data`
- Se precisar recuperar, veja logs do volume: `docker volume inspect heartbeat-postgres_data`

### 6. Formulário de feedback dá 404

**Causa:** Token não existe ou expirou.

**Solução:**
- Gere um novo token: `POST /api/feedback-tokens` com `participant_id`
- Verifique `used_at` e `expires_at` na tabela `feedback_tokens`
- Consulte: `SELECT * FROM feedback_tokens WHERE token = '<token>';`

### 7. Scheduler não está rodando

**Causa:** Container do scheduler pode ter falhado.

**Solução:**
```bash
# Verifique status
docker-compose ps

# Veja logs do scheduler
docker-compose logs -f scheduler

# Reinicie apenas o scheduler
docker-compose restart scheduler
```

## Comandos de Diagnóstico

```bash
# Status geral
docker-compose ps

# Logs combinados
docker-compose logs

# Logs de serviço específico
docker-compose logs -f api

# Acesso ao shell do container
docker-compose exec api sh
docker-compose exec postgres psql -U heartbeat -d heartbeat_retention

# Ver variáveis de ambiente
docker-compose exec api env

# Reconstruir imagem (após mudanças no código)
docker-compose build api

# Reset completo (CUIDADO: apaga dados!)
docker-compose down -v
docker-compose up -d
```

## Checklist de Deploy

- [ ] Docker e docker-compose instalados
- [ ] Arquivo `.env` configurado com `SENDGRID_API_KEY` e `SENDER_EMAIL`
- [ ] Portas 3000 e 5432 livres (ou alteradas no compose)
- [ ] `docker-compose up -d` executado sem erros
- [ ] `./scripts/docker-health.sh` retornando ✅✅
- [ ] Acesso `http://localhost:3000/health` retorna `{"status":"ok"}`
- [ ] Acesso `http://localhost:3000/api/monitor/stats` retorna JSON

---

Se o problema persistir, consulte os logs dos containers com `docker-compose logs` e verifique a configuração do SendGrid.