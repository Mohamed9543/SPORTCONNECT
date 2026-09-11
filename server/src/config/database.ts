import dns from 'dns';
import mongoose from 'mongoose';
import { env } from './env';
import { logger } from '../utils/logger';

// mongodb+srv:// needs a DNS resolver that supports SRV/TXT record lookups.
// Some ISP/router-provided resolvers silently reject those query types even
// though A-record lookups work fine, which surfaces as ECONNREFUSED on the
// SRV query specifically. Preferring public resolvers here only affects this
// process's own DNS lookups, not the OS-wide configuration.
if (env.mongodbUri.startsWith('mongodb+srv://')) {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

export async function connectDatabase(): Promise<void> {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongodbUri);
  logger.info(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
