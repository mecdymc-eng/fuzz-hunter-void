// index.js - Entry Point
const app = require('./src/app');
const { PORT } = require('./src/utils/constants');
const { startUserSessions } = require('./src/services/whatsappService');
const { startTelegramBot } = require('./src/services/telegramService');

// --- 1. GLOBAL ERROR HANDLERS ---
// Prevent server from crashing on unhandled errors
process.on('uncaughtException', (err) => {
  console.error('[FATAL] Uncaught Exception:', err.message);
  console.error(err.stack);
  // Log ke file / monitoring, tapi jangan langsung exit
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[FATAL] Unhandled Rejection at:', promise);
  console.error('Reason:', reason);
});

// --- 2. VALIDASI PORT ---
const serverPort = PORT || process.env.PORT || 3000;
if (!PORT) {
  console.warn(`[WARN] PORT tidak didefinisikan di constants. Fallback ke ${serverPort}`);
}

// --- 3. START SERVER ---
const server = app.listen(serverPort, () => {
  const host = process.env.HOST || 'localhost';
  console.log(`[SERVER] Aktif di http://${host}:${serverPort}`);
  console.log(`[SERVER] Environment: ${process.env.NODE_ENV || 'development'}`);

  // Start background services dengan error handling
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

// --- 4. HANDLE SERVER ERROR ---
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[ERROR] Port ${serverPort} sudah dipakai. Matikan proses lain atau ganti PORT.`);
  } else if (err.code === 'EACCES') {
    console.error(`[ERROR] Port ${serverPort} butuh permission (coba port > 1024).`);
  } else {
    console.error('[ERROR] Server error:', err);
  }
  process.exit(1);
});

// --- 5. GRACEFUL SHUTDOWN ---
const gracefulShutdown = (signal) => {
  console.log(`\n[SHUTDOWN] Menerima signal ${signal}. Menutup server...`);

  server.close(() => {
    console.log('[SHUTDOWN] HTTP server closed.');
    // Tutup koneksi lain (DB, WS, dll)
    // Contoh: mongoose.connection.close() / bot.stop()
    process.exit(0);
  });

  // Force exit kalau masih menggantung > 10 detik
  setTimeout(() => {
    console.error('[SHUTDOWN] Force exit setelah 10 detik.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));