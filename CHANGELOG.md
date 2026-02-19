# Changelog

## [0.3.0] — 2026-02-18 (Passo 3 Concluído)

### Adicionado
- Formulário de feedback em HTML (acesso via token único)
- Tabela `feedback_tokens` para controle de acesso
- Endpoint `POST /api/feedback/submit` para receber respostas
- Rota `GET /feedback/form/:token` para servir formulário
- Lógica no scheduler para envio automático de emails de solicitação de feedback (diário 10h)
- Método `getOrCreateFeedbackToken` no scheduler
- Método `getParticipantsNeedingFeedback` para seleção de destinatários
- Novo arquivo `src/routes/feedback-tokens.js` (geração de tokens)
- Novo arquivo `src/routes/feedback-submit.js` (submissão do formulário)
- Extensão do EmailProvider com `sendFeedbackRequest`
- Dados de exemplo: tokens de feedback no seed

### Alterado
- Scheduler worker: removido job de agendamento intermediário; processamento direto de due heartbeats
- Docs: execution-guide atualizado com novas rotas e fluxo de feedback
- README: endpoints atualizados, status do projeto (Passo 3 concluído)

### Corrigido
- Testes: ajuste de mocks para caminhos corretos

## [0.2.0] — 2026-02-18 (Passo 2 Concluído)

### Adicionado
- Scheduler automático com node-cron
- Provedor de email (SendGrid)
- Templates de mensagensHeartbeat
- Sistema de monitoramento com endpoints REST
- Worker separado para agendamento e envio
- Scripts de inicialização e verificação
- Makefile para comandos simplificados
- Guia de execução detalhado
- Dados de exemplo (seed)
- Testes unitários cobrindo rotas principais

### Alterado
- README atualizado com nova estrutura
- Estrutura de pastas organizada
- Dependências atualizadas (sendgrid, node-cron)

### Corrigido
- Mocks de testes para avoid DB connection issues
- Schema SQL com índices otimizados

## [0.1.0] — 2026-02-18 (Passo 1 Concluído)

### Adicionado
- Schema PostgreSQL básico (participants, events, feedback)
- API REST com Express
- Rotas CRUD para entidades
- Testes unitários (Jest)
- Configuração de ambiente
- Documentação inicial

---

## Próximo: Passo 4 — Execução do Experimento
- Configuração de recrutamento de participantes reais
- Monitoramento contínuo por 48h
- Coleta automatizada de métricas
- Dashboard interativo (ou relatórios parciais)

Após: Passo 5 — Análise e Relatório final (métricas de retenção, insights, submissão).