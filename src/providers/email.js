const sendgrid = require('@sendgrid/mail');

class EmailProvider {
  constructor() {
    sendgrid.setApiKey(process.env.SENDGRID_API_KEY);
  }

  async sendHeartbeat(to, templateData) {
    const msg = {
      to: to,
      from: process.env.SENDER_EMAIL || 'noreply@heartbeat.exp',
      subject: templateData.subject,
      text: templateData.text,
      html: templateData.html,
    };
    await sendgrid.send(msg);
  }

  async sendFeedbackRequest(to, name, feedbackUrl) {
    const subject = '📝 Feedback do Experimento Heartbeat';
    const text = `Olá ${name}!\n\nEstamos buscando melhorar o Heartbeat e sua opinião é crucial.\n\nPor favor, acesse o link abaixo para responder a um breve questionário (2 min):\n${feedbackUrl}\n\nAgradecemos desde já!\n— Equipe Heartbeat`;
    const html = `
      <html>
      <body style="font-family:sans-serif; max-width:600px; margin:2rem auto; padding:0 1rem;">
        <h2>📝 Feedback do Experimento Heartbeat</h2>
        <p>Olá ${name}!</p>
        <p>Estamos buscando melhorar o Heartbeat e sua opinião é crucial.</p>
        <p><a href="${feedbackUrl}" style="display:inline-block; padding:0.75rem 1.5rem; background:#0070f3; color:white; text-decoration:none; border-radius:4px;">Responder Feedback</a></p>
        <p>O questionário leva menos de 2 minutos.</p>
        <p>— Equipe Heartbeat</p>
      </body>
      </html>
    `;
    const msg = {
      to,
      from: process.env.SENDER_EMAIL || 'noreply@heartbeat.exp',
      subject,
      text,
      html,
    };
    await sendgrid.send(msg);
  }
}

module.exports = { EmailProvider };