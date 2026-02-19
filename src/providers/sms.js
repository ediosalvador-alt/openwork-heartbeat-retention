const twilio = require('twilio');

class SmsProvider {
  constructor() {
    this.client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    this.from = process.env.TWILIO_PHONE_NUMBER;
  }

  async send(to, body) {
    try {
      const message = await this.client.messages.create({
        body,
        from: this.from,
        to,
      });
      return { success: true, sid: message.sid };
    } catch (error) {
      console.error('SMS send error:', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = { SmsProvider };