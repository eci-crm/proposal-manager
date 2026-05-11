import { db } from "@/lib/db"

export async function logActivity(
  action: string,
  entity: string,
  description: string,
  entityId?: string,
  userId?: string
) {
  try {
    await db.activityLog.create({
      data: {
        id: crypto.randomUUID(),
        action,
        entity,
        entityId,
        description,
        userId,
      },
    })
  } catch (error) {
    console.error("Failed to log activity:", error)
  }
}
