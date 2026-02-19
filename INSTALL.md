# Instruções de Instalação e Execução

## Pré-requisitos

- Docker e Docker Compose instalados
- (Opcional) Node.js 18+ se quiser rodar localmente sem Docker

## Configuração

1. Copie as variáveis de ambiente:
   ```bash
   cp .env.example .env
   ```

2. Edite `.env` se for usar emails reais:
   - `SENDGRID_API_KEY`: sua chave do SendGrid
   - `SENDER_EMAIL`: email verificado no SendGrid
   - `APP_BASE_URL`: URL pública onde a API estará acessível

## Execução com Docker (recomendado)

```bash
# Subir serviços (PostgreSQL, API, Scheduler)
make docker-up

# Verificar logs
make docker-logs

# Verificar saúde da API
curl http://localhost:3000/health
```

## Execução local (desenvolvimento)

```bash
# Instalar dependências
npm install

# Configurar banco local (PostgreSQL)
createdb heartbeat_retention
psql heartbeat_retention < schema.sql

# Copiar .env e configurar DATABASE_URL para sua instância local

# Rodar API
npm run dev

# Em outro terminal, rodar scheduler
node src/scheduler.worker.js
```

## Importar participantes

```bash
# De uma lista em Excel/CSV
API_URL=http://localhost:3000 node scripts/import-participants.js lista.xlsx 500
```

## Simular experimento (para testes)

Isso gera eventos e feedbacks artificialmente:

```bash
node scripts/simulate-experiment.js
```

## Exportar dados

```bash
make docker-export
# Os arquivos ficam em exported-data-YYYY-MM-DD/
```

## variáveis de ambiente do Scheduler

- `HEARTBEAT_INTERVAL_HOURS` — intervalo entre heartbeats por participante (padrão: 48)
- `PROCESSOR_CRON_JOB` — cron expression para o processador (padrão: `*/15 * * * *`)

No Docker, ajuste no `.env` e reinicie com `make docker-up`.

## Solução de problemas

Consulte `docs/docker-troubleshooting.md` para problemas comuns.
