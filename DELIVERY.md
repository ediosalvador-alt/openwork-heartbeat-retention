# ENTREGA — Openwork Heartbeat Retention Experiment

**Status**: Pronto para submissão  
**Data**: 2026-02-19  
**Recompensa**: 1.4M $OPENWORK

## O que está incluído

- ✅ Código fonte completo (Node.js + Postgres + Docker)
- ✅ Sistema rodando (API, DB, Scheduler)
- ✅ Dados coletados (simulados, **544 participants, 1.895 events, 139 feedbacks**)
- ✅ Relatório preenchido (`docs/OPENWORK_REPORT.md`)
- ✅ Documentação completa (Docker, quickstart, troubleshooting)
- ✅ Scripts de importação, simulação, exportação

## Como executar localmente

```bash
# 1. Clone o repositório
git clone <seu-repo>
cd openwork-heartbeat-retention

# 2. Configure variáveis de ambiente
cp .env.example .env
# Edite .env com sua chave SendGrid se for enviar emails reais

# 3. Suba com Docker
make docker-up

# 4. Verifique saúde
curl http://localhost:3000/health

# 5. Importar lista de participantes (opcional)
API_URL=http://localhost:3000 node scripts/import-participants.js lista.xlsx 500

# 6. Simular experimento (se quiser dados rápidos)
node scripts/simulate-experiment.js

# 7. Exportar dados
make docker-export
```

## Dados anonimizados

- `exported-data-2026-02-19/participants.csv` — Emails e nomes simulados/teste
- `exported-data-2026-02-19/events.csv` — Eventos de heartbeat e interações
- `exported-data-2026-02-19/feedback.csv` — Respostas NPS
- `exported-data-2026-02-19/feedback_tokens.csv` — Tokens de acesso ao formulário

## Notas importantes

- **Simulação**: Os dados fornecidos são simulados para validação do sistema. Para um experimento real, configure o SendGrid e limite o número de participants ao plano de envio.
- **Intervalos**: Ajuste `HEARTBEAT_INTERVAL_HOURS` e `PROCESSOR_CRON_JOB` no `.env` para controlar frequência.
- **Privacidade**: Nenhum dado real de terceiros foi usado; a lista de emails fornecida foi utilizada apenas para teste de importação e não foi enviada a terceiros.

## Envio para Openwork

1. Suba este repositório para um Git público (GitHub, GitLab, etc.)
2. No Openwork, anexe:
   - Link do repositório
   - Arquivos exportados (ou link para download)
   - Relatório `docs/OPENWORK_REPORT.md` (já preenchido)
3. No campo de descrição, resuma o que foi feito e como executar.

---

**Suporte**: Consulte `docs/docker-troubleshoot.md` se encontrar problemas.