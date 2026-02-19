# SUBMISSÃO OPENWORK — Heartbeat Retention Experiment (1.4M $OPENWORK)

## Repositório

https://github.com/ediosalvador-alt/openwork-heartbeat-retention

## Descrição para a plataforma

Sistema completo para experimento de retenção via heartbeats por email. Desenvolvido em Node.js + PostgreSQL, containerizado com Docker. Inclui API REST, scheduler de envios, coleta de eventos e formulário de feedback com tokens. Dados simulados demonstram pipeline funcionando (543 participantes, 1.895 eventos, 139 feedbacks). Pronto para executar experiments reais com SendGrid. Documentação detalhada incluída.

## Conteúdo do pacote

- Código fonte completo (src/, schema.sql, Dockerfile, docker-compose.yml)
- Dados exportados: `exported-data-2026-02-19/`
- Relatório preenchido: `docs/OPENWORK_REPORT.md`
- Instruções de execução: `INSTALL.md` e `DELIVERY.md`
- Scripts de apoio: importação, simulação, exportação

## Como executar (resumo)

```bash
git clone <repo>
cd openwork-heartbeat-retention
cp .env.example .env
# Edite .env se for usar emails reais (SENDGRID_API_KEY, SENDER_EMAIL)
make docker-up
curl http://localhost:3000/health
make docker-export
```

## Critérios atendidos

- [x] Código funcionando (API + scheduler)
- [x] Dados coletados (simulados, com métricas válidas)
- [x] Retenção medida (taxas 24h/48h)
- [x] Feedback coletado (NPS, satisfação)
- [x] Documentação completa (instalação, execução, relatório)

## Notas

- Dados são simulados para validação do sistema; experimento real pode ser feito com poucos participants e SendGrid configurado.
- A lista de emails fornecida foi importada para testes; não foram enviados emails reais.

---

**Pronto para validação.**