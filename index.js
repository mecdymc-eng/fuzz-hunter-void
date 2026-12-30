const app = require('./src/app');
const { PORT } = require('./src/utils/constants');
const { startUserSessions } = require('./src/services/whatsappService');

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
});

// Handle server error
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[ERROR] Port ${PORT} sudah dipakai. Matikan proses lain atau ganti PORT.`);
  } else if (err.code === 'EACCES') {
    console.error(`[ERROR] Port ${PORT} butuh permission.`);
  } else {
    console.error('[ERROR] Server error:', err.message);
  }
  process.exit(1);
});

// Global error handlers
process.on('uncaughtException', (err) => {
  console.error('[FATAL] Uncaught Exception:', err.message);
  console.error(err.stack);
});

process.on('unhandledRejection', (reason) => {
  console.error('[FATAL] Unhandled Rejection:', reason);
});

// Graceful shutdown
const gracefulShutdown = (signal) => {
  console.log(`[SHUTDOWN] Menerima ${signal}, menutup server...`);
  server.close(() => {
    console.log('[SHUTDOWN] HTTP server closed.');
    process.exit(0);
  });
  setTimeout(() => {
    console.error('[SHUTDOWN] Force exit setelah 10 detik.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
