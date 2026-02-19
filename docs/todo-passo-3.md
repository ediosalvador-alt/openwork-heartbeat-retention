# TODO — Passo 3 (Feedback e Coleta)

## Funcionalidades a implementar

- [ ] **Formulário de feedback**
  - [ ] Criar página HTML standalone com campos: NPS (0-10), satisfação (1-5), comentário, "Como você usaria o heartbeat?", "Recomendaria?" (boolean)
  - [ ] Gerar token único por participante (via webhook ou query param)
  - [ ] Validar e sanitizar entradas
  - [ ] Estilização básica (pode ser minimalista)

- [ ] **Webhook/endpoint para receber respostas**
  - [ ] `POST /api/feedback/submit` — receber dados do formulário
  - [ ] Validar token/Hash do participante
  - [ ] Salvar feedback na tabela `feedback`
  - [ ] Retornar confirmação (maybe redirect to thank you page)

- [ ] **Integração com Typeform/Google Forms (opcional)**
  - [ ] Pesquisar API de formulários (Typeform, Google Forms, Formspree)
  - [ ] Configurar webhook para recepção
  - [ ] Mapear campos para nossa tabela

- [ ] **Lógica de gatilho para envio do formulário**
  - [ ] Decidir quando enviar: após X dias? ao final do experimento? se participant sair?
  - [ ] Implementar condição no scheduler para agendar envio do formulário
  - [ ] Email template solicistando feedback com link pessoal

- [ ] **Testes de integração**
  - [ ] Testar fluxo completo: participante recebe email → clica → preenche → é salvo
  - [ ] Validar token e segurança
  - [ ] Testes automatizados com mock

## Especificações técnicas

### Formulário
- Rota: `GET /feedback/form/:token` (mostrar HTML)
- Submissão: `POST /api/feedback/submit` (JSON)
- Token: gerar uuid v4 por participante e armazenar em `participants.metadata` ou tabela `feedback_tokens`
- Validade: 30 dias

### Campos do formulário
```json
{
  "nps_score": 0-10,
  "satisfaction": 1-5,
  "comments": "text",
  "how_use_heartbeat": "string",
  "would_recommend": true/false
}
```

## Critérios de conclusão

- [ ] Formulário acessível via link único
- [ ] Dados salvos corretamente na tabela `feedback`
- [ ] Scheduler envia email de solicitação de feedback no momento correto
- [ ] Testes unitários/integração passando
- [ ] Documentação atualizada

## Estimativa

- 4-8 horas de desenvolvimento

---

**Status:** Pendente