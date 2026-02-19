# Guia de Execução — Passo 2 Concluído

## O que temos agora

Sistema completo de heartbeats com:
- API REST (Express + PostgreSQL)
- Scheduler automático (node-cron)
- Provedor de email (SendGrid)
- Templates de mensagens
- Formulário de feedback (HTML + API)
- Sistema de tokens para acesso seguro ao formulário
- Monitoramento em tempo real
- Testes unitários (21 passando)

## Pré-requisitos

- Node.js 18+
- PostgreSQL rodando
- SendGrid account (para emails)
- (Opcional) Domínio configurado para links de feedback

## Configuração Rápida

1. **Copiar variáveis de ambiente**
   ```bash
   cp .env.example .env
   ```

2. **Editar `.env`** com:
   ```env
   DATABASE_URL=postgresql://user:pass@localhost:5432/heartbeat_retention
   SENDGRID_API_KEY=SG.your_key
   SENDER_EMAIL=noreply@seudominio.com
   APP_BASE_URL=http://localhost:3000
   PORT=3000
   NODE_ENV=development
   ```

3. **Criar banco e popular**
   ```bash
   createdb heartbeat_retention
   psql heartbeat_retention -f schema.sql
   npm run seed   # ou: node src/seed.js
   ```

## Como Executar

### Opção A: Tudo junto (recomendado)
```bash
make all
# ou
PORT=3000 ./scripts/start-all.sh
```

### Opção B: Separado
Terminal 1 — API:
```bash
npm start
# ou
make start
```

Terminal 2 — Scheduler:
```bash
npm run scheduler
# ou
make scheduler
```

## Verificação

```bash
# Health check
curl http://localhost:3000/health

# Estatísticas
curl http://localhost:3000/api/monitor/stats

# Ver heartbeats pendentes
curl http://localhost:3000/api/scheduler/due

# Disparar manualmente
curl -X POST http://localhost:3000/api/scheduler/run
```

Ou execute o script de verificação:
```bash
./scripts/check-health.sh
```

## Administração

- **Ver logs**: os processos rodam em foreground; use Ctrl+C para parar
- **Parar tudo**: Ctrl+C nos terminais ou `kill` os PIDs
- **Reiniciar**: repita os comandos de start

## Próximos Passos

1. **✅ Passo 3 — Feedback e Coleta** (concluído)
   - Formulário HTML com campos NPS, satisfação, comentários
   - Tokens de acesso únicos por participante
   - Endpoint de submissão (`/api/feedback/submit`)
   - Agendamento automático de emails de solicitação (daily 10am)

2. **Passo 4** — Execução do Experimento
   - Recrutamento de participantes reais
   - Monitoramento contínuo (48h)
   - Coleta de dados de engajamento e feedback

3. **Passo 5** — Análise e Relatório
   - Processamento de dados
   - Cálculo de métricas de retenção
   - Dashboard interativo
   - Relatório final para submissão Openwork

## Solução de Problemas

- **Erro de conexão DB**: verifique `DATABASE_URL` e se o PostgreSQL está rodando
- **Emails não enviam**: confira `SENDGRID_API_KEY` e dominio verificado
- **Scheduler não roda**: verifique fuso horário do servidor (`TZ` env)

---

Status: ✅ Passo 1 — Concluído
      ✅ Passo 2 — Concluído
      ✅ Passo 3 — Concluído
      ⏳ Passo 4 — Pendente (execução real)
      ⏳ Passo 5 — Pendente (análise)