import crypto from 'crypto';

export interface RawAndHashedToken {
  raw: string;
  hash: string;
}

export function generateSecureToken(): RawAndHashedToken {
  const raw = crypto.randomBytes(32).toString('hex');
  return { raw, hash: hashToken(raw) };
}

export function hashToken(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}
