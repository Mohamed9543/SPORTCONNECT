import app from './app';
import { env } from './config/env';
import { connectDatabase } from './config/database';
import { logger } from './utils/logger';

async function bootstrap() {
  await connectDatabase();
  app.listen(env.port, () => {
    logger.info(`SportConnect API listening on port ${env.port}`);
  });
}

bootstrap().catch((err) => {
  logger.error('Failed to start server', err);
  process.exit(1);
});
