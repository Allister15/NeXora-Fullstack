import { randomUUID } from "node:crypto"
import { prisma } from "../db/prisma.js"
import { ResourceNotFoundException, BusinessRuleException } from "../shared/errors.js"

type NotificationRow = {
  id: string
  type: string
  title: string
  message: string
  is_read: boolean
  created_at: Date
}

export type NotificationResponse = {
  id: string
  type: string
  title: string
  message: string
  read: boolean
  createdAt: Date
}

function toResponse(n: NotificationRow): NotificationResponse {
  return {
    id: n.id,
    type: n.type,
    title: n.title,
    message: n.message,
    read: n.is_read,
    createdAt: n.created_at,
  }
}

// Build and store a low-stock notification (called by the sale → low-stock chain).
export async function createLowStockNotification(
  userId: string,
  productName: string,
  quantity: number,
  threshold: number
): Promise<NotificationResponse> {
  if (!userId) throw new BusinessRuleException("Notification requires a target user")
  if (!productName || !productName.trim()) throw new BusinessRuleException("Notification requires a product name")

  const title = "Low stock alert"
  const message = `"${productName}" is low on stock: ${quantity} remaining (threshold ${threshold}).`

  const now = new Date()
  const created = (await prisma.notifications.create({
    data: {
      id: randomUUID(),
      created_at: now,
      updated_at: now,
      user_id: userId,
      type: "LOW_STOCK",
      title,
      message,
      is_read: false,
    },
  })) as unknown as NotificationRow
  return toResponse(created)
}

export async function listForCurrentUser(userId: string): Promise<NotificationResponse[]> {
  const rows = (await prisma.notifications.findMany({
    where: { user_id: userId },
    orderBy: { created_at: "desc" },
  })) as unknown as NotificationRow[]
  return rows.map(toResponse)
}

export async function markAsRead(userId: string, id: string): Promise<NotificationResponse> {
  const existing = await prisma.notifications.findFirst({ where: { id, user_id: userId } })
  if (!existing) throw new ResourceNotFoundException("Notification", id)
  const updated = (await prisma.notifications.update({
    where: { id },
    data: { is_read: true, updated_at: new Date() },
  })) as unknown as NotificationRow
  return toResponse(updated)
}
