require('dotenv').config();
const cron = require('node-cron');
const { HeartbeatScheduler } = require('./scheduler');
const { EmailProvider } = require('./providers/email');
const { getTemplate } = require('./templates');
const config = require('./config');

async function runScheduler() {
  console.log('🔄 Heartbeat scheduler starting...');

  const scheduler = new HeartbeatScheduler();
  const emailProvider = new EmailProvider();

  // Job to process due heartbeats
  cron.schedule(config.processorCronJob, async () => {
    console.log(`📧 [${new Date().toISOString()}] Processing due heartbeats...`);
    try {
      const due = await scheduler.processDueHeartbeats();
      const template = getTemplate('default');

      for (const participant of due) {
        try {
          await emailProvider.sendHeartbeat(participant.email, {
            subject: template.subject,
            text: template.text(participant.name),
            html: template.html(participant.name),
          });

          // Record the event
          await scheduler.recordHeartbeatSent(participant.participant_id, 'email');
          console.log(`   ✅ Sent to ${participant.email}`);
        } catch (err) {
          console.error(`   ❌ Failed to send to ${participant.email}:`, err.message);
        }
      }

      if (due.length === 0) {
        console.log('   ℹ️  No due heartbeats');
      }
    } catch (err) {
      console.error('❌ Processing error:', err);
    }
  });

  // Job to send feedback requests
  cron.schedule('0 10 * * *', async () => { // daily at 10am
    console.log(`📊 [${new Date().toISOString()}] Sending feedback requests...`);
    try {
      const participants = await scheduler.getParticipantsNeedingFeedback(50);
      const baseUrl = process.env.APP_BASE_URL || 'http://localhost:3000';

      for (const p of participants) {
        try {
          const feedbackUrl = `${baseUrl}/feedback/form/${p.token}`;
          await emailProvider.sendFeedbackRequest(p.email, p.name, feedbackUrl);
          console.log(`   ✅ Feedback request sent to ${p.email}`);
        } catch (err) {
          console.error(`   ❌ Failed to send feedback request to ${p.email}:`, err.message);
        }
      }

      if (participants.length === 0) {
        console.log('   ℹ️  No participants need feedback');
      }
    } catch (err) {
      console.error('❌ Feedback request error:', err);
    }
  });

  console.log('🎉 Scheduler started with configuration:');
  console.log(`   - Processor job: ${config.processorCronJob}`);
  console.log(`   - Feedback job: 0 10 * * * (daily 10am)`);
  console.log(`   - Heartbeat interval: ${config.heartbeatIntervalHours}h`);
  console.log('Press Ctrl+C to stop.');
}

runScheduler().catch(err => {
  console.error('❌ Failed to start scheduler:', err);
  process.exit(1);
});