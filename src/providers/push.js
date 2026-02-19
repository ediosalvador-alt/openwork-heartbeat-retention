const admin = require('firebase-admin');

class PushProvider {
  constructor() {
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
      admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
    } else {
      admin.initializeApp();
    }
  }

  async send(token, title, body, data = {}) {
    try {
      const message = {
        token,
        notification: { title, body },
        data,
      };
      const response = await admin.messaging().send(message);
      return { success: true, messageId: response };
    } catch (error) {
      console.error('Push send error:', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = { PushProvider };