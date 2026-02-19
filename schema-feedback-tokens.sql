-- Adicionar tabela para tokens de feedback (opcional, pode usar metadata)
CREATE TABLE IF NOT EXISTS feedback_tokens (
  token UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID REFERENCES participants(id) ON DELETE CASCADE,
  expires_at TIMESTAMP NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
  used_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_feedback_tokens_participant ON feedback_tokens(participant_id);
CREATE INDEX idx_feedback_tokens_token ON feedback_tokens(token);