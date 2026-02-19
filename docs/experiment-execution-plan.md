# Experimento de Retenção com Heartbeat — Plano de Execução (48h)

## Objetivo
Manterparticipantes engajados através de heartbeats periódicos (email) e medir a taxa de retenção (participantes que interagem após 24h e 48h), além de coletar feedback via formulário.

## Configuração Pré-Execução

1. **Banco de dados**
   - Criar tabelas: `psql $DATABASE_URL -f schema.sql`
   - Popular com participantes reais (método de recrutamento)
   - Garantir que `consent = true` e `optout_at IS NULL`

2. **Tokens de feedback**
   - Gerar tokens para todos os participantes: `POST /api/feedback-tokens` com `participant_id`
   - Salvar tokens para uso posterior (ou gerar sob demanda)

3. **Variáveis de ambiente**
   ```env
   DATABASE_URL=postgresql://...
   SENDGRID_API_KEY=...
   SENDER_EMAIL=...
   APP_BASE_URL=https://seudominio.com  # ou http://localhost:3000 para teste
   ```

4. **Iniciar sistema**
   ```bash
   make all
   # ou: npm start & npm run scheduler &
   ```

5. **Verificar health**
   ```bash
   ./scripts/check-health.sh
   ```

## Durante a Execução (48h)

### Monitoramento
- A cada hora: `GET /api/monitor/stats`
- Logs do scheduler: número de heartbeats enviados, falhas
- Banco: acompanhar crescimento das tabelas `events` e `feedback`

### Critérios de Retenção
- **Retenção 24h**: participantes que abriram/clicaram em algum heartbeat nas primeiras 24h após início.
- **Retenção 48h**: participantes que abriram/clicaram em algum heartbeat nas 48h totais.

### Coleta de Feedback
- O scheduler envia automaticamente emails de solicitação de feedback diariamente às 10h (configurável via cron expression em `src/scheduler.worker.js`).
- Os links apontam para `GET /feedback/form/:token`.
- Submissões via `POST /api/feedback/submit`.
- Verificar `GET /api/monitor/stats` para contagem de feedback recebido.

### Ajustes em tempo real
- Se houver alta taxa de opt-out, reduzir frequência de heartbeats (alterar `HEARTBEAT_INTERVAL_HOURS` e reiniciar scheduler).
- Se emails bouncing, pausar envios (parar scheduler, investigar).

## Finalização (após 48h)

1. **Parar processos** (`Ctrl+C`)
2. **Backup do banco**
   ```bash
   pg_dump $DATABASE_URL > backup-$(date +%F).sql
   ```
3. **Exportar dados para análise**
   ```sql
   -- Participantes e engajamento
   COPY (SELECT * FROM participants) TO 'participants.csv' CSV HEADER;
   COPY (SELECT * FROM events) TO 'events.csv' CSV HEADER;
   COPY (SELECT * FROM feedback) TO 'feedback.csv' CSV HEADER;
   ```

## Análise (Passo 5)

### Métricas calcular
- Número total de participantes
- Número de heartbeats enviados (por participante)
- Taxa de abertura (opened_at / sent_at)
- Taxa de clique (clicked_at / sent_at)
- Retenção 24h (% com pelo menos 1 opened/clicked nas primeiras 24h)
- Retenção 48h (% com pelo menos 1 opened/clicked nas 48h)
- NPS médio (score 0-6 detractors, 7-8 passives, 9-10 promoters)
- Satisfação média (1-5)
- Comentários qualitativos

### SQLs de exemplo

```sql
-- Retenção 24h
SELECT COUNT(DISTINCT p.id) as total_participants,
       COUNT(DISTINCT CASE WHEN e.opened_at IS NOT NULL AND e.sent_at > NOW() - INTERVAL '24 hours' THEN p.id END) as retained_24h
FROM participants p
LEFT JOIN events e ON p.id = e.participant_id AND e.event_type = 'heartbeat_sent';

-- Retenção 48h (similar)

-- NPS
SELECT
  COUNT(CASE WHEN nps_score <= 6 THEN 1 END) * 100.0 / COUNT(*) as detractors_pct,
  COUNT(CASE WHEN nps_score BETWEEN 7 AND 8 THEN 1 END) * 100.0 / COUNT(*) as passives_pct,
  COUNT(CASE WHEN nps_score >= 9 THEN 1 END) * 100.0 / COUNT(*) as promoters_pct,
  (COUNT(CASE WHEN nps_score >= 9 THEN 1 END) - COUNT(CASE WHEN nps_score <= 6 THEN 1 END)) * 100.0 / COUNT(*) as nps
FROM feedback;
```

## Entrega Openwork

- Código fonte completo (repositório Git)
- Instruções de setup (README, execution-guide)
- Dados brutos anonimizados (CSVs)
- Relatório em PDF/Markdown com:
  - Metodologia
  - Resultados numéricos (retention rates, NPS, etc.)
  - Gráficos (taxa de engajamento ao longo do tempo)
  - Insights e lições aprendidas
  - Possíveis melhorias futuras

---

**Responsável:** [Seu nome]
**Data de início:** [data]
**Duração:** 48 horas
**Limites éticos:** consentimento LGPD, possibilidade de opt-out a qualquer momento.