-- Sample data for testing the Heartbeat Retention Experiment

-- Insert participants
INSERT INTO participants (id, email, phone, name, segment, consent, enrolled_at) VALUES
('11111111-1111-1111-1111-111111111111', 'alice@example.com', '+5511999999999', 'Alice', 'control', true, NOW() - INTERVAL '2 days'),
('22222222-2222-2222-2222-222222222222', 'bob@example.com', '+5511888888888', 'Bob', 'treatment_a', true, NOW() - INTERVAL '2 days'),
('33333333-3333-3333-3333-333333333333', 'carol@example.com', '+5511777777777', 'Carol', 'treatment_b', true, NOW() - INTERVAL '1 day');

-- Insert events (heartbeat sends and interactions)
INSERT INTO events (id, participant_id, event_type, channel, sent_at, opened_at, clicked_at) VALUES
('44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'heartbeat_sent', 'email', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days 5 hours', NULL),
('55555555-5555-5555-5555-555555555555', '11111111-1111-1111-1111-111111111111', 'heartbeat_sent', 'email', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day 2 hours', NOW() - INTERVAL '1 day 2 hours'),
('66666666-6666-6666-6666-666666666666', '22222222-2222-2222-2222-222222222222', 'heartbeat_sent', 'email', NOW() - INTERVAL '2 days', NULL, NULL),
('77777777-7777-7777-7777-777777777777', '22222222-2222-2222-2222-222222222222', 'heartbeat_sent', 'email', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day 3 hours', NOW() - INTERVAL '1 day 3 hours 10 minutes'),
('88888888-8888-8888-8888-888888888888', '33333333-3333-3333-3333-333333333333', 'heartbeat_sent', 'email', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day 1 hour', NOW() - INTERVAL '1 day 1 hour 5 minutes');

-- Insert feedback
INSERT INTO feedback (id, participant_id, nps_score, satisfaction, comments, how_use_heartbeat, would_recommend) VALUES
('99999999-9999-9999-9999-999999999999', '11111111-1111-1111-1111-111111111111', 9, 5, 'Muito útil, me manteve engajado!', 'Para acompanhar novidades', true),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 7, 4, 'Bom, mas recebi muitos emails.', 'Para não perder atualizações', true),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '33333333-3333-3333-3333-333333333333', 10, 5, 'Adorei!', 'Para aprender mais', true);