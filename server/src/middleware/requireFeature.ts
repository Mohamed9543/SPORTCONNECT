import { Response, NextFunction } from 'express';
import { FeatureFlag, DEFAULT_FLAGS } from '../models/FeatureFlag';
import { AuthRequest } from './auth';
import { ApiError } from '../utils/ApiError';

/**
 * Enforces a feature flag server-side, not just in the client UI - disabling
 * a flag from the admin Settings page must actually stop the corresponding
 * action, not merely hide a button.
 */
export function requireFeature(key: string) {
  return async (_req: AuthRequest, _res: Response, next: NextFunction) => {
    const flag = await FeatureFlag.findOne({ key });
    const enabled = flag ? flag.enabled : DEFAULT_FLAGS.find((f) => f.key === key)?.enabled ?? false;
    if (!enabled) {
      return next(ApiError.forbidden(`This feature is currently disabled: ${key}`));
    }
    next();
  };
}
