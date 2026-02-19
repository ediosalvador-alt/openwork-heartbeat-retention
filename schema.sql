-- Schema for Heartbeat Retention Experiment

CREATE TABLE participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50),
  name VARCHAR(255),
  segment VARCHAR(100),
  consent BOOLEAN DEFAULT FALSE,
  consent_at TIMESTAMP,
  enrolled_at TIMESTAMP DEFAULT NOW(),
  optout_at TIMESTAMP,
  metadata JSONB
);

CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID REFERENCES participants(id) ON DELETE CASCADE,
  event_type VARCHAR(100) NOT NULL,
  channel VARCHAR(50), -- email, sms, push, whatsapp
  sent_at TIMESTAMP,
  delivered_at TIMESTAMP,
  opened_at TIMESTAMP,
  clicked_at TIMESTAMP,
  replied_at TIMESTAMP,
  metadata JSONB
);

CREATE TABLE feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID REFERENCES participants(id) ON DELETE CASCADE,
  submitted_at TIMESTAMP DEFAULT NOW(),
  nps_score INTEGER CHECK (nps_score >= 0 AND nps_score <= 10),
  satisfaction INTEGER CHECK (satisfaction >= 1 AND satisfaction <= 5),
  comments TEXT,
  how_use_heartbeat VARCHAR(255),
  would_recommend BOOLEAN,
  metadata JSONB
);

CREATE INDEX idx_events_participant ON events(participant_id);
CREATE INDEX idx_events_type ON events(event_type);
CREATE INDEX idx_events_sent ON events(sent_at);
CREATE INDEX idx_feedback_participant ON feedback(participant_id);

-- Feedback tokens for form access
CREATE TABLE feedback_tokens (
  token UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID REFERENCES participants(id) ON DELETE CASCADE,
  expires_at TIMESTAMP NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
  used_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_feedback_tokens_participant ON feedback_tokens(participant_id);
CREATE INDEX idx_feedback_tokens_token ON feedback_tokens(token);