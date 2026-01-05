import { buildApp } from './app.js';
import { config } from './config/index.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { logger } from './utils/logger.js';
import { setupSocketIO } from './services/socket.service.js';
import { createServer } from 'http';

async function main() {
  try {
    // Connect to database
    await connectDatabase();

    // Build Fastify app
    const app = await buildApp();

    // Create HTTP server for Socket.IO
    const httpServer = createServer(app.server);

    // Setup Socket.IO
    const io = setupSocketIO(httpServer, app);

    // Store io instance for use in routes
    app.decorate('io', io);

    // Start server
    await app.listen({
      port: config.server.port,
      host: config.server.host,
    });

    logger.info(`Server running at http://${config.server.host}:${config.server.port}`);

    // Graceful shutdown
    const signals: NodeJS.Signals[] = ['SIGINT', 'SIGTERM'];
    signals.forEach((signal) => {
      process.on(signal, async () => {
        logger.info(`Received ${signal}, shutting down...`);
        await app.close();
        await disconnectDatabase();
        process.exit(0);
      });
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

main();
