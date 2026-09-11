import { AuditLog } from '../models/AuditLog';

export async function logAudit(
  actorId: string,
  action: string,
  target?: { type: string; id: string },
  metadata?: Record<string, unknown>,
): Promise<void> {
  await AuditLog.create({
    actor: actorId,
    action,
    targetType: target?.type,
    targetId: target?.id,
    metadata,
  }).catch(() => undefined); // Logging must never break the action it's logging.
}
