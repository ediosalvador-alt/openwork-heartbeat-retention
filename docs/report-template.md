# Relatório Final — Heartbeat Retention Experiment

## 1. Metodologia

- **Objetivo**: Avaliar se heartbeats periódicos via email melhoram a retenção de usuários em um experimento de 48h.
- **Desenho**: Participantes são aleatoriamente alocados em grupos (não implementado nesta versão) ou recebem heartbeat a cada 48h.
- **Participantes**: N=<total> recrutados entre [data_inicio] e [data_fim].
- **Consentimento**: Todos os participantes concordaram com o uso de dados para pesquisa (LGPD).
- **Duração**: 48 horas de coleta contínua.

## 2. Infraestrutura

- **Stack**: Node.js, Express, PostgreSQL, SendGrid.
- **Schema**: `participants`, `events`, `feedback`, `feedback_tokens`.
- **Cron jobs**:
  - Processamento de heartbeats a cada 15 minutos.
  - Emails de solicitação de feedback diariamente às 10h.
- **Monitoramento**: endpoints `/api/monitor/stats` e logs.

## 3. Resultados Quantitativos

### 3.1 Participantes

| Métrica | Valor |
|---------|-------|
| Total inscritos | X |
| Com consentimento | X |
| Opt-out durante experimento | X |
| Participantes ativos ao final | X |

### 3.2 Engajamento (Heartbeats)

| Métrica | Valor |
|---------|-------|
| Heartbeats enviados | X |
| Taxa de entrega (delivered) | X% |
| Taxa de abertura (opened) | X% |
| Taxa de clique (clicked) | X% |
| Média de heartbeats por participante | X |

### 3.3 Retenção

| janela | definição | valor |
|--------|-----------|-------|
| 24h | % participants com ≥1 opened/clicked nas primeiras 24h | X% |
| 48h | % participants com ≥1 opened/clicked nas 48h | X% |

### 3.4 Feedback

| Métrica | Valor |
|---------|-------|
| Respostas recebidas | X |
| Taxa de resposta (responders / participantes ativos) | X% |
| NPS médio | X (promoters X%, passives X%, detractors X%) |
| Satisfação média (1-5) | X |
| Comentários qualitativos | ver seção 4 |

## 4. Feedback Qualitativo

> Compilar comentários da tabela `feedback.comments` e analisar temas recorrentes.

- **Pontos positivos**:
- **Pontos de melhoria**:
- **Sugestões**:

## 5. Discussão

- **Retenção observada**: Comparar com baseline (se houver) ou com expectativas.
- **Fatores que podem ter influenciado**: frequência dos heartbeats, copy dos emails, segmentação.
- **Limitações**: tamanho da amostra, viés de auto-seleção, ambiente de teste.

## 6. Conclusão e Recomendações

- Atingimos o objetivo? (ex: retenção > X%?)
- Lições aprendidas:
- Próximos passos sugeridos:
  - Ajustar frequência de heartbeats
  - Testar diferentes canais (SMS, push)
  - Implementar grupos de controle
  - Escalar para maior volume

## Apêndices

### A. Comandos SQL para cálculo das métricas
( Incluir queries reais usadas )

### B. Gráficos
( Inserir imagens ou links )

### C. Logs de Execução
( Resumo de erros, warnings )

---

**Responsável**: [Nome]
**Data do relatório**: [Data]
**Versão do código**: [commit hash ou versão]