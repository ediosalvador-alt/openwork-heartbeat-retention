# Passo 2 — Sistema de Heartbeats e Comunicação

## O que foi implementado

### 1. Provedores de comunicação
- `src/providers/email.js` — integração com SendGrid
- Estrutura preparada para SMS (Twilio) e Push (FCM/APNS)

### 2. Templates de mensagens
- `src/templates.js` — template default com subject, text, html
- Fácil extensão para múltiplos templates por segmento

### 3. Scheduler
- `src/scheduler.js` — classe HeartbeatScheduler com:
  - `getDueHeartbeats()` — busca participantes elegíveis (consentidos, não opt-out, last heartbeat > 48h)
  - `scheduleHeartbeat()` — agenda um heartbeat individual
  - `processDueHeartbeats()` — retorna lista de due
- `src/scheduler.worker.js` — worker que roda com node-cron:
  - A cada hora: agenda novos heartbeats
  - A cada 15 min: envia heartbeats due via email

### 4. Monitoramento
- `src/monitor.js` — estatísticas e eventos recentes
- `src/monitor.endpoints.js` — endpoints REST:
  - `GET /api/monitor/stats` — contadores totais
  - `GET /api/monitor/events/recent` — últimos eventos
  - `POST /api/scheduler/run` — trigger manual
  - `GET /api/scheduler/due` — verifica pendentes

## Como testar

1. Configurar `.env`:
```env
DATABASE_URL=postgresql://...
SENDGRID_API_KEY=your_key
SENDER_EMAIL=noreply@domain.com
```

2. Criar banco e popular:
```bash
psql $DATABASE_URL -f schema.sql
node src/seed.js
```

3. Iniciar API:
```bash
npm start
```

4. Iniciar scheduler (em outro terminal):
```bash
node src/scheduler.worker.js
# ou
bash scripts/start-scheduler.sh
```

5. Ver estatísticas:
```bash
curl http://localhost:3000/api/monitor/stats
```

6. Disparar manualmente:
```bash
curl -X POST http://localhost:3000/api/scheduler/run
```

## Próximos passos (Plano original)

- Passo 3: Feedback e Coleta (formulário, webhooks)
- Passo 4: Execução do Experimento (48h, monitoramento)
- Passo 5: Análise e Relatório

Este passo cobre os componentes de comunicação e agendamento.