# Docker Quick Start — Fácil e Rápido

## Pré-requisitos
- Docker + Docker Compose instalados

## 1. Clone e configure

```bash
cd /root/.openclaw/workspace/openwork-heartbeat-retention

# Copie as variáveis de ambiente
cp .docker.env .env
# Edite .env com sua chave do SendGrid e email remetente
```

## 2. Inicie tudo com um comando

```bash
docker-compose up -d
```

Isso sobe:
- PostgreSQL (porta 5432)
- API (porta 3000)
- Scheduler (worker)

## 3. Verifique se está tudo OK

```bash
./scripts/docker-health.sh
# ou manual:
curl http://localhost:3000/health
curl http://localhost:3000/api/monitor/stats
```

## 4. Parar

```bash
docker-compose down
# Para remover volumes (cuidado: apaga dados!):
docker-compose down -v
```

## 5. Logs

```bash
# Logs da API
docker-compose logs -f api

# Logs do scheduler
docker-compose logs -f scheduler

# Logs do banco
docker-compose logs -f postgres
```

## 6. Acesso ao banco (opcional)

```bash
docker-compose exec postgres psql -U heartbeat -d heartbeat_retention
```

## 7. Dados persistentes

Os dados do PostgreSQL ficam em um volume Docker chamado `postgres_data`. Não se perdem ao parar os containers.

## 8. Variáveis de ambiente importantes

- `SENDGRID_API_KEY`: sua chave do SendGrid (obrigatória para emails)
- `SENDER_EMAIL`: email remetente (deve estar verificado no SendGrid)
- `APP_BASE_URL`: URL pública para links de feedback (padrão: http://localhost:3000)

## 9. Testando o fluxo completo

1. Cadastre um participante:
   ```bash
   curl -X POST http://localhost:3000/api/participants \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","name":"Test","segment":"test"}'
   ```

2. Gere token de feedback:
   ```bash
   curl -X POST http://localhost:3000/api/feedback-tokens \
     -H "Content-Type: application/json" \
     -d '{"participant_id":"<id_do_participante>"}'
   ```

3. Acesse formulário: `http://localhost:3000/feedback/form/<token>`

4. Envie feedback:
   ```bash
   curl -X POST http://localhost:3000/api/feedback/submit \
     -H "Content-Type: application/json" \
     -d '{"participant_id":"<id>","nps_score":9,"satisfaction":5,"comments":"Muito bom!","would_recommend":true}'
   ```

5. Veja estatísticas:
   ```bash
   curl http://localhost:3000/api/monitor/stats
   ```

## 10. Problemas comuns

- **Erro de conexão DB**: Aguarde 10 segundos após `docker-compose up` — o banco precisa iniciar.
- **Emails não enviam**: Verifique `SENDGRID_API_KEY` e `SENDER_EMAIL` no `.env`.
- **Porta 3000 em uso**: Altere a porta no `docker-compose.yml` (ex: `"8080:3000"`).

---

**Menos de 5 minutos para ter tudo rodando!** 🚀