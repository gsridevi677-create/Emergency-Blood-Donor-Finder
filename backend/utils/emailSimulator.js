// Simple In-memory Email Notification Simulator
// Allows the admin (or any user debugging) to inspect emails dispatched by the finder.

const emailLogs = [];

/**
 * Simulates sending an email
 * @param {string} to Recipient email address
 * @param {string} subject Email subject line
 * @param {string} htmlContent Email body HTML content
 */
const sendSimulatedEmail = (to, subject, htmlContent) => {
  const logEntry = {
    id: 'msg_' + Math.random().toString(36).substr(2, 9),
    to,
    subject,
    body: htmlContent,
    timestamp: new Date().toISOString()
  };

  emailLogs.unshift(logEntry);

  // Keep logs capped at 100 items
  if (emailLogs.length > 100) {
    emailLogs.pop();
  }

  // Log clearly to server console
  console.log('\n======================================================');
  console.log('✉️  SIMULATED EMAIL DISPATCHED');
  console.log(`TO:      ${to}`);
  console.log(`SUBJECT: ${subject}`);
  console.log(`BODY:    ${htmlContent.replace(/<[^>]*>/g, ' ').substring(0, 150)}...`);
  console.log('======================================================\n');

  return logEntry;
};

/**
 * Returns all simulated email logs
 */
const getSimulatedEmails = () => {
  return emailLogs;
};

module.exports = {
  sendSimulatedEmail,
  getSimulatedEmails
};
