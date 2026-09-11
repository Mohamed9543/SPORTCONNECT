import http from 'http';
import app from './app';
import { env } from './config/env';
import { connectDatabase } from './config/database';
import { logger } from './utils/logger';
import { initSocket } from './realtime/socket';
import { startReminderJob } from './jobs/reminders';

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', reason);
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception', err);
  process.exit(1);
});

async function bootstrap() {
  await connectDatabase();
  const httpServer = http.createServer(app);
  initSocket(httpServer);
  startReminderJob();
  httpServer.listen(env.port, () => {
    logger.info(`SportConnect API listening on port ${env.port}`);
  });
}

bootstrap().catch((err) => {
  logger.error('Failed to start server', err);
  process.exit(1);
});
