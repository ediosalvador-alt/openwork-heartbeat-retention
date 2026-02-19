const express = require('express');
const router = express.Router();
const db = require('../db');
const { v4: uuidv4 } = require('uuid');

// POST /api/feedback-tokens — generate token for participant
router.post('/', async (req, res) => {
  try {
    const { participant_id } = req.body;
    if (!participant_id) {
      return res.status(400).json({ error: 'participant_id is required' });
    }

    // Check if participant exists
    const participantCheck = await db.query('SELECT id FROM participants WHERE id = $1', [participant_id]);
    if (participantCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Participant not found' });
    }

    const token = uuidv4();
    await db.query(
      'INSERT INTO feedback_tokens (token, participant_id) VALUES ($1, $2)',
      [token, participant_id]
    );

    res.json({ token, expires_at: new Date(Date.now() + 30*24*60*60*1000).toISOString() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /feedback/form/:token — serve feedback form HTML
router.get('/form/:token', async (req, res) => {
  try {
    const { token } = req.params;

    const result = await db.query(
      `SELECT ft.token, ft.expires_at, ft.used_at, p.id as participant_id, p.name, p.email
       FROM feedback_tokens ft
       JOIN participants p ON ft.participant_id = p.id
       WHERE ft.token = $1`,
      [token]
    );

    if (result.rows.length === 0) {
      return res.status(404).send('Token inválido ou expirado.');
    }

    const row = result.rows[0];

    // Check if already used
    if (row.used_at) {
      return res.send(`
        <html><body>
          <h1>Obrigado!</h1>
          <p>Você já enviou seu feedback. Agradecemos sua participação!</p>
        </body></html>
      `);
    }

    // Check expiry
    if (new Date(row.expires_at) < new Date()) {
      return res.send(`
        <html><body>
          <h1>Link expirado</h1>
          <p>Este link de feedback expirou. Entre em contato se precisar.</p>
        </body></html>
      `);
    }

    // Serve form
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Feedback — Heartbeat Experiment</title>
        <meta charset="utf-8"/>
        <style>
          body { font-family: sans-serif; max-width: 600px; margin: 2rem auto; padding: 0 1rem; }
          h1 { color: #333; }
          label { display: block; margin-top: 1rem; font-weight: bold; }
          input[type="number"], textarea, select { width: 100%; padding: 0.5rem; margin-top: 0.5rem; border: 1px solid #ddd; border-radius: 4px; }
          button { margin-top: 1.5rem; padding: 0.75rem 1.5rem; background: #0070f3; color: white; border: none; border-radius: 4px; cursor: pointer; }
          button:hover { background: #0051a2; }
          .field-note { font-size: 0.9em; color: #666; }
        </style>
      </head>
      <body>
        <h1>Feedback do Experimento Heartbeat</h1>
        <p>Olá ${row.name || ''}! Sua opinião é importante. Este formulário deve levar menos de 2 minutos.</p>

        <form id="feedbackForm">
          <input type="hidden" name="token" value="${token}"/>
          <input type="hidden" name="participant_id" value="${row.participant_id}"/>

          <label>NPS (0-10): <span class="field-note">Quanto você recomendaria nosso serviço para um amigo?</span></label>
          <input type="number" name="nps_score" min="0" max="10" required/>

          <label>Satisfação (1-5): <span class="field-note">De 1 (muito ruim) a 5 (excelente)</span></label>
          <input type="number" name="satisfaction" min="1" max="5" required/>

          <label>Como você usaria o Heartbeat? (se quiser)</label>
          <select name="how_use_heartbeat">
            <option value="">Selecione...</option>
            <option value="personal">Para uso pessoal (ex: lembretes, acompanhamento)</option>
            <option value="business">Para negócios (ex: engajar clientes)</option>
            <option value="both">Ambos</option>
            <option value="other">Outro</option>
          </select>

          <label>Recomendaria? (Sim/Não)</label>
          <select name="would_recommend">
            <option value="true">Sim</option>
            <option value="false">Não</option>
          </select>

          <label>Comentários (opcional):</label>
          <textarea name="comments" rows="4" placeholder="O que gostou, o que melhorar, etc."></textarea>

          <button type="submit">Enviar feedback</button>
        </form>

        <script>
          document.getElementById('feedbackForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData.entries());
            data.would_recommend = data.would_recommend === 'true';

            try {
              const resp = await fetch('/api/feedback/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
              });
              if (resp.ok) {
                document.body.innerHTML = '<h1>Obrigado!</h1><p>Seu feedback foi enviado com sucesso.</p>';
              } else {
                const err = await resp.json();
                alert('Erro: ' + (err.error || 'falha ao enviar'));
              }
            } catch (err) {
              alert('Erro de conexão: ' + err.message);
            }
          });
        </script>
      </body>
      </html>
    `);
  } catch (err) {
    res.status(500).send('Erro interno.');
  }
});

module.exports = router;