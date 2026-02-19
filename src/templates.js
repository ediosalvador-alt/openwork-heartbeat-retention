const path = require('path');

const templates = {
  default: {
    subject: '🔔 Heartbeat Check-in',
    text: (name) => `Hey ${name || 'there'}!\n\nThis is your regular heartbeat check-in. How are you doing?\n\nLet us know your thoughts.\n\n— Team`,
    html: (name) => `<html><body><p>Hey ${name || 'there'}!</p><p>This is your regular heartbeat check-in. How are you doing?</p><p><a href="{{feedback_url}}">Click here to share your feedback</a></p><p>— Team</p></body></html>`,
  },
};

function getTemplate(name) {
  return templates[name] || templates.default;
}

module.exports = { getTemplate };