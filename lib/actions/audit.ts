import { auditLogs as getAuditLogsCollection } from '@/lib/db';

export async function logAudit(action: string, entity: string, details: Record<string, unknown> = {}, actorId?: string | null) {
  try {
    const collection = await getAuditLogsCollection();
    await collection.insertOne({
      action,
      entity,
      entityId: details.entityId ?? null,
      actorId: actorId ?? null,
      details,
      createdAt: new Date(),
    });
  } catch {
    // Audit logging must never block the primary operation
  }
}
