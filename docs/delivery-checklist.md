# Checklist de Entrega — Heartbeat Retention Experiment (Openwork Job)

## 📦 Pacote de Código

- [x] Código fonte completo (Passos 1-3)
- [x] Schema PostgreSQL
- [x] Testes unitários (21 passando)
- [x] Docker Compose configurado
- [x] Makefile com comandos simplificados
- [x] Scripts de inicialização e verificação
- [x] Variáveis de ambiente de exemplo (`.env.example`, `.docker.env`)
- [x] Documentação completa

## 📚 Documentação Entregue

- [x] `README.md` — Guia principal com Docker como primeira opção
- [x] `QUICKSTART.md` — Início rápido (local e Docker)
- [x] `docs/execution-guide.md` — Guia completo de execução
- [x] `docs/experiment-execution-plan.md` — Plano de execução de 48h
- [x] `docs/report-template.md` — Template de relatório final
- [x] `docs/docker-quickstart.md` — Docker em 5 min
- [x] `docs/docker-troubleshooting.md` — Solução de problemas
- [x] `CHANGELOG.md` — Histórico de mudanças
- [x] `docs/delivery-checklist.md` — Este arquivo

## ⚙️ Configuração Necessária (pré-execução)

### Obrigatório:
- [ ] Conta no SendGrid (ou provedor SMTP alternativo)
- [ ] `SENDGRID_API_KEY` configurada no `.env`
- [ ] `SENDER_EMAIL` verificado no SendGrid
- [ ] (Opcional) Domínio configurado para `APP_BASE_URL` se for usar em produção

### Banco de dados:
- [ ] PostgreSQL rodando (local ou externo)
- [ ] Schema aplicado: `psql $DATABASE_URL -f schema.sql`
- [ ] Dados de exemplo (opcional): `npm run seed`

## 🔧 Como Executar (passos simples)

```bash
# 1. Copie .docker.env para .env e edite com sua chave SendGrid
cp .docker.env .env
# Edite .env: SENDGRID_API_KEY, SENDER_EMAIL

# 2. Inicie tudo com Docker (recomendado)
make docker-up

# 3. Verifique saúde
./scripts/docker-health.sh

# 4. Acesse
# API: http://localhost:3000
# Health: http://localhost:3000/health
```

## 📊 Endpoints de Monitoramento

- `GET /health` — Health check
- `GET /health/db` — Status do banco
- `GET /api/monitor/stats` — Estatísticas (participants, events, feedback)
- `GET /api/monitor/events/recent?limit=20` — Últimos eventos
- `GET /api/scheduler/due` — Heartbeats pendentes

## 🧪 Testes

```bash
npm test  # 21 testes passando
```

## 📈 Coleta de Dados (durante 48h)

### Automático:
- Scheduler envia heartbeats a cada 15 min (configurável)
- Emails de solicitação de feedback diariamente às 10h
- Todos os eventos registrados em `events`
- Feedback recebido em `feedback`

### Exportação:
```bash
# Via Docker
make docker-export
# ou manual:
./scripts/export-data.sh ./data-export
```

### Métricas a calcular (SQL):
Consulte `docs/experiment-execution-plan.md` para queries de retenção 24h/48h, NPS, etc.

## 📄 Relatório Final

Preencha o template `docs/report-template.md` com:
- Metodologia
- Resultados quantitativos (métricas calculadas)
- Feedback qualitativo
- Discussão e conclusões
- Gráficos (gerados via CSV exportado)

## ✅ Critérios de Conclusão da Task

1. **Código funcionando** — API + scheduler rodando sem erros por 48h
2. **Dados coletados** — Pelo menos N participantes (definir no experimento)
3. **Retenção medida** — Taxas 24h e 48h calculadas
4. **Feedback coletado** — Pelo menos X respostas
5. **Relatório entregue** — Documentado conforme template

## 🎯 Entrega no Openwork

Ao submeter a task:
- Forneça link para repositório Git (com este código)
- Inclua dados anonimizados (CSVs)
- Anexe relatório preenchido (PDF ou Markdown)
- Descreva como executar (passos curtos)
- Mencione qualquer limitação ou lição aprendida

---

**Contato para suporte:** Consulte `docs/docker-troubleshooting.md` se algo der errado.

Boa execução! 🚀