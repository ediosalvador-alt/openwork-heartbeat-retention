# Heartbeat Retention Experiment API

Sistema de experimentos de retenção com heartbeats periódicos, rastreamento de engajamento e coleta de feedback.

## 🚀 Quick Start (Docker — Recomendado)

**Menos de 5 minutos para rodar:**

```bash
# 1. Copie as variáveis de ambiente
cp .docker.env .env
# Edite .env: defina SENDGRID_API_KEY e SENDER_EMAIL

# 2. Inicie tudo
make docker-up
# ou: docker-compose up -d

# 3. Verifique saúde
./scripts/docker-health.sh
# ou: curl http://localhost:3000/health
```

**Acesso:**
- API: http://localhost:3000
- Health: http://localhost:3000/health
- Stats: http://localhost:3000/api/monitor/stats

**Parar:** `make docker-down` ou `docker-compose down`

---

## Estrutura

- `src/server.js` — Servidor Express principal
- `src/db.js` — Configuração do PostgreSQL
- `src/routes/` — Rotas da API
  - `participants.js` — Gerenciamento de participantes
  - `events.js` — Registro de eventos (envios, aberturas, cliques)
  - `feedback.js` — Coleta de feedback
  - `feedback-tokens.js` — Geração de tokens de acesso
  - `feedback-submit.js` — Submissão do formulário
- `src/scheduler.js` — Lógica de agendamento de heartbeats
- `src/scheduler.worker.js` — Worker que executa o scheduler (node-cron)
- `src/providers/` — Provedores de comunicação (email/SMS/push)
- `src/templates.js` — Templates de mensagens
- `src/monitor.js` — Métricas e estatísticas
- `src/monitor.endpoints.js` — Endpoints de monitoramento
- `schema.sql` — Schema do banco de dados
- `tests/` — Testes unitários com Jest

## Setup Manual (sem Docker)

1. Instalar dependências:
   ```bash
   npm install
   ```

2. Configurar variáveis de ambiente:
   ```bash
   cp .env.example .env
   # Edite .env com DATABASE_URL, SENDGRID_API_KEY, SENDER_EMAIL, APP_BASE_URL
   ```

3. Criar banco e popular:
   ```bash
   createdb heartbeat_retention
   psql heartbeat_retention -f schema.sql
   npm run seed   # ou: node src/seed.js
   ```

4. Iniciar:
   ```bash
   make all
   # ou: npm start & npm run scheduler &
   ```

## Endpoints Principais

- `GET /health` — Health check
- `GET /health/db` — Teste de conexão com DB
- `POST /api/participants` — Cadastrar participante
- `GET /api/participants` — Listar participantes
- `POST /api/events` — Registrar evento
- `POST /api/feedback` — Enviar feedback (via API)
- `POST /api/feedback-tokens` — Gerar token de acesso ao formulário
- `GET /feedback/form/:token` — Formulário HTML de feedback
- `POST /api/feedback/submit` — Submissão do formulário
- `GET /api/monitor/stats` — Estatísticas totais
- `GET /api/monitor/events/recent` — últimos eventos
- `POST /api/scheduler/run` — Disparar scheduler manualmente
- `GET /api/scheduler/due` — Verificar heartbeats pendentes

## Testes

```bash
npm test
```

## Status do Projeto

✅ **Passo 1** — Fundação (API, DB, testes) — Concluído  
✅ **Passo 2** — Scheduler + envio de heartbeats — Concluído  
✅ **Passo 3** — Feedback e Coleta (formulário, tokens, endpoint) — Concluído  

Próximos:
- **Passo 4**: Execução do Experimento (48h com dados reais)
- **Passo 5**: Análise e Relatório

## Documentação

- `docs/docker-quickstart.md` — Guia rápido Docker
- `docs/execution-guide.md` — Guia completo de execução
- `docs/experiment-execution-plan.md` — Plano de execução (48h)
- `docs/report-template.md` — Template de relatório final
- `docs/todo-passo-3.md` — TODO detalhado do Passo 3

## Comandos Úteis

### Make targets
```bash
make help           # lista todos os comandos
make docker-up      # iniciar com Docker
make docker-logs    # ver logs
make test           # rodar testes
```

### Docker direto
```bash
docker-compose ps               # status containers
docker-compose logs -f api      # logs da API
docker-compose logs -f scheduler # logs do scheduler
docker-compose exec postgres psql -U heartbeat -d heartbeat_retention  # acesso DB
```

---

**Nota:** Para produção, configure:
- Banco PostgreSQL externo (não use o do Docker em produção)
- SendGrid com domínio verificado
- HTTPS (proxy reverso com nginx/Traefik)
- Backup automatizado do banco
- Monitoramento de logs (ex: Loki, Papertrail)

Consulte `docs/execution-guide.md` para detalhes de execução e coleta de resultados.