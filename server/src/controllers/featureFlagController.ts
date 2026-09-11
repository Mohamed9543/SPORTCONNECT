import { Response } from 'express';
import { FeatureFlag, DEFAULT_FLAGS } from '../models/FeatureFlag';
import { AuthRequest } from '../middleware/auth';
import { ApiError } from '../utils/ApiError';
import { logAudit } from '../services/auditService';

async function ensureDefaults() {
  const existing = await FeatureFlag.find().select('key');
  const existingKeys = new Set(existing.map((f) => f.key));
  const missing = DEFAULT_FLAGS.filter((f) => !existingKeys.has(f.key));
  if (missing.length > 0) await FeatureFlag.insertMany(missing);
}

export async function listFeatureFlags(_req: AuthRequest, res: Response) {
  await ensureDefaults();
  const flags = await FeatureFlag.find().sort({ key: 1 });
  res.json({ success: true, data: flags });
}

/** Public, unauthenticated: just a { KEY: boolean } map so the client can gate UI. */
export async function getPublicFeatureFlags(_req: AuthRequest, res: Response) {
  await ensureDefaults();
  const flags = await FeatureFlag.find().select('key enabled');
  const map = Object.fromEntries(flags.map((f) => [f.key, f.enabled]));
  res.json({ success: true, data: map });
}

export async function setFeatureFlag(req: AuthRequest, res: Response) {
  const flag = await FeatureFlag.findOneAndUpdate(
    { key: req.params.key },
    { enabled: Boolean(req.body.enabled) },
    { new: true, upsert: true },
  );
  if (!flag) throw ApiError.notFound('Flag not found');
  await logAudit(req.user!.userId, 'featureFlag.update', { type: 'FeatureFlag', id: flag._id.toString() }, {
    key: flag.key,
    enabled: flag.enabled,
  });
  res.json({ success: true, data: flag });
}
