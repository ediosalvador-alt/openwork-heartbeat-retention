# Quick Start — Passo 2 Concluído

## 5 minutos para rodar

```bash
# 1. Configuração
cp .env.example .env
# Edite .env: DATABASE_URL, SENDGRID_API_KEY, SENDER_EMAIL

# 2. Banco de dados
createdb heartbeat_retention
psql heartbeat_retention -f schema.sql
npm run seed   # opcional: dados de exemplo

# 3. Iniciar tudo
make all
# ou: PORT=3000 ./scripts/start-all.sh
```

## Verificar

```bash
./scripts/check-health.sh
# ou manual:
curl http://localhost:3000/health
curl http://localhost:3000/api/monitor/stats
```

## Comandos úteis

- `make start` — só API
- `make scheduler` — só scheduler
- `make test` — testes
- `make seed` — popular DB
- `./scripts/generate-report.sh` — relatório rápido

## Problemas?

- **DB connection**: verifique `DATABASE_URL` e se PostgreSQL está rodando
- **Emails não enviam**: confira `SENDGRID_API_KEY` e domínio verificado
- **Scheduler não funciona**: verifique `TZ` (timezone) do sistema

Documentação completa em `docs/execution-guide.md`.