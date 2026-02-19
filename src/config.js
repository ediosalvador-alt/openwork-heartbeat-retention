require('dotenv').config();

module.exports = {
  // Server
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',

  // Database
  databaseUrl: process.env.DATABASE_URL,

  // Email (SendGrid)
  sendgridApiKey: process.env.SENDGRID_API_KEY,
  senderEmail: process.env.SENDER_EMAIL || 'noreply@heartbeat.exp',

  // Scheduler
  heartbeatIntervalHours: parseInt(process.env.HEARTBEAT_INTERVAL_HOURS) || 48,
  schedulerCronJob: process.env.SCHEDULER_CRON_JOB || '0 * * * *', // every hour
  processorCronJob: process.env.PROCESSOR_CRON_JOB || '*/15 * * * *', // every 15 min

  // Retry/backoff
  maxRetries: parseInt(process.env.MAX_RETRIES) || 3,
  retryDelayMs: parseInt(process.env.RETRY_DELAY_MS) || 60000, // 1 min

  // Monitoring
  enableDetailedLogging: process.env.ENABLE_DETAILED_LOGGING === 'true',
};