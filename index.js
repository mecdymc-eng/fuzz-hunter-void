const app = require('./src/app');
const { PORT } = require('./src/utils/constants');
const { startUserSessions } = require('./src/services/whatsappService');
const { startTelegramBot } = require('./src/services/telegramService');

// Start server
const server = app.listen(PORT, () => {
  console.log(`[SERVER] Aktif di http://localhost:${PORT}`);
  console.log(`[SERVER] Environment: ${process.env.NODE_ENV || 'development'}`);

  try {
    startUserSessions();
    console.log('[SERVICE] WhatsApp sessions started');
  } catch (err) {
    console.error('[SERVICE] Gagal start WhatsApp sessions:', err.message);
  }

  try {
    startTelegramBot();
    console.log('[SERVICE] Telegram bot started');
  } catch (err) {
    console.error('[SERVICE] Gagal start Telegram bot:', err.message);
  }
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[ERROR] Port ${PORT} sudah dipakai. Matikan proses lain atau ganti PORT.`);
  } else {
    console.error('[ERROR] Server error:', err.message);
  }
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('[FATAL] Uncaught Exception:', err.message);
});

process.on('unhandledRejection', (reason) => {
  console.error('[FATAL] Unhandled Rejection:', reason);
});

const gracefulShutdown = (signal) => {
  console.log(`[SHUTDOWN] Menerima ${signal}, menutup server...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
