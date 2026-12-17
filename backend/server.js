const env = require('./config/env');
const connectDB = require('./config/db');
const { disconnectDB } = require('./config/db');
const app = require('./app');

let httpServer;
let shuttingDown = false;

const shutdown = async (signal) => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\n[Server] Received ${signal}. Closing HTTP server and database connections...`);

  if (httpServer) {
    await new Promise((resolve) => httpServer.close(resolve));
  }
  await disconnectDB();
  console.log('[Server] Shutdown complete.');
  process.exit(0);
};

const startServer = async () => {
  try {
    await connectDB(env.mongoUri);
    httpServer = app.listen(env.port, () => {
      console.log(`IRONIX TECHNOLOGY server running in ${env.nodeEnv} mode on port ${env.port}`);
    });

    process.once('SIGINT', () => shutdown('SIGINT'));
    process.once('SIGTERM', () => shutdown('SIGTERM'));
  } catch (_err) {
    console.error('[Server] Startup aborted because database connection failed.');
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;
module.exports.startServer = startServer;
