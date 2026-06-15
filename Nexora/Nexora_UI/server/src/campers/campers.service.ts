import { randomUUID } from "node:crypto"
import { prisma } from "../db/prisma.js"
import { ResourceNotFoundException, BusinessRuleException } from "../shared/errors.js"

export type SkillLevel = "ADVANCED" | "INTERMEDIATE" | "BEGINNER"
export type Award = "NONE" | "MIP" | "MDP" | "MVP"

export type BatchResponse = { id: string; name: string; createdAt: Date; camperCount: number }
export type CamperResponse = {
  id: string
  batchId: string
  name: string
  age: number
  skillLevel: string
  sandoSize: string
  sandoColor: string
  pictureUrl: string | null
  awards: string[]
}

export type CreateBatchInput = { name: string }
export type CamperInput = {
  name: string
  age: number
  skillLevel: SkillLevel
  sandoSize: string
  sandoColor: string
  pictureUrl?: string | null
}

// CoreHoopsGate — businessName (trimmed, lowercased) must equal "core hoops".
async function currentUserOrReject(userId: string) {
  const user = await prisma.users.findUnique({ where: { id: userId } })
  if (!user) throw new ResourceNotFoundException("User", userId)
  const name = user.business_name
  if (!name || name.trim().toLowerCase() !== "core hoops") {
    throw new BusinessRuleException("Campers is only available to Core Hoops tenants.", "CAMPERS_TENANT_FORBIDDEN")
  }
  return user
}

async function ownedBatchOrThrow(batchId: string, userId: string) {
  const batch = await prisma.camper_batches.findFirst({ where: { id: batchId, user_id: userId } })
  if (!batch) throw new ResourceNotFoundException("Batch", batchId)
  return batch
}

function toCamperResponse(c: any): CamperResponse {
  return {
    id: c.id,
    batchId: c.batch_id,
    name: c.name,
    age: c.age,
    skillLevel: c.skill_level,
    sandoSize: c.sando_size,
    sandoColor: c.sando_color,
    pictureUrl: c.picture_url,
    awards: (c.camper_awards ?? []).map((a: { award: string }) => a.award),
  }
}

export async function listBatches(userId: string): Promise<BatchResponse[]> {
  const user = await currentUserOrReject(userId)
  const batches = await prisma.camper_batches.findMany({
    where: { user_id: user.id },
    orderBy: { created_at: "desc" },
    include: { _count: { select: { campers: true } } },
  })
  return batches.map((b) => ({ id: b.id, name: b.name, createdAt: b.created_at, camperCount: (b as any)._count.campers }))
}

export async function createBatch(userId: string, input: CreateBatchInput): Promise<BatchResponse> {
  const user = await currentUserOrReject(userId)
  const now = new Date()
  const saved = await prisma.camper_batches.create({
    data: { id: randomUUID(), created_at: now, updated_at: now, user_id: user.id, name: input.name.trim() },
  })
  return { id: saved.id, name: saved.name, createdAt: saved.created_at, camperCount: 0 }
}

export async function deleteBatch(userId: string, batchId: string): Promise<void> {
  const user = await currentUserOrReject(userId)
  const batch = await ownedBatchOrThrow(batchId, user.id)
  // Sequential delete (children → parent) — the Neon HTTP driver has no
  // interactive transactions; ordering keeps the FKs satisfied.
  const campers = await prisma.campers.findMany({ where: { batch_id: batch.id }, select: { id: true } })
  const ids = campers.map((c) => c.id)
  if (ids.length > 0) {
    await prisma.camper_awards.deleteMany({ where: { camper_id: { in: ids } } })
    await prisma.campers.deleteMany({ where: { batch_id: batch.id } })
  }
  await prisma.camper_batches.delete({ where: { id: batch.id } })
}

export async function listCampers(userId: string, batchId: string): Promise<CamperResponse[]> {
  const user = await currentUserOrReject(userId)
  await ownedBatchOrThrow(batchId, user.id)
  const campers = await prisma.campers.findMany({
    where: { batch_id: batchId },
    orderBy: { created_at: "asc" },
    include: { camper_awards: true },
  })
  return campers.map(toCamperResponse)
}

export async function createCamper(userId: string, batchId: string, input: CamperInput): Promise<CamperResponse> {
  const user = await currentUserOrReject(userId)
  const batch = await ownedBatchOrThrow(batchId, user.id)
  const now = new Date()
  const saved = await prisma.campers.create({
    data: {
      id: randomUUID(),
      created_at: now,
      updated_at: now,
      batch_id: batch.id,
      name: input.name.trim(),
      age: input.age,
      skill_level: input.skillLevel,
      sando_size: input.sandoSize.trim(),
      sando_color: input.sandoColor.trim(),
      picture_url: input.pictureUrl ?? null,
      award: "NONE",
    },
    include: { camper_awards: true },
  })
  return toCamperResponse(saved)
}

export async function updateCamper(
  userId: string,
  batchId: string,
  camperId: string,
  input: CamperInput
): Promise<CamperResponse> {
  const user = await currentUserOrReject(userId)
  await ownedBatchOrThrow(batchId, user.id)
  const camper = await prisma.campers.findFirst({ where: { id: camperId, batch_id: batchId } })
  if (!camper) throw new ResourceNotFoundException("Camper", camperId)
  const updated = await prisma.campers.update({
    where: { id: camperId },
    data: {
      name: input.name.trim(),
      age: input.age,
      skill_level: input.skillLevel,
      sando_size: input.sandoSize.trim(),
      sando_color: input.sandoColor.trim(),
      picture_url: input.pictureUrl ?? null,
      updated_at: new Date(),
    },
    include: { camper_awards: true },
  })
  return toCamperResponse(updated)
}

export async function toggleAward(
  userId: string,
  batchId: string,
  camperId: string,
  award: Award
): Promise<CamperResponse> {
  const user = await currentUserOrReject(userId)
  await ownedBatchOrThrow(batchId, user.id)
  const camper = await prisma.campers.findFirst({ where: { id: camperId, batch_id: batchId } })
  if (!camper) throw new ResourceNotFoundException("Camper", camperId)

  // NONE is a no-op sentinel — never persisted to the awards set.
  if (award && award !== "NONE") {
    const existing = await prisma.camper_awards.findUnique({
      where: { camper_id_award: { camper_id: camperId, award } },
    })
    if (existing) {
      await prisma.camper_awards.delete({ where: { camper_id_award: { camper_id: camperId, award } } })
    } else {
      await prisma.camper_awards.create({ data: { camper_id: camperId, award } })
    }
  }

  const refreshed = await prisma.campers.findUnique({ where: { id: camperId }, include: { camper_awards: true } })
  return toCamperResponse(refreshed)
}

export async function deleteCamper(userId: string, batchId: string, camperId: string): Promise<void> {
  const user = await currentUserOrReject(userId)
  await ownedBatchOrThrow(batchId, user.id)
  const camper = await prisma.campers.findFirst({ where: { id: camperId, batch_id: batchId } })
  if (!camper) throw new ResourceNotFoundException("Camper", camperId)
  // Sequential delete (awards → camper) — no interactive transaction on HTTP driver.
  await prisma.camper_awards.deleteMany({ where: { camper_id: camperId } })
  await prisma.campers.delete({ where: { id: camperId } })
}
